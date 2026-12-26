# Vellum — Digital Stationery Atelier

Bespoke digital letters and illustrated greeting cards for **Birthday**, **Christmas**, **New Year**, **Anniversary**, **Baby Shower**, **Wedding**, **Graduation**, **New Home**, **Get Well**, **Achievement**, **Thank You**, and **Botanical / Just Because**.

## Features
- **Cinematic 5-stage scroll story** with welcome curtain, 3D layered envelope unfold, and bespoke showcase.
- **12 illustrated event scenes** with switchable layer toggles & intensity (**Subtle** / **Festive** / **Grand**).
- **6 luxury paper stocks**, **4 typography styles** (including *Pinyon Script* calligraphy), **5 border/frame styles**, and **4 wax seal finishes**.
- **3 interactive reveals** (*Wax Seal*, *Fold Open*, *Scratch Foil*) + shareable URLs (`/open?c=...`) and `1200×1500` PNG export.
- **Private email-locked `/admin` dashboard** tracking page views, letters composed, link shares, PNG exports, reveals opened, mobile %, top themes/stocks, draft latency, and errors.

## Local Development
```bash
npm install
cp .env.example .env.local
# Fill in ADMIN_EMAIL and ADMIN_PASSWORD inside .env.local
npm run dev
```

## Deploying to GitHub & Vercel
1. Push this folder (`letter-studio`) to a GitHub repository.
2. Import the repo into **Vercel** (Framework Preset: **Next.js**).
3. Add these **Environment Variables** in Vercel Project Settings:
   - `ADMIN_EMAIL` *(required for `/admin`)* — your owner email address
   - `ADMIN_PASSWORD` *(required for `/admin`)* — a strong password
   - `SESSION_SECRET` *(recommended)* — a long random secret string
   - `GEMINI_API_KEY` *(optional)* — enables live drafting for niche custom occasions
   - `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` *(optional, recommended for persistent Vercel analytics across serverless regions)*
4. Deploy. Visit `/admin` to sign in with your `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
