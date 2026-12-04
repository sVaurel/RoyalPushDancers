import { list, del } from '@vercel/blob';
import { isAdmin } from './_auth.js';
export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const { blobs } = await list({ prefix: 'media/', limit: 1000 });
      const items = blobs
        .map((b) => ({ url: b.url, type: b.pathname.startsWith('media/videos/') ? 'video' : 'photo', uploadedAt: b.uploadedAt }))
        .sort((a, b) => (a.uploadedAt < b.uploadedAt ? 1 : -1));
      if (!req.query.fresh) res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate');
      return res.json(items);
    }
    if (req.method === 'DELETE') {
      if (!isAdmin(req.headers['x-admin-password'])) return res.status(401).json({ error: 'Wrong password' });
      await del(req.body.url);
      return res.json({ ok: true });
    }
    res.status(405).end();
  } catch (e) { res.status(500).json({ error: e.message }); }
}
