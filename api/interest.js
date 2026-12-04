export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // spam trap
  const clean = (v) => String(v || '').slice(0, 1000);
  const { first, last, phone, email, dancer, age, message } = Object.fromEntries(Object.entries(b).map(([k, v]) => [k, clean(v)]));
  if (!first || !last || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Please fill in your name and a valid email.' });
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.FROM_EMAIL || 'Royal Pushh Website <onboarding@resend.dev>',
      to: [process.env.NOTIFY_EMAIL],
      reply_to: email,
      subject: `New interest form: ${first} ${last}`,
      text: `Parent/Guardian: ${first} ${last}\nPhone: ${phone}\nEmail: ${email}\nDancer: ${dancer}\nDancer age: ${age}\n\n${message}`,
    }),
  });
  if (!r.ok) return res.status(502).json({ error: 'Could not send right now. Please email us directly.' });
  res.json({ ok: true });
}
