# CareerForge

An ATS-focused resume workspace: build resumes, scan them against applicant
tracking systems, match them to job descriptions, and track applications —
all in the browser.

## Features

- **Resume Builder** — structured editor (personal info, summary, experience,
  skills, education, projects) with live A4 preview, autosave, visual PDF
  export, and a selectable-text **ATS PDF** export.
- **ATS Analyzer** — evidence-based scoring (compatibility, content quality,
  keyword match, skills coverage, formatting) with one-click fixes that add
  missing keywords to your Skills section and re-score automatically.
- **Job Matcher** — required vs. preferred skill gap analysis with weighted
  match scores, plus a truthful cover-letter generator (3 tones) built only
  from facts already in your resume.
- **Application Tracker** — every match becomes a tracked application with
  pipeline statuses (Saved → Applied → Interviewing → Offer / Rejected),
  notes, and posting links.
- **Optional AI providers** — bring your own key for OpenAI (via proxy),
  OpenRouter, Google Gemini, or any OpenAI-compatible endpoint. Without a key
  the app uses built-in offline templates that never invent metrics.

## Tech stack

React 18 · Vite 5 · Tailwind CSS 3 · Firebase (Auth/Firestore, optional)

Without Firebase env vars the app runs in local demo/offline mode with
localStorage persistence.

## Getting started

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` and fill in your Firebase web config to enable
cloud sync. See <https://console.firebase.google.com> → Project settings →
Your apps → Web app.

## Scripts

| Command       | Description                                  |
| ------------- | -------------------------------------------- |
| `npm run dev` | Start the Vite dev server                    |
| `npm run build` | Production build to `dist/`                |
| `npm test`    | Engine smoke tests (keywords, ATS, matching, letters, AI fallback) |

## AI provider notes

Keys are stored only in your browser's localStorage and sent directly to the
provider you choose. OpenAI blocks direct browser requests (CORS) — use
OpenRouter, Gemini, or a custom proxy endpoint for live generation in the
browser. For production deployments, proxy AI calls through a backend so keys
are never exposed client-side. Configure providers under **Settings → AI
Writing Provider**.
