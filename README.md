# Ritesh Singh — Enhanced Developer Portfolio

A responsive dark-glass bento portfolio with neon-violet accents, Inter typography, motion/reveal effects, individual project case-study pages, CV and certificate gallery, and a backend contact API.

## What's included
- `index.html`, `styles.css`, `script.js` — responsive portfolio and interactions.
- `case-petpal.html`, `case-tourism.html`, `case-pharmacy.html`, `case-hospital.html` — dedicated project case studies.
- `assets/` — supplied profile image, certificates and CV PDF.
- `server/` — Express contact API with validation, rate limiting, CORS allow-list, honeypot spam field and optional SMTP email delivery.

## Run the website locally
From the project root, run a static server (for example `npx serve .`) and open the local URL it prints. Opening the HTML directly with `file://` is not recommended because browser fetch requests to the API need an HTTP origin.

## Run the contact API locally
1. Install Node.js 18 or newer.
2. In a terminal: `cd server`
3. Install dependencies: `npm install`
4. Copy `.env.example` to `.env` and adjust `ALLOWED_ORIGINS` to the exact local frontend origin.
5. Start: `npm start`
6. Check `http://localhost:4000/api/health`.

For local development, set `window.PORTFOLIO_API_URL = "http://localhost:4000"` in the small inline configuration immediately before `script.js` in `index.html`. Keep it empty when frontend and API are served from the same origin/reverse proxy.

## Production deployment (recommended split)
1. Deploy `server/` as a Node web service on Render, Railway, Fly.io or another Node host. Set the service root to `server`, build command `npm install`, start command `npm start`.
2. Configure environment variables from `server/.env.example`. Set `ALLOWED_ORIGINS` to the exact deployed frontend origin(s), comma-separated.
3. For actual email delivery, configure SMTP credentials and `CONTACT_TO`, `CONTACT_FROM`. Use a provider-issued SMTP credential; never commit `.env`.
4. Set `window.PORTFOLIO_API_URL` in `index.html` to the deployed API base URL, e.g. `https://your-api-host.example` (no trailing slash), then deploy the frontend to Netlify or Vercel.
5. Test `/api/health`, then submit a test message through the live contact form.

**Storage note:** Without SMTP, messages are stored in `server/data/messages.json` as a fallback. Many free hosting services have ephemeral filesystems, so this fallback is not durable across redeploys/restarts. For production, configure SMTP delivery and/or replace the JSON fallback with a managed database or persistent disk. The API does not expose a public endpoint to read stored messages.

## Custom domain
Buy or use a domain you own, add it in the frontend host's domain settings, and apply the DNS records shown by that host (usually a CNAME for `www` and an apex A/ALIAS record). Then update `ALLOWED_ORIGINS` with the final `https://` domain and redeploy the API. If using a separate API subdomain, set `window.PORTFOLIO_API_URL` to it and allow the frontend domain in CORS. DNS records are provider-specific; do not copy generic IPs from tutorials.

## Before publishing
- Confirm contact details, internship dates, project descriptions and public links.
- Add GitHub repository links for projects if they are public.
- This is a software-development portfolio. It does not claim motion-design experience or fabricate motion-design case studies.
- The CV is included as supplied; replace `assets/resume.pdf` when you update your CV.
