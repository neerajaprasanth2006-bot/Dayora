# Dayora

**Plan your days. Build your habits. Understand your growth.**

Dayora is a calm, premium personal-planning SaaS app. It brings tasks, calendar, diary,
habits, goals, mood and analytics into one workspace — with an AI companion that drafts
suggestions while you stay in control.

This project is being built and verified **one stage at a time**. Nothing is marked
complete until its real functionality works end to end.

---

## Current status

The Stage 1 foundation is complete, and this preview now also includes four seasonal
themes, a working digital diary, a real Settings page and installable PWA support.

What works today:

- A complete responsive **landing page** with the product vision, feature overview,
  AI-companion section, privacy/security section and footer.
- A persistent **app shell**: sidebar navigation on desktop, slide-out drawer on
  tablet/mobile, fixed bottom tabs on phones, top bar and profile menu.
- A genuinely interactive **dashboard preview**:
  - add, complete, filter and delete today's tasks;
  - check habits in and out for today;
  - log today's mood;
  - reset the workspace to fresh sample data;
  - charts and percentages that are calculated from the saved preview records.
- **Four seasonal themes plus the original Dayora identity**:
  - Spring — blush pink, lavender and soft green;
  - Summer — peach, pastel yellow, warm pink and soft orange;
  - Autumn — dusty rose, mauve, burgundy and terracotta;
  - Winter — icy blue, lavender, silver and white;
  - Dayora — the original lavender and soft pink look, kept as the default.
- **Season detection without location access**:
  - the season is read from the date, your chosen region and either the
    meteorological or astronomical calendar;
  - the dashboard shows the current season, a seasonal welcome and a suggestion to
    apply the matching theme;
  - automatic switching can be turned on or off, and a manual choice is remembered.
- A working **Digital Diary**:
  - create, edit and delete entries with a title, body, date, optional mood and tags;
  - search history by words, titles or tags;
  - browse entries through a month calendar;
  - a quiet, focus writing mode;
  - recent entries appear on the dashboard.
- A real **Settings** page:
  - edit your display name and profile;
  - preview and choose any of the five themes;
  - toggle automatic seasonal switching;
  - choose a region and seasonal calendar;
  - see account status honestly, with sign-out disabled until authentication exists;
  - install instructions and, when the browser offers it, a real install prompt.
- **PWA support**: web manifest, generated app icons, theme colours, a production
  service worker, an offline app shell and a responsive installed experience.
- A 404 page, keyboard-friendly focus styles and reduced-motion support.

> **Important:** there are **no accounts and no database yet**. The dashboard, diary and
> profile use clearly-labelled **sample data stored in your browser** (`localStorage`).
> They are real, working interfaces — but they are not yet private per account. Supabase
> authentication, PostgreSQL and Row Level Security arrive in Stage 2.
>
> In particular, the diary is private to *this device and browser*, not to a signed-in
> user. Anyone who can use this browser profile can read it. Per-user privacy is a
> Stage 2 feature, and this limitation is stated in the app itself.

The preview sample data is seeded relative to *today*. Dashboard samples refresh when the
stored day no longer matches the current day, while **diary entries and profile edits are
kept**. Resetting the preview restores the sample dashboard only — it never deletes a
diary entry.

---

## Run it on your computer (beginner friendly)

### 1. Check Node.js

You need **Node.js 20 or newer** (Node 22 is recommended). In a terminal run:

```bash
node --version
npm --version
```

If Node is missing, install the LTS version from <https://nodejs.org>.

### 2. Open the project folder

