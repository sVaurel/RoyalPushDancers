# Royal Pushh Dance Team website

Static site (`/public`) + Vercel serverless functions (`/api`). The owner manages photos, videos and events at `/admin.html`; the interest form emails her.

## Deploy (one time)
1. Add your images to `public/images/` (see README.txt there). Push this folder to GitHub.
2. vercel.com → Add New Project → import the repo (Framework: Other). Deploy.
3. Project → **Storage** → create a **Blob** store (public) and connect it to the project. This adds `BLOB_READ_WRITE_TOKEN` automatically.
4. Project → Settings → **Environment Variables**, add:
   - `ADMIN_PASSWORD` – the password for the owner's admin page
   - `RESEND_API_KEY` – free key from resend.com
   - `NOTIFY_EMAIL` – where interest forms are sent
   - `FROM_EMAIL` (optional) – e.g. `Royal Pushh <forms@royalpushh.com>` once the domain is verified in Resend. Until then, Resend only delivers to the email you signed up with.
5. Redeploy. Give the owner `https://yoursite.vercel.app/admin.html` and the password.

Local testing: `npm i -g vercel`, `npm i`, `vercel link`, `vercel env pull`, `vercel dev`.
