# Kartik Gaikwad — Macintosh Portfolio

A personal portfolio presented as a warm, tactile Macintosh-inspired desktop.
React 19 + Vite + Tailwind 4. It is a static site (works on GitHub Pages); the guestbook
and the AI assistant use one small Google Apps Script backend.

```bash
npm install
npm run dev                 # local dev server
npm run build               # static site in dist/
npm run optimize-wallpaper  # shrink src/assets/wallpaper.* (see Wallpaper)
```

## Make it yours

The desktop reads its portfolio facts and project summaries from **`src/data/portfolioData.ts`**.
Avoid publishing private contact details or unverified claims.

| Icon | What opens | Edit in `portfolioData.ts` |
| --- | --- | --- |
| About Me | Intro, interests, personality | `profile` |
| Terminal.exe | Working CLI **plus an AI assistant** (`ask`, `chat`) | reads everything below |
| My Computer | File explorer with Projects / Skills / Education / Experience folders | built from the data |
| README.txt | Text-file intro | `readmeText()` |
| My Projects | Project icons, each with a detail window | `projects` (`kind`: web, game, chip, code) |
| Skills.exe | Launches with a progress bar, then level meters | `skillGroups` (levels 1-10) |
| Education | Retro web-browser page | `education` |
| Experience | Finder-style list view with expandable rows | `experience` |
| Trash | Easter egg: deleted projects and failed ideas | `trashItems` |
| Contact Me | Contact card + mail form | `socials` |
| Resume.pdf | Embedded PDF viewer with download | put your CV at `public/resume.pdf` |
| Guestbook (My Computer, Apple menu) | Visitor messages saved to a Google Sheet | `backend.endpoint` |

### Résumé
Replace `public/resume.pdf` with your own file (keep the name) and set
`resume.downloadName`. Phones can't show PDFs inline, so they get a text version generated
from your data plus a Download button. Keep the PDF small (a few hundred KB).

### Wallpaper
Save your image as **`src/assets/wallpaper.png`** (`.jpg`, `.jpeg`, `.webp` also work). It is
picked up automatically and becomes the default desktop ("My Wallpaper" in the Special menu).

- **Loading gate:** while it downloads, visitors see the "Welcome to Macintosh" boot screen
  with a real progress bar, and nothing on the desktop can be clicked or tabbed to. If the
  download fails, the desktop falls back to a pattern. After 15 seconds a "Continue without
  wallpaper" button appears for very slow connections; set `SKIP_AFTER_MS` to `Infinity` in
  `src/utils/useBootAssets.ts` to remove it.
- **Make it small:** run `npm run optimize-wallpaper`. It converts the image to WebP (max
  2560x1440, quality 82) and keeps your original as `wallpaper-original.*`, which git ignores.
  A 7 MB wallpaper usually drops to a few hundred KB. Without a custom image, pick a built-in
  pattern from the Special menu or set `desktop.defaultPattern`.

## Backend: Mail, guestbook, and Ask Kartik

One Google Apps Script web app can handle the guestbook, Mail, and Ask Kartik.
The Next.js app can use a server-side Groq key directly; when no direct Groq
reply is available, it uses the Apps Script endpoint if configured. Existing
`/api/mail` and `/api/chat` local fallbacks remain available.

1. Create a new Google Sheet.
2. **Extensions > Apps Script.** Delete the sample code, paste in
   `backend/google-apps-script.gs`, and save.
3. **Project Settings (gear icon) > Script properties.** Add:
   - `GROQ_API_KEY` = your key from https://console.groq.com/keys (for Ask Kartik).
   - `MAIL_TO` = recipient email (optional; defaults to the portfolio email).
   - `MAIL_FROM` = an authorized sender email (optional).
4. **Deploy > New deployment > Web app.** Set *Execute as* to **Me** and *Who has
   access* to **Anyone**. Approve the external-service permission for Groq and,
   on the first mail test, the permission to view and send email.
5. Copy the **Web app URL** (ends in `/exec`) and set it as
   `APPS_SCRIPT_URL` in your Next.js environment/Vercel project (server-side).
   For local testing, copy `.env.example` to `.env.local` and fill in the URL.
   `NEXT_PUBLIC_BACKEND_URL` is also supported as a fallback. For the legacy app,
   put the URL in `backend.endpoint` in `src/data/portfolioData.ts` instead.
   The endpoint is not a secret; the API keys are not.