In VS Code: **File → Open Folder…** and choose this project folder.
Then open the built-in terminal with **Ctrl + `** (Control + backtick).

### 3. Install dependencies (once)

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open the address it prints, usually:

```
http://localhost:5173
```

The landing page is at `/`, the dashboard preview is at `/app`, the diary at
`/app/diary` and Settings at `/app/settings`.

### 5. Stop the server

Press **Ctrl + C** in the terminal.

### Other commands

| Command             | What it does                                             |
| ------------------- | -------------------------------------------------------- |
| `npm run dev`       | Start the local development server with hot reload       |
| `npm run build`     | Type-check the whole project, then build for production  |
| `npm run preview`   | Serve the production build locally                       |
| `npm run typecheck` | Check TypeScript types without producing output          |

To register and test the service worker locally, run the **production** build:

```bash
npm run build
npm run preview
```

The service worker is deliberately **not** registered during `npm run dev`, so hot reload
stays predictable.

---

## Seasonal themes

Dayora keeps its original lavender identity as the default `Dayora` theme. The four
seasonal palettes are additions that recolour the same design tokens, so every page,
chart and component shifts together without duplicated layouts.

### How the season is detected

- **No precise location is requested.** You pick a region in Settings, such as
  “United Kingdom & Ireland” or “Australia & New Zealand”.
- The region determines the **hemisphere**.
- The date is read against either:
  - the **meteorological calendar** (seasons start on the first of March, June,
    September and December), or
  - the **astronomical calendar** (seasons start around the solstices and equinoxes).
- The southern hemisphere seasons are reversed automatically.

### Automatic versus manual

- With **automatic seasonal switching on**, the palette follows the detected season.
- Choosing a theme manually turns automatic switching off, so Dayora never overwrites
  the look you picked.
- Preferences are saved under `dayora:preferences:v1`, separately from preview records,
  so resetting the dashboard does not change your theme or region.

Seasonal welcome messages:

- Spring — “Spring is here! A beautiful time for fresh beginnings.”
- Summer — “Hello, Summer! Let your goals shine.”
- Autumn — “Autumn is here. Take time to reflect and grow.”
- Winter — “Winter has arrived. Slow down and make space for yourself.”

---

## Digital diary

The diary is designed to stay out of the way while you write.

- **Create, edit and delete** entries with a title, body, date, optional mood and tags.
- **Search** across titles, body text and tags.
- **Browse by calendar** using a month grid; days with entries show a soft dot.
- **Focus mode** hides the date, mood and tags so only the writing remains.
- **Recent entries** appear on the dashboard.
- Entries are stored in the same browser preview store as the dashboard and survive
  page reloads and preview resets.

Every entry clearly states that it is stored in this browser only. Per-user private
storage depends on authentication and is not faked.

---

## Install Dayora as an app (PWA)

Dayora can be installed from the browser and opened full-screen like an app.

### Android (Chrome)

1. Open Dayora in Chrome.
2. Tap the **three-dot menu** in the top-right.
3. Choose **Install app** (or **Add to Home screen**).
4. Confirm.

Dayora then opens without the browser address bar. Your preview data and diary are the
same data already saved in this browser.

### iPhone / iPad (Safari)

1. Open Dayora in Safari.
2. Tap the **Share** button.
3. Scroll and tap **Add to Home Screen**.
4. Confirm.

### Offline behaviour

After the first successful load of the production build, the service worker caches the
app shell and built assets. Pages you have already opened remain available offline, and
the diary keeps working because its data lives in `localStorage`. A connection is still
needed to load brand-new remote assets or fonts.

> Dayora installed this way is a **web app**, not a native Play Store or App Store
> download. The app does not claim otherwise.

---

## Tech stack

- **React 19** + **TypeScript** (strict) with **Vite**
- **Tailwind CSS v4** with custom lavender design tokens and seasonal token overrides
- **React Router** for pages and navigation
- **Recharts** for the productivity chart
- **Lucide** icons
- **Inter** + **Instrument Serif** typography

Planned for later stages:

- **Supabase** — authentication, PostgreSQL database, Row Level Security
- **Supabase Edge Functions** — secure server-side Gemini API calls

---

## Folder structure

```
Default Project/
├─ public/
│  ├─ favicon.svg               Brand icon
│  ├─ manifest.webmanifest      PWA identity, icons and shortcuts
│  ├─ sw.js                     Production-only offline service worker
│  ├─ icons/                    Generated 192, 512, maskable and Apple icons
│  └─ robots.txt
├─ scripts/
│  └─ generate-icons.mjs        Rebuilds the PNG icons with no image library
├─ src/
│  ├─ components/
│  │  ├─ app/                   App shell, sidebar, top bar, dashboard cards
│  │  │  ├─ dashboard/          Dashboard cards incl. SeasonBanner, RecentDiaryCard
│  │  │  └─ diary/              Calendar, editor and mood dot for the diary
│  │  ├─ brand/                 Logo mark + wordmark
│  │  ├─ theme/                 Seasonal background illustrations
│  │  └─ ui/                    Reusable Button, Card, Modal, Toast, Switch, etc.
│  ├─ lib/
│  │  ├─ types.ts               Data shapes (mirrors the future database tables)
│  │  ├─ date.ts                Date, month-grid and relative-day helpers
│  │  ├─ constants.ts           Priorities, moods, habit tones, event kinds
│  │  ├─ metrics.ts             Dashboard + diary calculations
│  │  ├─ seed.ts                Sample preview records (version 2)
│  │  ├─ preview-store.tsx      localStorage records + task/diary/profile actions
│  │  ├─ season.ts              Season detection, themes, regions and calendars
│  │  ├─ preferences.tsx        Persisted theme, region and calendar preferences
│  │  ├─ install.ts             Real browser install-prompt hook
│  │  ├─ features.ts            Coming-soon copy per unbuilt module
│  │  └─ nav.ts                 Sidebar / mobile navigation config
│  ├─ pages/
│  │  ├─ Landing.tsx
│  │  ├─ Dashboard.tsx
│  │  ├─ Diary.tsx
│  │  ├─ Settings.tsx
│  │  ├─ ComingSoon.tsx
│  │  └─ NotFound.tsx
│  ├─ App.tsx                   Routes and providers
│  ├─ main.tsx                  React entry point + service-worker registration
│  └─ index.css                 Design tokens, seasonal themes, base styles
├─ .env.example                 Safe environment template (no secrets)
├─ .gitignore
├─ index.html                   Manifest, theme colour and Apple PWA tags
├─ package.json
├─ tsconfig.json
└─ vite.config.ts
```

---

## How the preview data flows

1. `src/lib/seed.ts` creates deterministic sample tasks, habits, habit logs, moods,
   events, goals and diary entries — all relative to today.
2. `src/lib/preview-store.tsx` loads that data from `localStorage` key
   `dayora:preview:v1`. A calendar day change refreshes dashboard samples but keeps
   `diaryEntries` and `profile`.
3. Components call store actions (`addTask`, `toggleTask`, `deleteTask`, `toggleHabit`,
   `setTodayMood`, `saveDiaryEntry`, `deleteDiaryEntry`, `updateProfile`,
   `resetPreview`).
4. Every chart, ring and percentage is computed in `src/lib/metrics.ts` from those
   stored records. **No random numbers are generated for display.**
5. Theme, region and calendar preferences live separately in
   `dayora:preferences:v1` and are applied to `<html data-theme="…">` before paint.

In Stage 2 this store is replaced by Supabase queries for the signed-in user. The
components and metric helpers are intentionally shaped like the future database rows
(see `src/lib/types.ts`) to keep that migration small.

---

## Planned architecture

```
Browser (React + Vite)
   │
   ├── Supabase Auth  ──────────  sign up / sign in / session
   ├── Supabase Postgres ───────  tasks, events, diary, habits, goals, moods…
   │      └── Row Level Security  each row limited to auth.uid()
   │
   └── Supabase Edge Function ──  server-side Gemini calls
          └── GEMINI_API_KEY     stored as a server secret only
