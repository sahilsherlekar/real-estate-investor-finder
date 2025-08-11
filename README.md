# Real Estate Investor Finder (Next.js)

One-click deploy on Vercel. Includes a serverless API route to proxy RapidAPI (Zillow provider) so your key stays secret.

## Quick Start (dev)
```bash
npm install
npm run dev
```

## Deploy
1. Push this repo to GitHub or upload to Vercel directly.
2. In **Vercel → Project → Settings → Environment Variables**, set:
   - `NEXT_PUBLIC_VITE_DATA_MODE=rapidapi`
   - `VITE_RAPIDAPI_KEY=YOUR_RAPIDAPI_KEY`
3. Deploy. Search any city/ZIP; listings will load via `/api/search` proxy.

## Notes
- By default the app uses mock data. Switch to live data by setting `NEXT_PUBLIC_VITE_DATA_MODE=rapidapi`.
- The serverless route uses `VITE_RAPIDAPI_KEY` and optional `VITE_RAPIDAPI_HOST`.
- Never hardcode your API key in the frontend.

