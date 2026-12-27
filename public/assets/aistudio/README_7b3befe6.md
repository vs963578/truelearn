# Class Intelligence — Learning Analytics & Tutoring Portal

AI-powered 1-on-1 tutoring analytics, adaptive worksheet generation, homework evaluation, Google Meet recording/transcript sync, and subscription-tiered parent/child dashboards.

## Environment Variables & Secret Safety

Copy `.env.example` to `.env` for local development, or configure secrets in your hosting provider's secret manager (such as the AI Studio Secrets panel):

- **Server-Side Secrets (never exposed to the browser):**
  - `GEMINI_API_KEY` — Used exclusively on the Express backend (`server.ts`) for AI analysis, worksheet generation, homework review, and parent assistant chat. Never prefix private API keys with `VITE_`, `NEXT_PUBLIC_`, or `REACT_APP_`.
  - `APP_URL` — Hosted application base URL.
  - `PORT` — Express server port (defaults to `3000`).
- **Public Client Identifiers (`VITE_*` / `firebase-applet-config.json`):**
  - Firebase Web SDK identifiers (`apiKey`, `projectId`, `appId`, `authDomain`, `oAuthClientId`) are public client configuration values by design. All database access is enforced server-side by `firestore.rules` (default-deny, verified email check, parent-only data isolation, and admin-only mutations).
  - Google Workspace OAuth access tokens (`meetings.space.readonly`, `drive.meet.readonly`) are kept strictly in JavaScript memory and are never persisted in `localStorage`, `sessionStorage`, or logs.

## Security Warning: Git History & Secret Rotation

> **IMPORTANT:** If any secret, API key, database URL, password, or credential was ever hardcoded in source code or committed to Git, moving it to `.env` does **not** erase it from Git history.
>
> **Rotate any previously hardcoded secrets immediately** in your provider console (e.g., Google AI Studio / Google Cloud, Firebase, Stripe, Supabase, AWS), revoke the old credentials, and scrub sensitive commits from Git history (e.g., with `git filter-repo` or BFG Repo-Cleaner) before pushing or sharing the repository.

## Development & Deployment

```bash
npm install
npm run dev      # Starts Express + Vite dev server on port 3000
npm run lint     # Runs TypeScript type-checking (tsc --noEmit)
npm run build    # Builds production frontend bundle to dist/
npm start        # Runs production server (node server.ts)
```