6. Redeploy the site. If you edit the script later, use **Deploy > Manage
   deployments > Edit > New version** so the same URL stays live.

### Mail and Sheet columns

Mail sends through Apps Script's authorized Google account and keeps a private
backup in the **Mail** tab. The script creates these tabs automatically:

| Tab | Columns |
| --- | --- |
| **Entries** | Timestamp \| Name \| Message \| Status |
| **Mail** | Timestamp \| Body \| Reply To \| Delivery |

Set an Entries row's Status to `hidden` to remove it from the guestbook. Don't
insert columns before the last column. The Mail tab is never returned by `doGet`.
Mail is limited to 5 requests per minute and 20 per day across visitors; adjust
`MAX_MAIL_PER_MINUTE` and `MAX_MAIL_PER_DAY` in the script if needed.

### Ask Kartik (Groq)

The Next.js **Ask Kartik** window and Terminal `ask`/`chat` commands first use a
server-side `GROQ_API_KEY` (or `LLM_API_KEY`) when configured, including in
Vercel. If that is not configured or Groq is unavailable, they use the Apps
Script Groq handler when `APPS_SCRIPT_URL` is set, then local portfolio-only
answers.

For Apps Script, the Groq key belongs in the script's private **Script
properties**. For the Next.js fallback, use the server-side `GROQ_API_KEY`
environment variable. Never put it in `portfolioData.ts`, a browser environment
variable, or GitHub. The script sends only the conversation and portfolio facts
to Groq, trims history, and applies
rate limits (15 requests per minute and 300 per day across visitors by default).
Set `LOG_CHATS = true` only if you want questions and answers saved in a **Chats**
tab, and tell visitors about that logging.

## Deploy to GitHub Pages

1. Push the project to a GitHub repo (branch `main`).
2. Repo **Settings > Pages > Build and deployment > Source: GitHub Actions**.
3. Push again (or run the workflow from the Actions tab). `.github/workflows/deploy.yml`
   builds the site and publishes it at `https://<username>.github.io/<repo-name>/`.

Asset paths are relative (`base: "./"`), so the same build works for a project page, a
`<username>.github.io` repo, or a custom domain. No secrets are needed for the build.

## Performance notes
- Each app window is its own small chunk, downloaded the first time it opens; the first load
  is only the desktop, About window and fonts (~80 KB gzipped of JavaScript).
- Dragging or resizing a window doesn't re-render the other open windows.
- The guestbook shows the last messages it saw instantly and refreshes them in the background
  (Apps Script can take a second or two to answer).
- Fonts are bundled (no Google Fonts request) and the boot screen waits for them, so text never flashes.
- Biggest wins are in your assets: optimize the wallpaper and keep `resume.pdf` small.

## Notes
- Windows drag by the title bar, resize from the bottom-right corner, roll up with the
  right-hand box (or double-click the title bar).
- On touch devices a single tap opens icons and windows open full-screen.
- Add a link-preview image by adding an `og:image` tag in `index.html` (there's a comment showing where).


## Desktop navigation and workspace

- The desktop saves open windows, positions, sizes, roll-up state and the last active window in this browser. Saved workspace data stays on the visitor's device.
- App URLs use static-host-compatible hash routes. Share an app with `/#/app/contact`, or a project case study with `/#/projects/campus-plus`; opening the link launches the relevant window.
- On a first visit, the welcome guide offers Projects, Résumé and Contact shortcuts and explains both portfolio views. Reopen it from the Apple menu.
- On phones, the desktop highlights four essentials; find the other apps in **My Computer**. The **Windows** menu lists open and rolled-up windows and lets you restore them.
- The certificate wall can be filtered by category and sorted newest-first; labels distinguish participation from ranked achievements.
- Campus+ usage numbers are a historical, owner-supplied 30-day snapshot in `src/data/campusAnalytics.ts`, not live counters. Its case-study image is a cropped, metadata-free copy; keep traffic-source details out of any replacement image.
- Use **Help > Keyboard Shortcuts** or press **F1** for the shortcut guide.
- In Terminal.exe, `current` shows project status and next steps, `shortcuts` lists navigation keys, and `copy github`, `copy email`, `copy phone` or `copy portfolio` copy common details.

## Quality checks

Run `npm run check` before submitting changes. It performs a strict TypeScript check, a production Vite build, the integration regression tests, and the UI interaction tests. Run `npm test` for the integration tests or `npm run test:ui` for the UI tests. Pull requests run the same check in GitHub Actions.
