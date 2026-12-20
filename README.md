# CVault — Resume Builder & Analyzer

A Next.js website ready for Vercel deployment. Includes editable resume builder, A4 PDF export, PDF/TXT text extraction, transparent resume quality scoring, job-description matching, skills-gap suggestions, browser-local saved resume/history, and optional server-side AI rewriting.

## Run locally

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Deploy on Vercel

1. Push the contents of this folder to a GitHub repository.
2. In Vercel choose **Add New → Project**, import the repository.
3. Framework preset: **Next.js**. Root directory: repository root. Build command: `npm run build`.
4. Optionally add `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`) in Project Settings → Environment Variables for AI writing suggestions.
5. Click Deploy. Vercel provides the live URL after a successful build.

No database or API key is required for the builder, PDF export, or rule-based analysis.

## Limitations and privacy

- Resume drafts and analysis history are stored in **localStorage** in the current browser, not cloud accounts. No login, shared access, or cross-device sync is implemented.
- PDF analysis extracts **selectable text**. Image-only scanned PDFs require OCR, not included here.
- Resume analysis is a transparent heuristic, **not an official ATS score** or prediction of hiring.
- Skill matching uses a finite known-skills list and simple text comparison, so it can miss synonyms or context.
- AI rewriting requires a configured server-side API key. Only text deliberately submitted to the AI assistant is sent to the AI provider.
- PDF export uses selectable text and may span multiple pages; design is intentionally ATS-oriented.

## Testing

Run `npm run build` to check TypeScript and the production build. Test builder editing, saving, PDF export, resume upload, analysis, and mobile layout manually.
