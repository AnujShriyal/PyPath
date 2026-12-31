# PyPath website

The home page includes a searchable library with 17 Python Basics, 9 Python Essentials, 25 Data Structures & Algorithms lessons, 12 interview questions and 9 guided project challenges. Each lesson has a bookmarkable URL, such as [binary search](http://127.0.0.1:5317/#/learn/36).

## Development

Use Node.js 24 or newer and run `npm ci` on a fresh checkout. Run `npm run dev` for the Vite development server with React hot reload and the scores API. Vite prints its local URL. Browser storage is separate for each port.

- `src/pages/` holds the course library, lessons, notes and leaderboard. The playground reuses the editor in `src/components/`.
- `src/hooks/` manages Python execution and score synchronization.
- `src/data/` contains the five course files and their shared index. Keep existing lesson IDs stable because notes, URLs and scores depend on them.
- `src/utils/` handles progress and achievements. Styles live in `src/styles/`.
- `public/` contains illustrations and the Python worker. Vite copies Pyodide from npm to the ignored `public/pyodide/` folder.
- `server/` serves the production build and SQLite leaderboard. The database stays in the project root outside the served files.
- `tests/` contains curriculum and leaderboard checks.

## Running locally

Run `npm start` in this directory and open [PyPath](http://127.0.0.1:5317/). On a fresh copy, install Node.js and run `npm ci` first. The Python runtime, icons and fonts are served locally. No Python installation is needed.

Read **How it works**, compare the example with its output, then write your own solution under **Your turn**. Choose **Run code** to check it, then **Complete lesson** to save notes. **Show hint** gives a clue. **Reveal solution** shows the answer separately without replacing your draft. To run your work elsewhere, copy the code, choose **Open in Programiz**, then paste and run. Interview and project copies include a sample call and any earlier helpers. For Python Essentials and DSA, **Use starter code** provides a scaffold with a blank marked by three underscores. Open **My Notes** to add personal reminders or download your notebook as Markdown. Use **Playground** for code that isn't part of a lesson.

In lessons and the playground, press **Tab** to insert four spaces or indent selected lines. **Shift+Tab** removes one level. Press **Escape** followed by **Tab** to leave the editor with the keyboard.

Guests should use the same browser profile and address each time. Clearing site data removes guest drafts, progress and notes. Exported notes are for reading and cannot restore progress. Changing the display name keeps the same progress.

Python runs in a fresh browser worker with a 12-second limit. Use your own trusted code. Interactive terminal input and installing extra packages are outside the scope of these exercises.

Run `npm test` to check lesson solutions, starter code and syntax error reporting.

## Google accounts on Vercel

PyPath uses the public Google Web client ID configured in server/api.cjs. Register `https://py-path-beige.vercel.app` as an authorized JavaScript origin in Google Auth Platform. Additional domains must be registered separately. The client ID is public. Never commit OAuth secrets or database credentials.

Connect a dedicated Neon Postgres database to the Vercel production project and redeploy after adding the integration. The function in api/[route].js reads DATABASE_URL or POSTGRES_URL and creates the account, session and ranking tables on first use. The public /api/account endpoint returns browserOnly set to false when a database is configured. A successful /api/scores request verifies database connectivity. Without a database the function verifies Google sign-ins for browser-only profiles. These local profiles stay on the device and do not automatically transfer to a database later.

### Configuring another Google client

1. Select or create a project in [Google Auth Platform](https://console.cloud.google.com/auth/overview). Complete branding with the app name and contact emails. Choose External for a public audience. Add test users under Audience when testing.
2. Under [Clients](https://console.cloud.google.com/auth/clients), choose Create client and Web application. Add `http://localhost:5317` and `http://localhost:5173` as separate authorized JavaScript origins. Add your exact HTTPS origin for production. Use the same host and port when opening PyPath. This popup flow needs no redirect URI.
3. Create a file named `.env` beside package.json and set `GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com` using the actual web client ID. No client secret is needed. Restart with `npm start` or `npm run dev`. Open [localhost](http://localhost:5317/) for npm start and choose **Sign in** in the header.
4. Configure the production audience in Google Auth Platform and serve PyPath and its API together over HTTPS. Local Node and Vite servers use scores.sqlite. Keep it private. Static hosting without functions supports guests only.

The server verifies Google ID tokens and stores the Google subject identifier, a private notebook (including drafts, notes and progress), and seven-day sessions in SQLite. Sign out from the profile to return to the separate browser guest profile. The optional checkbox copies guest work only when creating an account. Existing accounts always load their saved notebook. Avoid editing in two tabs at once. If the notebook changes elsewhere, copy any unsynced edits before reloading. Signing in does not enroll you on the leaderboard.

## Guided projects

After the basics, build a [bill splitter](http://127.0.0.1:5317/#/learn/64), [quiz game](http://127.0.0.1:5317/#/learn/67) or [task tracker](http://127.0.0.1:5317/#/learn/70). Each project teaches three functions and includes refresher links, sample calls, tests and a stretch challenge. Earlier functions load automatically from saved solutions. A reference helper is available for any skipped step. Complete all three to run the combined program with sample or custom inputs and download the Python script. The task tracker keeps its list for the current run only.

## Interview practice

The [interview track](http://127.0.0.1:5317/#/learn/52) includes four medium and eight hard problems. Write solve and return the result. Run code checks multiple inputs directly. Timing and complexity targets are for self-assessment. Use the follow-up to practice explaining your approach. Interview completions count toward DSA scores.

## Static hosting

Run `npm run build` and serve the contents of `dist` over HTTP or HTTPS. The site includes its own Python runtime. Keep the pyodide and workers folders intact and serve .wasm files with the application/wasm MIME type. Hash routes work without server rewrites. Progress is specific to the browser and site address. Hosting at a different address starts a fresh notebook.

## Leaderboard

Run npm start with Node.js 24 or later for the shared leaderboard. Standalone static hosting supports personal XP and achievements only. The server listens on the local machine. Separate browser profiles can join the same server. Use the same site address and browser profile to keep your identity.

Joining shares a display name and scores. The server keeps a guest or account identifier, name, completed lesson IDs and sync timestamps in scores.sqlite. Leaving hides your entry and retains history for rejoining. Guests should leave before clearing cookies to avoid losing access to a visible entry. Notes and drafts are never shown on the leaderboard.

Each unique lesson earns 10 XP. Weekly rankings use new completions synced after joining, starting Monday at 00:00 UTC. A tied score shares a rank. The server validates lesson IDs and removes duplicates, but relies on browser-reported completions. The leaderboard is for informal practice.
