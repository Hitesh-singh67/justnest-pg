# JustNest — India's PG-Only PropTech Platform

**JustNest** is a responsive, mobile-first PropTech platform built strictly for **Paying Guest (PG)** accommodations in India — **zero flats, zero plots, zero sales, zero full-house rentals**.

## Tech Stack
- **Frontend & API**: Next.js (App Router), TypeScript, Tailwind CSS
- **Database & ORM**: PostgreSQL + Prisma
- **Maps & Geo**: Google Maps JavaScript API + Distance Matrix (with interactive coordinate fallback when API key is not set)
- **Python Microservice**: FastAPI (`python-service/`) for strict PG-only listing validation, Haversine/Google Maps proximity scoring, and market analytics

## Folder Structure
```text
f:\pg/
├── docker-compose.yml              # Local PostgreSQL 16 service
├── .env.example                    # Environment configuration template
├── prisma/
│   ├── schema.prisma               # PostgreSQL schema (PropertyType enum locked to PG)
│   └── seed.ts                     # Clearly labelled Meerut & Gurugram sample data
├── python-service/
│   ├── main.py                     # FastAPI endpoints (/health, /api/validate-pg-listing, /api/distance/nearest)
│   ├── validators.py               # Regex + Pydantic PG-only enforcement
│   ├── geo.py                      # Haversine & Google Maps Distance Matrix
│   └── tests/test_pg_rules.py      # Pytest verification suite
└── src/
    ├── app/
    │   ├── page.tsx                # Home (Search bar, popular cities, featured verified PGs)
    │   ├── search/page.tsx         # List + Map split view, 13 filters, sorting
    │   ├── pg/[slug]/page.tsx      # PG Details (photos, sharing rent, food menu, rules, map, reviews, OTP phone gate)
    │   ├── compare/page.tsx        # Side-by-side comparison (up to 3 PGs)
    │   ├── shortlist/page.tsx      # Saved PGs + Phone OTP login gate
    │   ├── owner/page.tsx          # Owner Dashboard (Add/Edit PG, bed counts, visits, leads)
    │   ├── admin/page.tsx          # Admin Panel (Verification queue, live/suspended, reports)
    │   └── api/...                 # REST routes for PGs, OTP auth, shortlist, visits, reviews, reports, admin
    ├── components/                 # SearchBar, FilterSidebar, PgCard, PgMap, OtpLoginModal, OwnerPgForm, etc.
    ├── data/sample-pgs.ts          # Labelled sample data for Meerut & Gurugram
    └── lib/                        # Prisma client + sample fallback, HMAC session auth, PG validator, geo helpers
```

## How to Run Each Step

### 1. Start PostgreSQL & Push Schema
```powershell
docker compose up -d
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run db:seed
```
> Note: If PostgreSQL is not running locally, the app automatically falls back to the clearly labelled in-memory Meerut & Gurugram sample dataset so you can still preview every feature.

### 2. Start Python Validation & Geo Microservice
```powershell
cd python-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 3. Start Next.js Application
```powershell
npm run dev
```
Open `http://localhost:3000`.
