# BetterWatchTV

A client-side **TV Series Tracker** styled after a **vintage black-and-white theatre and 35mm cinema projection room**, built with **React**, **Vite**, and **Material UI (MUI)**.

BetterWatchTV lets viewers discover television series, inspect sanitized programme synopses and broadcast schedules, track aired regular episodes by season, organize a private watchlist, and export/import portable JSON backups—all without requiring user accounts or a backend server.

---

## Visual Concept

- **Darkroom Noir (Default Dark Theme):** Deep obsidian canvas (`#0D0D0D`), celluloid charcoal cards (`#171717`), silver-ivory typography (`#F2F0EA`), hairline dividers (`#2E2E2E`), and high-contrast chalk-silver actions (`#E6E3DD`).
- **Matinee Print (Light Theme):** Warm archival programme paper (`#F5F3EE`), crisp card surfaces (`#FFFFFF`), deep ink text (`#141414`), and slate metadata (`#55534E`).
- **Typography & Motifs:** `Playfair Display` headings, `Inter` UI copy, `IBM Plex Mono` episode codes/ratings/schedules, pure-CSS 35mm film-strip dividers (`FilmStripDivider`), a bordered marquee wordmark in the navbar, and a 35mm empty-frame fallback (`PosterImage`) when poster art is missing.

---

## Main Features

- **Curated Home Catalog & Live TVmaze Search (`/`):**
  - Displays 10 curated *Featured Screenings* immediately on load from [src/data/featuredShows.json](src/data/featuredShows.json).
  - Live marquee search queries TVmaze (`GET /search/shows?q={query}`) with debouncing, `AbortController` request cancellation, skeleton loading cards, empty search states, and retryable error alerts.
  - Cards display poster artwork, rating, premiere year, broadcast status, genres, and live watchlist status/progress badges when tracked.
- **Show Dossier & Nested Tabs (`/shows/:id` and `/shows/:id/episodes`):**
  - Parent layout (`ShowLayoutPage`) fetches `GET /shows/:id?embed=episodes` once and shares normalized show/episode data with child tabs via React Router `<Outlet context={...} />`.
  - **Programme / Overview tab:** Renders `DOMPurify`-sanitized HTML synopses (`SafeHtml`), premiere/end dates, language, runtime, network/platform, official site link, and quick navigation to Episodes.
  - **Episodes tab:** Groups eligible aired regular episodes into collapsible MUI `Accordion` seasons with per-episode watched checkboxes, expandable sanitized episode summaries, and bulk **Mark Season Watched / Unwatched** toggles.
- **Strict Episode Filtering & Automatic Status Transitions:**
  - Excludes special episodes (`type !== 'regular'` or `number == null`) and unaired/TBA episodes from `totalAired` and completion percentage calculations (displaying a muted note when episodes are excluded).
  - Automatically moves untracked or `Planning` shows to `Watching` when marking an episode watched, advances `Watching` → `Completed` at 100% aired episodes, reverts `Completed` → `Watching` on uncheck, and preserves `watchedEpisodeIds` when manually set to `Dropped`.
- **Private Watchlist & JSON Backup (`/watchlist`):**
  - Four accessible status tabs (**Planning**, **Watching**, **Completed**, **Dropped**) with live badge counts.
  - Filter by title, broadcast status (`All`, `Running`, `Ended`), or genre, and sort by **Recently Updated**, **Title A–Z**, **Progress %**, or **Rating**.
  - Quick inline status updates directly on watchlist cards.
  - Export timestamped `betterwatchtv-backup-YYYY-MM-DD.json` snapshots and restore from `.json` uploads or pasted JSON with strict schema validation (`exportValidation.js`).
- **Accessibility & Reliability:**
  - Skip-to-content link, semantic `<header>`, `<nav>`, `<main>`, `<section>`, and `<footer>` landmarks, strict `h1 → h2 → h3` heading order, visible `:focus-visible` outlines, descriptive ARIA labels and poster `alt` text, `ErrorBoundary` fallback, and responsive layout down to `375px` mobile width.

---

## Setup & Running Locally

### Prerequisites
- **Node.js** 20+ (tested on Node 26) and **npm**

### Fresh Clone Instructions
1. Clone the repository and enter the project directory:
   ```bash
   git clone https://github.com/SNiF21/BetterWatchTV.git
   cd BetterWatchTV
   ```
