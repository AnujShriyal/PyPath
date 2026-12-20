# PyPath website

The home page includes a searchable library with 17 Python Basics, 9 Python Essentials, 25 Data Structures & Algorithms lessons and 12 interview questions. Each lesson has a bookmarkable URL, such as [binary search](http://127.0.0.1:5317/#/learn/36).

## Development

Use Node.js 24 or newer and run `npm ci` on a fresh checkout. Run `npm run dev` for the Vite development server with React hot reload and the scores API. Vite prints its local URL. Browser storage is separate for each port.

- `src/pages/` holds the course library, lessons, notes and leaderboard. The playground reuses the editor in `src/components/`.
- `src/hooks/` manages Python execution and score synchronization.
- `src/data/` contains the four course files and their shared index. Keep existing lesson IDs stable because notes, URLs and scores depend on them.
- `src/utils/` handles progress and achievements. Styles live in `src/styles/`.
- `public/` contains illustrations and the Python worker. Vite copies Pyodide from npm to the ignored `public/pyodide/` folder.
- `server/` serves the production build and SQLite leaderboard. The database stays in the project root outside the served files.
- `tests/` contains curriculum and leaderboard checks.

## Running locally

Run `npm start` in this directory and open [PyPath](http://127.0.0.1:5317/). On a fresh copy, install Node.js and run `npm ci` first. The Python runtime, icons and fonts are served locally. No Python installation is needed.

Read **How it works**, compare the example with its output, then write your own solution under **Your turn**. Choose **Run code** to check it, then **Complete lesson** to save notes. **Show hint** reveals a clue and an optional worked solution. For Python Essentials and DSA, **Use starter code** provides a scaffold with a blank marked by three underscores. Open **My Notes** to add personal reminders or download your notebook as Markdown. Use **Playground** for code that isn't part of a lesson.

In lessons and the playground, press **Tab** to insert four spaces or indent selected lines. **Shift+Tab** removes one level. Press **Escape** followed by **Tab** to leave the editor with the keyboard.

Use the same browser profile and address each time. Clearing site data removes saved drafts, progress and notes. Exported notes are for reading and cannot restore progress. Each browser profile has one learner. Changing the display name keeps the same progress.

Python runs in a fresh browser worker with a 12-second limit. Use your own trusted code. Interactive terminal input and installing extra packages are outside the scope of these exercises.

Run `npm test` to check lesson solutions, starter code and syntax error reporting.

## Interview practice

The [interview track](http://127.0.0.1:5317/#/learn/52) includes four medium and eight hard problems. Write solve and return the result. Run code checks multiple inputs directly. Timing and complexity targets are for self-assessment. Use the follow-up to practice explaining your approach. Interview completions count toward DSA scores.

## Static hosting

Run `npm run build` and serve the contents of `dist` over HTTP or HTTPS. The site includes its own Python runtime. Keep the pyodide and workers folders intact and serve .wasm files with the application/wasm MIME type. Hash routes work without server rewrites. Progress is specific to the browser and site address. Hosting at a different address starts a fresh notebook.

## Leaderboard

Run npm start with Node.js 24 or later for the shared leaderboard. Standalone static hosting supports personal XP and achievements only. The server listens on the local machine. Separate browser profiles can join the same server. Use the same site address and browser profile to keep your identity.

Joining shares a display name and scores. The server keeps a cookie-linked identifier, name, completed lesson IDs and sync timestamps in scores.sqlite. Leaving hides your entry and retains history for rejoining. Leave before clearing cookies to avoid losing access to a visible entry. Notes and drafts remain local.

Each unique lesson earns 10 XP. Weekly rankings use new completions synced after joining, starting Monday at 00:00 UTC. A tied score shares a rank. The server validates lesson IDs and removes duplicates, but relies on browser-reported completions. The leaderboard is for informal practice.
