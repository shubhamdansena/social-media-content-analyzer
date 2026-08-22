# Marginalia — Social Media Content Analyzer

Upload a draft social post as a PDF or an image (scanned/screenshotted), and get it back marked up
like an editor's desk copy: extracted text, hashtags/mentions/links highlighted inline, and a
margin of concrete engagement suggestions.

**Live demo:** _add your deployed URL here after following the deployment steps below_

---

## What it does

1. **Upload** — drag-and-drop or file picker, accepts PDF, PNG, JPG, WEBP (≤15MB).
2. **Extract**
   - PDFs are parsed directly with `pdf-parse`, preserving paragraph breaks.
   - Images run through OCR (`tesseract.js`, English trained-data bundled locally — no external
     API key or CDN call needed).
3. **Analyze** — a rule-based engine checks the extracted text against known social-copy
   patterns: platform truncation limits, hashtag count, presence of a call-to-action or question,
   opening-line "hook" strength, Flesch readability, average sentence length, filler words,
   ALL-CAPS overuse, emoji count, and raw links.
4. **(Optional) AI pass** — if a free [Groq](https://console.groq.com) API key is set, a Llama 3.1
   model rewrites the opening hook and adds 3 fresh suggestions on top of the rule-based ones. The
   app is fully functional without this key.

## Architecture

```
social-media-content-analyzer/
├── backend/     Node + Express API (upload, extraction, analysis)
│   ├── routes/analyze.js         multer upload + orchestration
│   ├── utils/pdfExtractor.js     PDF text extraction
│   ├── utils/ocrExtractor.js     OCR via tesseract.js (local trained data)
│   ├── utils/contentAnalyzer.js  rule-based engagement analysis
│   └── utils/llmSuggestions.js   optional Groq-powered suggestions
└── frontend/    React (Vite) single-page app
    └── src/components/          UploadZone, Workspace, AnnotatedText, StatsPanel, SuggestionMargin
```

Frontend and backend are separate deployables (static site + API service) so each can live on a
free tier without needing a server for static file hosting.

## Tech stack

- **Backend:** Node.js, Express, Multer (uploads), `pdf-parse`, `tesseract.js`
- **Frontend:** React 18, Vite, plain CSS (no framework — design tokens in `src/index.css`)
- **Optional AI:** Groq API (Llama 3.1 8B, free tier)

## Local setup

Requires Node 18+.

```bash
# Backend
cd backend
npm install
cp .env.example .env      # optional: add GROQ_API_KEY for the AI pass
npm run dev                # http://localhost:5000

# Frontend (in a new terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173, proxies /api to :5000
```

Open `http://localhost:5173`, drop in a PDF or image, and you're done.

## Deployment (both free)

**Backend → Render**
1. Push this repo to GitHub.
2. On [Render](https://render.com): New → Web Service → connect the repo, set root directory to
   `backend`.
3. Build command: `npm install`. Start command: `npm start`.
4. Add environment variable `GROQ_API_KEY` if you want the AI pass (optional).
5. Deploy. Copy the resulting URL, e.g. `https://sca-backend.onrender.com`.

**Frontend → Vercel**
1. On [Vercel](https://vercel.com): New Project → import the repo, set root directory to
   `frontend`.
2. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
3. Add environment variable `VITE_API_BASE` = your Render backend URL from above.
4. Deploy.

(Netlify works the same way for the frontend if you prefer it.)

## Error handling & UX notes

- Unsupported file types and oversized files are rejected before processing, with a clear message.
- Empty extraction (blank scan, corrupted PDF) returns a specific error instead of a generic 500.
- The UI has three explicit states — idle, loading, error — plus results, so the user is never
  looking at a blank screen while something is happening in the background.
- If the optional Groq call fails or times out, the app silently falls back to rule-based
  suggestions only; it never blocks the response on the AI step.

## Known limitations

- OCR accuracy depends on scan quality; tightly kerned or stylized fonts reduce confidence.
- `pdf-parse` extracts text, not layout — multi-column PDFs may interleave column text.
- The Flesch readability formula is a heuristic approximation, not a strict linguistic measure.
