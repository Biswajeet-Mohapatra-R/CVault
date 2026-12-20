# CVault 2.0 — Resume Optimization & Career Intelligence

Upgrade of the CVault Next.js application. Supports Node.js 24 and Vercel. Core tools work without an account or paid API; cloud storage and generative AI require your own provider configuration.

## Run locally on Windows

Open this folder (the folder containing package.json) in VS Code. Run:

```powershell
npm ci
npm run test
npm run build
npm run dev
```

Visit http://localhost:3000. The bundled PDF.js worker is copied automatically during build/dev. Stop the development server with Ctrl+C.

## Existing GitHub / Vercel upgrade — safe procedure

1. In your **existing** CVault repository, commit any pending changes. Create a backup branch: `git branch backup-cvault-v1`.
2. Create a new branch: `git switch -c cvault-v2`.
3. Extract the upgrade ZIP to a separate folder. Copy all contents of its CVault-Vercel folder into the existing local repo root, replacing matching source files. Include hidden .gitignore and .env.example, but never copy or overwrite .git or actual .env.local. Keep existing unrelated files only if needed; review git status.
4. Run `npm ci`, `npm run test`, `npm run build`, and `npm run dev`. Test the browser flows listed below.
5. Confirm `npm audit` is acceptable. Do NOT force-push or blindly run npm audit fix --force.
6. Run `git add .`, then `git status`; verify no environment secrets are staged. Run `git commit -m "Upgrade CVault to v2.0"` and `git push -u origin cvault-v2`.
7. Open your GitHub repository and create a pull request into main. If Vercel automatically creates a Preview Deployment, test it first. Merge only when satisfied. Your existing Vercel production project should automatically deploy the main branch once merged. If it does not, check Project → Settings → Git.
8. If the upgrade fails, revert the PR/commit or redeploy the previous Vercel deployment. Do not overwrite main by force.

## Configure Supabase email / Google authentication and cloud storage

Core features work without this setup. For cloud capabilities:
1. Create a Supabase project on the free plan if available.
2. Open its SQL Editor, paste the contents of supabase/schema.sql, and run. This creates a per-user workspace table with row-level security and a service-only daily AI quota function. It does not delete existing workspaces.
3. In Authentication settings, ensure email auth is enabled. For Google login, follow https://supabase.com/docs/guides/auth/social-login/auth-google to create OAuth credentials and add the Supabase callback URL to the Google Cloud OAuth client; enter the client ID/secret into Supabase. Configure your Google consent screen and test users as needed.
4. In Supabase Authentication → URL Configuration, set Site URL to https://c-vault-one.vercel.app/ and add allowed redirect URLs for localhost and your exact Vercel preview/production domains. Do not permit untrusted redirect domains.
5. Copy .env.example to .env.local for development. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to the project's URL and browser-safe anon/publishable key. Never put the service-role key into a NEXT_PUBLIC variable.
6. In Vercel Project → Settings → Environment Variables, enter those same public values for Production and Preview as appropriate. Redeploy after setting variables.
7. In CVault → Account, sign up or log in. Use Save to cloud and Load from cloud to explicitly copy workspace data between browser and account. Each operation asks before replacing its destination. Test with two separate accounts to check row ownership: account A must never see account B's cloud data.

## Optional Gemini AI

1. Create a Gemini API key via https://aistudio.google.com/apikey and review its quotas, billing/privacy terms. The free tier is subject to provider availability and limits.
2. Configure GEMINI_API_KEY and GEMINI_MODEL (default gemini-2.5-flash-lite; choose a supported model for your key) as server-side variables.
3. Set SUPABASE_SERVICE_ROLE_KEY as a server-side variable from the Supabase project's API keys. Never expose it in client code or commit it.
4. Apply the SQL schema before enabling AI. The endpoint checks authenticated Supabase users and enforces 10 provider attempts per user per day with an atomic database quota. A failed provider call still uses a quota slot. For public use, further restrict account creation, configure provider-level quotas and monitor costs; per-user limits cannot prevent abuse through many accounts.
5. Redeploy. Sign in, enter text, explicitly consent to sending the selected content, then click a Gemini button. The user can review and edit the result. AI can still make mistakes; check outputs before using them.

## Functionality and verification
- Builder, live preview, six distinct template styles/section orders, local autosave, saved resume copies, selectable-text PDF export.
- PDF/TXT upload (5 MB / 15 pages), editable extracted text, local deterministic skill alias matching, TF-IDF cosine similarity, section presence, readability checks and report PDF export.
- Local application tracker (add/edit/filter/delete), role skill overlap and generated learning checklists.
- Cover letter, interview questions/feedback checklist, LinkedIn drafts: free template-based generators; optional Gemini improves customization. Resume rewriting itself requires the AI integration.
- Supabase email and Google OAuth, user-scoped cloud sync using explicit Save/Load. Requires provisioning/testing externally.
- Dark mode, local dashboard and history. Local data is browser-specific and may be visible to another person using the same browser profile. The account page supports clearing local data. Existing local CVault data is imported into v2 on first launch.
- No OCR or DOCX parser. PDF font support is limited to built-in jsPDF fonts; non-Latin names/scripts should be reviewed carefully. PDF preview is illustrative and is not pixel-identical to export. Scoring is a heuristic rather than an employer ATS or hiring prediction. Skill matching is not a validated semantic model. Role suggestions use curated skill lists, not live jobs.
- Only selected text from AI requests is sent to Gemini after consent. Uploaded resumes are processed locally in the browser. Cloud save explicitly uploads structured workspace data to Supabase, not the raw PDF.
- The current application is a college project, not a compliance-certified recruitment platform.

## Tests and manual checklist

`npm run test` runs deterministic unit tests for empty sections, alias matching, matching/missing skills, no-job analysis, TF-IDF and career roles. `npm run build` checks production compilation and TypeScript.

Manual browser tests before merging:
- home navigation and mobile menu; dark mode
- enter and edit a resume, preview six templates, save/open/delete copies
- export PDF, inspect readability, upload it again, confirm extracted text
- try unreadable/large PDF, compare against job description, export report
- generate local cover letter, interview questions, LinkedIn draft and roadmap
- create, edit, filter and delete tracker entries; reload to check local persistence
- configure Supabase, test Google/email, cloud save/load and ownership using separate accounts
- configure Gemini, submit an opted-in request and confirm error handling / quota behavior
- check Vercel preview then production, dependency audit and service configuration

Optional local browser smoke test: install Python Playwright (`pip install playwright` and `python -m playwright install chromium`), start the application, then run `python tests/browser-smoke.py`. It uses a synthetic resume and a local server by default. Set CVAULT_TEST_URL to your local test URL if needed and CHROMIUM_PATH only if using a custom Chromium binary. Test artifacts are written to a temporary directory.