2. *(Optional)* Create a local `.env` file from `.env.example` if you want to override the TVmaze base URL:
   ```bash
   cp .env.example .env
   ```
   Default value in `.env.example`:
   ```env
   VITE_TVMAZE_BASE_URL=https://api.tvmaze.com
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Build for production or run automated tests:
   ```bash
   npm run build
   npm test
   ```

---

## Available npm Scripts

| Script | Command | Description |
|---|---|---|
| `npm run dev` | `vite` | Starts the local Vite development server with HMR. |
| `npm run build` | `vite build` | Bundles the production build into `dist/`. |
| `npm run preview` | `vite preview` | Serves the built `dist/` bundle locally for verification. |
| `npm test` | `vitest run` | Runs the automated Vitest unit test suite in `jsdom`. |
| `npm run lint` | `oxlint` | Runs static lint checks across `src/`. |

---

## Data Source & Persistence

- **TVmaze API:** Live search (`GET /search/shows?q={query}`) and show + embedded episode lookups (`GET /shows/{id}?embed=episodes`) are encapsulated in [src/services/tvmazeApi.js](src/services/tvmazeApi.js). Note that TVmaze's `/search/shows` endpoint enforces a server-side cap of **10 results per query** with no pagination parameter.
- **Seed Catalog:** [src/data/featuredShows.json](src/data/featuredShows.json) provides 10 verified TV series (*Breaking Bad*, *Better Call Saul*, *Twin Peaks*, *True Detective*, *The Twilight Zone*, *Chernobyl*, *Severance*, *Sherlock*, *Mad Men*, *Fargo*) for zero-latency home rendering.
- **Local Persistence (`localStorage`):**
  - `betterwatchtv_watchlist`: Managed exclusively by [src/services/storageService.js](src/services/storageService.js) with `try/catch` guards against unavailable or corrupted JSON. Stores each tracked entry's `listStatus`, `watchedEpisodeIds`, and a lightweight show metadata snapshot (`id`, `name`, `image`, `genres`, `rating`, `status`, `totalAiredCount`, `updatedAt`) so `/watchlist` renders immediately without re-fetching every tracked show.
  - `betterwatchtv_theme`: Stores `'dark'` or `'light'` mode selection.

---

## Project Structure

```text
BetterWatchTV/
├── .env.example
├── .gitignore
├── .oxlintrc.json
├── index.html
├── package.json
├── vite.config.js
├── README.md
├── docs/
│   ├── plan.md                   # Project plan, development log, and completion evidence
│   └── screenshots/              # Desktop & mobile UI verification captures
└── src/
    ├── App.jsx                   # ErrorBoundary, Providers, BrowserRouter & nested routes
    ├── main.jsx
    ├── index.css
    ├── theme/
    │   └── cinemaTheme.js        # Darkroom Noir & Matinee Print MUI theme factory
    ├── data/
    │   └── featuredShows.json    # 10 verified featured series
    ├── services/
    │   ├── tvmazeApi.js          # TVmaze fetch wrappers & response normalizers
    │   └── storageService.js     # localStorage wrapper (betterwatchtv_watchlist)
    ├── utils/
    │   ├── episodeUtils.js       # Episode eligibility, season grouping, progress math
    │   ├── exportValidation.js   # Backup JSON serialization & strict import validator
    │   ├── sanitizeHtml.js       # DOMPurify HTML sanitizer
    │   └── watchlistReducer.js   # Pure immutable reducer + auto-status transitions
    ├── context/
    │   ├── ThemeContext.jsx      # Dark/light theme provider
    │   ├── cinemaThemeContext.js
    │   ├── WatchlistContext.jsx  # Reducer + localStorage sync provider
    │   └── watchlistStateContext.js
    ├── hooks/
    │   ├── useShowSearch.js      # Debounced TVmaze search + AbortController cleanup
    │   └── useShowDetails.js     # Show + embedded episodes fetch hook
    ├── components/
    │   ├── common/               # EmptyState, ErrorBoundary, ErrorState, LoadingState, SafeHtml
    │   ├── episodes/             # EpisodeRow, SeasonAccordion
    │   ├── layout/               # AppLayout, FilmStripDivider, Navbar
    │   ├── shows/                # PosterImage, ProgressBar, ShowCard, WatchlistStatusSelect
    │   └── watchlist/            # ImportExportDialog, WatchlistControls
    ├── pages/
    │   ├── HomePage.jsx
    │   ├── ShowLayoutPage.jsx
    │   ├── ShowOverviewTab.jsx
    │   ├── ShowEpisodesTab.jsx
    │   ├── WatchlistPage.jsx
    │   └── NotFoundPage.jsx
    └── __tests__/
        ├── episodeUtils.test.js
        ├── exportValidation.test.js
        └── watchlistReducer.test.js
```

---

## Known Limitations

- **Client-Side Storage Only (No Backend or Accounts):** Watchlist data is stored locally in the browser (`localStorage` key `betterwatchtv_watchlist`) and is not synchronized across devices or browsers unless exported and imported manually as JSON.
- **TV Series Only:** Because TVmaze indexes television programming exclusively, theatrical feature films are outside the scope of this tracker.
- **Unaired & Special Episodes Excluded from Progress:** Upcoming/TBA episodes and non-regular specials are intentionally omitted from `totalAired` and percentage calculations so unbroadcast items never lower completion progress.
- **TVmaze Search Result Cap (Max 10 per Query):** Both the curated home catalog (`featuredShows.json`) and live search loading skeletons are aligned to **10 items**, matching TVmaze's public `/search/shows?q={query}` endpoint, which enforces a server-side limit of at most **10 ranked matches** per query without pagination.
- **Network Requirement for Uncached Show Details & Search:** While the curated home grid and saved watchlist render offline from local data, searching new titles or loading full show overviews/episode lists requires live access to `api.tvmaze.com` (subject to TVmaze rate limits).