```

Planned tables (all with per-user Row Level Security):

- `profiles` — display name, avatar, timezone, theme
- `tasks` — title, notes, priority, due date/time, completion
- `events` — calendar entries
- `diary_entries` — title, body, mood, date, tags
- `habits` + `habit_logs` — definitions and daily check-ins
- `goals` — daily / weekly / monthly targets and progress
- `moods` — one check-in per day
- `settings` — reminder and appearance preferences

---

## Security rules for this project

These rules are followed from Stage 1, not added later:

- **No secret keys in the frontend.** Vite exposes every `VITE_*` variable to the
  browser, so only the Supabase project URL and public **anon** key may use that prefix.
- **Gemini stays server-side.** The API key will live only in the Supabase Edge
  Function's environment (`supabase secrets set GEMINI_API_KEY=…`).
- **`.env` files are git-ignored.** Only `.env.example` with empty placeholders is
  committed.
- **Row Level Security on every table**, so a user can only read or change their own
  records.
- **AI suggestions are reviewed before saving.** Generated plans, tasks and goal steps
  are shown as drafts with explicit approval.
- **Honest preview labels.** Local-only storage and unavailable account features are
  labelled, never presented as secure per-user data.

---

## Roadmap

| Stage | Scope                                                              | Status      |
| ----- | ------------------------------------------------------------------ | ----------- |
| 1     | Project setup, landing page, navigation, dashboard preview         | ✅ Complete |
| 1.5   | Seasonal themes, digital diary, Settings, PWA install support      | ✅ Complete |
| 2     | Supabase auth, database, RLS, daily planner                        | ⏳ Next     |
| 3     | Monthly calendar + diary synced to a real private account          | Planned     |
| 4     | Habits + goals                                                     | Planned     |
| 5     | Mood tracker + analytics from real saved records                   | Planned     |
| 6     | AI companion via secure server-side Gemini                         | Planned     |
| 7     | Account management, accessibility polish, deployment               | Planned     |

The Stage 1.5 features are real working previews on top of local storage. They will be
migrated to per-user Supabase records in Stage 2–3 rather than rebuilt.

---

## Troubleshooting

- **Port already in use** — stop the other process, or run `npm run dev -- --port 5174`.
- **Blank preview / old sample data** — use the profile menu → **Reset preview**, or clear
  the site's local storage for `localhost:5173`.
- **Theme looks unexpected** — automatic seasonal switching may be on. Open
  **Settings → Appearance** and either turn it off or choose the Dayora theme.
- **Wrong season** — check the region and seasonal calendar in **Settings → Region &
  seasons**. No device location is used.
- **Diary entry is missing** — entries survive resets and reloads, but clearing site data
  removes them. Private browsing may block storage entirely.
- **Install button is unavailable** — browsers only offer installation on HTTPS (or
  localhost) with a registered service worker. Use `npm run build` and `npm run preview`,
  then install from the browser menu.
- **Fonts look different** — the Google Fonts stylesheet requires an internet connection
  the first time; the system serif/sans fallbacks are used otherwise.
- **Build fails on a type error** — run `npm run typecheck` to see the exact file and line.

---

## Next step

Stage 2 will connect **Supabase authentication and the database**, add Row Level
Security policies, and turn the daily planner into a real per-user feature. It will also
make the diary genuinely private per account and enable the account sign-out shown as
disabled in Settings today. Before that begins, the app will need a Supabase project URL
and public anon key in a local `.env` file (never committed).
