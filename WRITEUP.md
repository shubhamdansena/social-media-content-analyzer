# Approach (write-up)

I split the project into a Node/Express API and a React (Vite) frontend, so each half deploys
independently on a free tier — Render for the API, Vercel for the static site.

For extraction, PDFs go through `pdf-parse`, and images go through `tesseract.js` for OCR. I
bundled Tesseract's English trained-data file inside the repo instead of letting it fetch from a
CDN at request time — this removes an external dependency and keeps OCR working on hosts with
restricted outbound network access.

For "engagement improvements," I built a rule-based analyzer first: platform character-truncation
limits, hashtag/CTA/hook/readability/emoji checks, all computed synchronously with no external
API — so the core feature always works. On top of that, I added an optional layer that calls a
free-tier Groq (Llama 3.1) endpoint to rewrite the opening line and suggest a few extra tips; if no
API key is configured, or the call fails, the app silently falls back to the rule-based results
only.

The UI treats the analysis as an "edited manuscript": extracted text is shown with hashtags,
mentions, and links highlighted inline, and suggestions appear as margin notes grouped by
severity. Loading and error states are explicit UI states, not overlays, so uploads never leave the
user looking at a stuck screen.
