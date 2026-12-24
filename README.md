# Village Seva web app (React + Vite)

1. Start the backend (see its README).
2. `cp .env.example .env` and set VITE_API_URL (for local testing: http://localhost:8080).
3. `npm install`, then `npm run dev`.

Vercel: import the repo, framework "Vite", add the VITE_API_URL environment variable, deploy.
Then add the Vercel address to ALLOWED_ORIGINS on Render.

APK: follow the "APK" section of the backend README inside this folder (`--web-dir=dist`).
