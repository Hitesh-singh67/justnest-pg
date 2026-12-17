# Hosting & Production Deployment Guide — JustNest

This project is production-ready for hosting on **Vercel + Neon/Supabase**, **Render**, **Railway**, or any **Docker / VPS** server.

---

## 1. Required Production Environment Variables
Copy `.env.example` and configure these secrets on your host:

| Variable | Purpose |
| :--- | :--- |
| `DATABASE_URL` | Managed PostgreSQL URL (Neon, Supabase, RDS, Render Postgres) |
| `REQUIRE_POSTGRES` | Set `"true"` in production so the app verifies real PostgreSQL |
| `NEXT_PUBLIC_APP_URL` | Your live HTTPS domain (e.g. `https://justnestpg.in`) |
| `AUTH_SECRET` | Long random secret (`openssl rand -hex 32`) |
| `ADMIN_PHONES` / `ADMIN_EMAILS` | Comma-separated phones/emails promoted to `ADMIN` automatically |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google Cloud OAuth 2.0 credentials (Authorized redirect URI: `https://your-domain.com/api/auth/google/callback`) |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Google Maps JS API key for live map tiles |
| `GOOGLE_MAPS_SERVER_API_KEY` | Google Distance Matrix API key (optional) |
| `WHATSAPP_ACCESS_TOKEN` / `WHATSAPP_PHONE_NUMBER_ID` | Meta WhatsApp Cloud API credentials for WhatsApp OTP delivery |
| `WHATSAPP_TEMPLATE_NAME` | Optional approved WhatsApp OTP template name (e.g. `justnest_otp`) |
| `FAST2SMS_API_KEY` (or `TWILIO_*`) | Live Indian SMS OTP delivery (optional fallback) |
| `SMTP_USER` / `SMTP_PASS` (or `RESEND_API_KEY`) | Live Email OTP verification (e.g. Gmail SMTP App Password) |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_UPLOAD_PRESET` | Cloud image hosting for owner PG photo uploads (required on serverless hosts like Vercel) |
| `PYTHON_SERVICE_URL` | URL of your deployed `python-service` FastAPI app (optional; local TS validator runs if omitted) |
| `ALLOW_OTP_PREVIEW` / `ALLOW_LOCAL_GOOGLE_PREVIEW` | Keep `"false"` in production |

---

## 2. Option A: Deploy to Vercel + Neon/Supabase (Fastest)
1. Push `f:\pg` to a GitHub repository.
2. Create a PostgreSQL database on **Neon** or **Supabase** and copy its `DATABASE_URL`.
3. Push the Prisma schema to your managed Postgres:
   ```bash
   DATABASE_URL="your_neon_url" npx prisma db push
   # Optional: seed initial Delhi NCR sample listings
   DATABASE_URL="your_neon_url" npm run db:seed
   ```
4. Import the repo into **Vercel**, add the environment variables above, and deploy.
5. *(Optional)* Deploy `python-service/` on **Render** or **Railway** using `python-service/Dockerfile`, then set `PYTHON_SERVICE_URL` in Vercel and `ALLOWED_ORIGINS=https://your-domain.com` in Python service.

---

## 3. Option B: One-Click Blueprint on Render
1. Push `f:\pg` to GitHub.
2. In Render Dashboard → **New → Blueprint**, select your repo (`render.yaml` is already configured with `justnest-web`, `justnest-python`, and `justnest-postgres`).
3. After first deploy, open Render Shell for `justnest-web` and run:
   ```bash
   npx prisma db push
   ```

---

## 5. Option D: Firebase App Hosting (Auto-Deploy from GitHub)
> **Note:** Classic Firebase Hosting serves static files only; Next.js SSR & API routes require **Firebase App Hosting** (`apphosting.yaml` is already included in the repo root) and a managed PostgreSQL database (Neon/Supabase).

1. Push this repo to GitHub (`git push -u origin main`).
2. Open **Firebase Console → Build → App Hosting → Get Started** (requires Blaze plan; includes a monthly free tier).
3. Connect your GitHub repository (`main` branch). Firebase automatically detects Next.js + `apphosting.yaml`.
4. Add your secrets (`DATABASE_URL`, `AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SMTP_USER`, `SMTP_PASS`, etc.) in Firebase App Hosting / Cloud Secret Manager:
   ```bash
   npx firebase-tools apphosting:secrets:set DATABASE_URL
   npx firebase-tools apphosting:secrets:set AUTH_SECRET
   ```
5. Push your Prisma schema to PostgreSQL once (`npx prisma db push`), and Firebase will redeploy automatically on every `git push`.

---

## 4. Option C: Self-Host Anywhere with Docker Compose
```bash
cp .env.example .env
# Edit .env with your domain, AUTH_SECRET, Google OAuth, Maps, and SMS keys
docker compose up -d --build
docker compose exec web npx prisma db push
# Optional sample listings:
docker compose exec web npm run db:seed
```
Visit `https://your-domain.com` (behind Nginx/Caddy/Cloudflare SSL) and check `/api/health`.
