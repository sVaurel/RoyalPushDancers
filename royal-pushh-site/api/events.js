import { list, put } from '@vercel/blob';
import { isAdmin } from './_auth.js';
const KEY = 'data/events.json';
export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const { blobs } = await list({ prefix: KEY });
      const b = blobs.find((x) => x.pathname === KEY);
      const events = b ? await (await fetch(b.url + '?t=' + Date.now())).json() : [];
      if (!req.query.fresh) res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate');
      return res.json(events);
    }
    if (req.method === 'POST') {
      if (!isAdmin(req.headers['x-admin-password'])) return res.status(401).json({ error: 'Wrong password' });
      if (req.body.check) return res.json({ ok: true });
      const events = (req.body.events || [])
        .filter((e) => e.date && e.title)
        .map((e) => ({ date: String(e.date).slice(0, 10), title: String(e.title).slice(0, 200) }));
      await put(KEY, JSON.stringify(events), { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60 });
      return res.json({ ok: true });
    }
    res.status(405).end();
  } catch (e) { res.status(500).json({ error: e.message }); }
}
