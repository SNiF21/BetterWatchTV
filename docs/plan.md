# BetterWatchTV — Project Plan

## 1. Initial idea
TV viewers who follow multiple ongoing and classic series across broadcast networks and streaming platforms often struggle with bloated social trackers that require accounts, mix movies with television, or obscure true progress behind upcoming/unaired episodes. **BetterWatchTV** solves this as a fast, private, client-side **TV Series Tracker** that lets users discover shows, inspect air schedules and episode lists, track watched episodes by season, and manage a personal watchlist backed up as portable JSON.

The project targets casual and dedicated TV viewers who prefer a distraction-free personal logbook over social feeds. To give the application a memorable, cohesive identity, BetterWatchTV adopts a **vintage black-and-white theatre / 35mm cinema projection room** aesthetic ("Darkroom Noir" dark mode by default, paired with a "Matinee Print" light mode). Classic display serif headings, crisp monochrome contrast, and subtle 35mm film-strip motifs frame live television data from the TVmaze API without visual clutter.

---

## 2. Scope

### Must-have features
- **Home & Discovery (`/`):** Curated "Featured Screenings" grid loaded from local JSON (`src/data/featuredShows.json`) plus a live TVmaze search bar (`GET /search/shows?q={query}`) with request cancellation (`AbortController`), loading skeletons, empty state, and error/retry handling.
- **Show Details with Nested Routes (`/shows/:id`):**
  - Parent layout displaying poster, genres, rating, status, air schedule, watchlist status selector (`Not Tracked`, `Planning`, `Watching`, `Completed`, `Dropped`), and overall series progress bar.
  - Overview tab (`/shows/:id`) displaying a `DOMPurify`-sanitized HTML summary and programme metadata.
  - Episodes tab (`/shows/:id/episodes`) grouping eligible aired regular episodes into collapsible season accordions with per-episode checkboxes and a "Mark Season Watched / Unwatched" toggle.
- **Strict Episode Filtering & Auto-Status Rules:** Exclude unaired and special episodes from total aired counts and progress percentages; automatically transition watchlist statuses (`Not Tracked`/`Planning` → `Watching` → `Completed`, reverting `Completed` → `Watching` if an episode is unchecked, and preserving watched progress when set to `Dropped`).
- **Private Watchlist (`/watchlist`):** Four status tabs (`Planning`, `Watching`, `Completed`, `Dropped`) with live counts, title/status/genre filtering, sorting (`Recently Updated`, `Title A–Z`, `Progress %`, `Rating`), and `localStorage` persistence.
- **JSON Export & Import:** Downloadable `betterwatchtv-backup-YYYY-MM-DD.json` backups and strict schema-validated JSON import (file upload or pasted text) with clear validation feedback.
- **Reliability & Accessibility:** Error Boundary, semantic landmarks, keyboard navigation, WCAG AA monochrome contrast, and unit tests for pure business logic.

### Optional features included
- **Darkroom Noir / Matinee Print theme toggle** persisted in `localStorage` (`betterwatchtv_theme`).
- **Custom CSS 35mm film-strip dividers** and a **monochrome 35mm film-frame fallback** for shows lacking poster artwork.
- **Expandable per-episode summaries** sanitized with `DOMPurify`.

### Features deliberately left out
- **Movies / theatrical films:** The TVmaze API covers television series exclusively, so BetterWatchTV stays focused on episodic TV tracking.
- **Backend server & user accounts:** All state persists locally in `localStorage` behind a dedicated `storageService.js` boundary so a backend could be introduced later without rewriting UI components.
- **Streaming provider availability & regional pricing:** Excluded to keep show pages uncluttered and focused on TVmaze metadata and watch progress.
- **Personalized recommendations & social feeds:** Avoids algorithmic noise and preserves the private cinema-logbook experience.
- **Tracking unaired or special episodes in completion percentage:** Intentionally excluded so upcoming air dates or bonus specials do not penalize a viewer's completion progress.

---

## 3. User journey
1. **Discover or Search (`/`):** The user lands on the Home screen and sees the Marquee Search Bar above the curated *Featured Screenings* grid. Typing a query fetches live results from TVmaze (with stale requests cancelled via `AbortController`). Clearing the search bar immediately restores the featured grid.
2. **Inspect Show Programme (`/shows/:id`):** Clicking any show card navigates to `/shows/:id`, loading the show's full metadata and embedded episode list. On the default *Programme / Overview* tab, the user reads the sanitized synopsis, checks broadcast days/network/runtime, and optionally sets an initial watchlist status (such as `Planning`).
3. **Track Episodes & Seasons (`/shows/:id/episodes`):** Switching to the *Episodes* tab (via the tab bar or overview button) reveals season accordions containing eligible aired regular episodes. Checking a single episode or clicking *Mark Season Watched* automatically adds/moves the show to `Watching` and updates the series progress bar; finishing the final aired episode automatically moves the show to `Completed`.
4. **Organize the Watchlist (`/watchlist`):** Navigating to `/watchlist` displays the user's tracked shows separated into `Planning`, `Watching`, `Completed`, and `Dropped` tabs with live badge counts. The user filters by title, broadcast status, or genre and sorts by update time, title, progress, or rating.
5. **Back Up & Restore (`/watchlist`):** From the Import/Export dialog, the user exports a timestamped `betterwatchtv-backup-YYYY-MM-DD.json` file or imports an existing backup, receiving clear validation alerts before state and `localStorage` are updated.

---

## 4. Application structure

### Routes (React Router with `<Outlet />`)
- `/` (`HomePage.jsx`): Featured Screenings catalog and live TVmaze search results.
- `/shows/:id` (`ShowLayoutPage.jsx`): Fetches show + embedded episodes via `useShowDetails`, renders the show header, watchlist controls, and MUI Tabs wrapping `<Outlet />`.
  - Index route `/shows/:id` (`ShowOverviewTab.jsx`): Sanitized HTML summary, metadata table, and quick link to Episodes.
  - Nested route `/shows/:id/episodes` (`ShowEpisodesTab.jsx`): Season accordions, episode checkboxes, and season bulk toggles.
- `/watchlist` (`WatchlistPage.jsx`): Four-tab private watchlist, filter/sort controls, and JSON backup dialog.
- `*` (`NotFoundPage.jsx`): Vintage 404 screen with navigation back to Home.

### Component & Module Architecture
- **Layout (`src/components/layout/`):** `AppLayout.jsx` (skip link, header, main container, footer), `Navbar.jsx` (marquee brand wordmark, Home & Watchlist links, theme toggle), `FilmStripDivider.jsx`.
- **Common (`src/components/common/`):** `ErrorBoundary.jsx`, `LoadingState.jsx`, `ErrorState.jsx`, `EmptyState.jsx`, `SafeHtml.jsx`.
- **Shows (`src/components/shows/`):** `ShowCard.jsx`, `PosterImage.jsx`, `ProgressBar.jsx`, `WatchlistStatusSelect.jsx`.
- **Episodes (`src/components/episodes/`):** `SeasonAccordion.jsx`, `EpisodeRow.jsx`.
- **Watchlist (`src/components/watchlist/`):** `WatchlistControls.jsx`, `ImportExportDialog.jsx`.
- **Shared State & Hooks (`src/context/`, `src/hooks/`):**
  - `ThemeContext.jsx`: Manages `'dark' | 'light'` theme mode persisted in `betterwatchtv_theme`.
  - `WatchlistContext.jsx`: Wraps `useReducer(watchlistReducer, ...)` and syncs changes to `storageService.js`.
  - `useShowSearch.js` and `useShowDetails.js`: Encapsulate TVmaze fetching, loading/error states, and `AbortController` cleanup.
- **Services & Pure Utilities (`src/services/`, `src/utils/`):** `tvmazeApi.js`, `storageService.js`, `episodeUtils.js`, `sanitizeHtml.js`, `watchlistReducer.js`, `exportValidation.js`.

---

## 5. Data model

### Watchlist Persisted State (`localStorage` key: `betterwatchtv_watchlist`)
```json
{
  "version": 1,
  "entries": {
    "169": {
      "id": 169,
      "name": "Breaking Bad",
      "image": {
        "medium": "https://static.tvmaze.com/uploads/images/medium_portrait/501/1253519.jpg",
        "original": "https://static.tvmaze.com/uploads/images/original_untouched/501/1253519.jpg"
      },
      "genres": ["Drama", "Crime", "Thriller"],
      "rating": 9.2,
      "status": "Ended",
      "totalAiredCount": 62,
      "listStatus": "Watching",
      "watchedEpisodeIds": [12192, 12193],
      "updatedAt": "2026-11-28T14:00:00.000Z"
    }
  }
}
```
Storing the lightweight metadata snapshot (`id`, `name`, `image`, `genres`, `rating`, `status`, `totalAiredCount`, `updatedAt`) alongside `listStatus` and `watchedEpisodeIds` allows `/watchlist` to render, filter, sort, and calculate progress immediately without re-fetching every show from TVmaze.

### Normalized TVmaze Show Shape
```json
{
  "id": 169,
  "name": "Breaking Bad",
  "summary": "<p>...</p>",
  "genres": ["Drama", "Crime", "Thriller"],
  "rating": 9.2,
  "status": "Ended",
  "premiered": "2008-01-20",
  "ended": "2013-09-29",
  "language": "English",
  "runtime": 60,
  "officialSite": "http://www.amc.com/shows/breaking-bad",
  "schedule": { "time": "22:00", "days": ["Sunday"] },
  "networkName": "AMC",
  "image": { "medium": "...", "original": "..." }
}
```

### Normalized Episode Shape
```json
{
  "id": 12192,
  "name": "Pilot",
  "season": 1,
  "number": 1,
  "type": "regular",
  "airdate": "2008-01-20",
  "airstamp": "2008-01-21T03:00:00+00:00",
  "runtime": 60,
  "summary": "<p>...</p>"
}
```

### Business & Validation Rules
- **Eligible Episodes:** An episode is eligible only if `type === 'regular'`, `number != null`, it has either `airstamp` or `airdate`, and its parsed air timestamp is `<= now`.
- **Progress Percentage:** `totalAired === 0 ? 0 : Math.round((watchedAiredCount / totalAired) * 100)`.
- **Auto-Status Transitions:**
  - Checking an episode on an untracked or `Planning` show sets `listStatus` to `'Watching'`.
  - When `watchedAiredCount === totalAired && totalAired > 0`, `listStatus` becomes `'Completed'`.
  - Unchecking an episode while in `'Completed'` moves `listStatus` back to `'Watching'`.
  - Unchecking the last watched episode while in `'Watching'` keeps `'Watching'` at `0%`.
  - Setting `'Dropped'` preserves `watchedEpisodeIds` intact.
- **Import Validation (`exportValidation.js`):** Verifies JSON structure (`version`, `entries` object), numeric positive IDs, valid `listStatus` (`Planning | Watching | Completed | Dropped`), numeric `watchedEpisodeIds` arrays, and required snapshot strings (`name`).

---

## 6. Data source
- **TVmaze REST API** (configured via `VITE_TVMAZE_BASE_URL`, defaulting to `https://api.tvmaze.com`):
  - `GET /search/shows?q={query}` for live user searches.
  - `GET /shows/{id}?embed=episodes` for full show metadata, schedule, network/webChannel, and all episodes in a single request.
- **Bundled Local Seed Catalog (`src/data/featuredShows.json`):** Contains 8–10 curated, verified TVmaze series records so the Home screen loads immediately without hitting external rate limits on initial render.
- **Local Persistence (`localStorage`):** Managed exclusively by `src/services/storageService.js` under `betterwatchtv_watchlist` (and `betterwatchtv_theme` for theme preference), wrapped in `try/catch` guards so corrupted storage falls back safely to an empty watchlist.
- **Async UI State Handling:** Every API-driven view handles `loading` (MUI Skeletons), `error` (MUI Alert + Retry button), and `empty` ("No programmes found matching...") states cleanly, cancelling stale fetches with `AbortController`.

---

## 7. Interface plan

### Desktop Wireframe (`>=1200px`)
```text
+----------------------------------------------------------------------+
| [FilmIcon] BetterWatchTV          Home   Watchlist (4)   [ThemeBtn]  |
|----------------------------------------------------------------------|
| [o][o][o][o][o][o][o][o] 35mm Film Strip Divider [o][o][o][o][o][o]  |
+----------------------------------------------------------------------+
|  FEATURED SCREENINGS / SEARCH THE ARCHIVE                            |
|  [ Search TV series (e.g. Twin Peaks, Severance)...        (Clear) ] |
|                                                                      |
|  +-------------+  +-------------+  +-------------+  +-------------+  |
|  | [ Poster ]  |  | [ Poster ]  |  | [ Poster ]  |  | [ Poster ]  |  |
|  | Title       |  | Title       |  | Title       |  | Title       |  |
|  | Drama • 9.2 |  | Sci-Fi •8.7 |  | Crime • 8.9 |  | Mystery•8.8 |  |
|  | [Watching]  |  |             |  | [Completed] |  | [Planning]  |  |
|  | [=====>  ]  |  |             |  | [=========] |  |             |  |
|  +-------------+  +-------------+  +-------------+  +-------------+  |
+----------------------------------------------------------------------+

Show Detail View (/shows/:id and /shows/:id/episodes):
+----------------------------------------------------------------------+
| +----------+  Breaking Bad                       [Status: Watching v]|
| |          |  Drama • Crime • Thriller • 9.2 ★ • Ended               |
| |  Poster  |  Airs: Sundays at 22:00 on AMC                          |
| |          |  Progress: [===========>       ] 38 / 62 aired (61%)    |
| +----------+                                                         |
|  [ PROGRAMME / OVERVIEW ]   [ EPISODES (62) ]                        |
|----------------------------------------------------------------------|
|  > Season 1 (7 / 7 watched)              [ Mark Season Unwatched ]   |
|    [x] S01E01  Pilot                        2008-01-20   60m   [v]   |
|    [x] S01E02  Cat's in the Bag...          2008-01-27   48m   [v]   |
+----------------------------------------------------------------------+
```

### Mobile Wireframe (`375px`)
```text
+----------------------------------+
| [Film] BetterWatchTV  [Menu/Nav] |
| [o][o][o][o][o][o][o][o][o][o]   |
+----------------------------------+
| [ Search TV series...        ]   |
|                                  |
| +------------------------------+ |
| | [Poster]  Breaking Bad       | |
| |           Drama • 9.2 ★      | |
| |           [Watching] 61%     | |
| +------------------------------+ |
| +------------------------------+ |
| | [Poster]  Severance          | |
| |           Sci-Fi • 8.7 ★     | |
| +------------------------------+ |
+----------------------------------+
```

### Theme & MUI Components
- **Responsive Breakpoints:** Mobile-first MUI `Grid` / `Container` layout (`xs: 375px+`, `sm: 600px+`, `md: 900px+`, `lg: 1200px+`) ensuring zero horizontal overflow.
- **Vintage B&W Theatre Theme (`src/theme/cinemaTheme.js`):**
  - *Darkroom Noir (default dark):* `#0D0D0D` obsidian canvas, `#171717` / `#212121` celluloid surfaces, `#F2F0EA` silver-ivory text, `#A6A49E` ash secondary text, `#2E2E2E` hairline borders, `#E6E3DD` chalk-silver primary actions, muted crimson errors.
  - *Matinee Print (light):* `#F5F3EE` archival paper background, `#FFFFFF` cards, `#141414` ink text, `#55534E` slate secondary text, `#D8D4CC` dividers.
  - *Typography:* `Playfair Display` (headings), `Inter` (UI/body), `IBM Plex Mono` (episode codes `S01E04`, ratings, years, schedules).
- **MUI Components:** `AppBar`, `Toolbar`, `Container`, `Grid`, `Card`, `CardContent`, `CardMedia`, `Tabs`, `Tab`, `Accordion`, `AccordionSummary`, `AccordionDetails`, `Checkbox`, `Select`, `MenuItem`, `TextField`, `Button`, `IconButton`, `Chip`, `LinearProgress`, `Dialog`, `Alert`, `Skeleton`, `Tooltip`.

---

## 8. Accessibility plan
- **Skip-to-Content Link:** Visually hidden link at the top of `AppLayout` that becomes visible on focus and jumps directly to `<main id="main-content">`.
- **Semantic Landmarks & Heading Hierarchy:** Proper `<header>`, `<nav>`, `<main>`, `<section>`, and `<footer>` landmarks with a single `<h1>` per page and ordered `<h2>` → `<h3>` headings.
- **Keyboard Navigation:** All navigation links, search controls, tabs, season accordions, episode checkboxes, status dropdowns, and import/export dialogs are fully operable via keyboard with clear `:focus-visible` outlines.
- **WCAG AA Monochrome Contrast:** Both Darkroom Noir and Matinee Print palettes are tuned for >= 4.5:1 body text contrast and >= 3:1 UI border/control contrast.
- **ARIA & Screen Reader Support:** Descriptive `aria-label` attributes on icon-only controls (theme toggle, clear search), `aria-current="page"` on active navigation links, descriptive `alt` text on all show posters (e.g., `"Poster for Twin Peaks"`), and `Alert` status/error announcements for failed fetches and invalid JSON imports.

---

## 9. Testing plan

### Manual Testing & Edge Cases
- **Discovery & Search:** Verify curated grid loads offline from `featuredShows.json`; test live search, rapid typing (`AbortController` cancellation), empty results message, clearing search, and network failure Retry button.
- **Missing Assets & Sanitization:** Confirm shows without posters render the 35mm empty-frame fallback and TVmaze HTML summaries strip unsafe scripts/attributes via `DOMPurify`.
- **Episode Filtering:** Verify shows with upcoming episodes or specials exclude them from `totalAired` and show the muted exclusion note.
- **Corrupt Storage & Responsive Layout:** Test malformed JSON in `localStorage` and in the import dialog; inspect all pages at `1280px+` desktop and `375px` mobile for zero horizontal overflow and clean keyboard tab order.

### Automated Vitest Suite (`src/__tests__/`)
1. `episodeUtils.test.js`: Excludes unaired future episodes and special episodes from aired count.
2. `episodeUtils.test.js`: Computes accurate progress percentage (`0%`, partial, `100%`, and `0` aired episodes edge case).
3. `episodeUtils.test.js`: Groups eligible aired regular episodes cleanly by season number.
4. `watchlistReducer.test.js`: Checking an episode automatically transitions untracked / `Planning` → `Watching`.
5. `watchlistReducer.test.js`: Completing all aired episodes automatically transitions `Watching` → `Completed`.
6. `watchlistReducer.test.js`: Unchecking an episode in `Completed` reverts status to `Watching`.
7. `watchlistReducer.test.js`: Setting status to `Dropped` preserves `watchedEpisodeIds` immutably.
8. `exportValidation.test.js`: Accepts valid exported JSON and rejects malformed or invalid-status payloads with clear errors.

---

## 10. Task breakdown
Target completion ahead of the **December 6, 2026** deadline:

| Phase | Deliverable | Target Window |
|---|---|---|
| Phase 1 | Project scaffold, npm dependencies, Vitest config, starter cleanup, and `docs/plan.md` | Nov 28, 2026 |
| Phase 2 | Vintage B&W theatre MUI themes (`Darkroom Noir` / `Matinee Print`), `AppLayout`, `Navbar`, `FilmStripDivider`, `ErrorBoundary`, and nested routing | Nov 29, 2026 |
| Phase 3 | Verified `featuredShows.json`, `tvmazeApi.js`, `storageService.js`, pure utilities (`episodeUtils`, `sanitizeHtml`, `exportValidation`, `watchlistReducer`), and `WatchlistContext` | Nov 30, 2026 |
| Phase 4 | `useShowSearch` hook, `ShowCard`, `PosterImage`, `ProgressBar`, loading/error/empty states, and `HomePage` | Dec 1, 2026 |
| Phase 5 | `useShowDetails` hook, `SafeHtml`, `ShowLayoutPage`, `ShowOverviewTab`, `ShowEpisodesTab`, `SeasonAccordion`, and `EpisodeRow` | Dec 2–3, 2026 |
| Phase 6 | `WatchlistPage` 4-tab view, `WatchlistControls`, and `ImportExportDialog` with validated JSON backup/restore | Dec 4, 2026 |
| Phase 7 | 8 automated Vitest unit tests, keyboard/contrast/375px accessibility audit, and logging deviations in `docs/plan.md` | Dec 5, 2026 |
| Phase 8 | Final `README.md`, desktop & mobile screenshots in `docs/screenshots/`, completion evidence, `npm test`, and `npm run build` verification | Dec 6, 2026 |

---

## 11. Changes during development
- **Phase 1 — Repository Root Flattening:** Moved the initial Vite project scaffold out of the nested `BetterWatchTV/` subfolder into the repository root so `package.json`, `vite.config.js`, `docs/`, and `src/` sit directly at the project root.
- **Phases 2–3 — Context Hook Module Split:** Placed context objects and custom consumer hooks (`useThemeMode`, `useWatchlist`) in separate `.js` modules (`src/context/cinemaThemeContext.js`, `src/context/watchlistStateContext.js`) alongside `ThemeContext.jsx` and `WatchlistContext.jsx` so Vite Fast Refresh and `oxlint` (`react/only-export-components`) run with zero warnings.
- **Phase 4 — MUI v9 Grid & Bundle Chunking:** Used MUI v9's `Grid` `size={{ xs, sm, md, lg }}` API across card/control grids and added Rolldown `codeSplitting` groups (`vendor-mui`, `vendor-react`) in `vite.config.js` to keep production chunks well below Vite's 500 kB warning limit.
- **Phase 6 — Watchlist Card Footer & Tab-Safe Genre Filter:** Added an optional `footer` prop to `ShowCard.jsx` to mount `WatchlistStatusSelect` below `CardActionArea` without nested interactive controls, and added a derived `effectiveGenreFilter` fallback in `WatchlistPage.jsx` when switching tabs.
- **Phase 7 — Accessibility & Heading Hierarchy Refinements:** Updated `SeasonAccordion.jsx` (`slots={{ heading: 'div' }}`) so the "Mark Season Watched / Unwatched" button sits beside `AccordionSummary` instead of inside `role="button"` or `<h3>`; added `headingComponent` support to `EmptyState.jsx`, an `<h1>` heading to `ShowLayoutPage.jsx` error/404 screens, scrollable tabs for `375px` mobile on `ShowLayoutPage.jsx`, a `.sr-only` `<h2>` inside `WatchlistPage.jsx` tab panels, and expanded `:focus-visible` outlines in `cinemaTheme.js` and `index.css`.
- **Phase 8 — MUI v9 `Stack` Flex Prop Alignment:** During visual screenshot inspection, moved flex layout props (`alignItems`, `justifyContent`, `flexWrap`, `gap`) into `sx` and enabled `useFlexGap` across `<Stack>` layouts (`HomePage.jsx`, `ShowLayoutPage.jsx`, `ShowEpisodesTab.jsx`, `WatchlistPage.jsx`, `ShowCard.jsx`, `EpisodeRow.jsx`, `ImportExportDialog.jsx`) to match MUI v9's `StackOwnProps` API and eliminate stretched header buttons and collapsed heading gaps.
- **Post-Phase 8 — Search Skeleton & API Limit Alignment (10 Items):** Updated `HomePage.jsx`'s search `LoadingState` count from `8` to `10` to match the 10-show `featuredShows.json` catalog and TVmaze's server-side **10-result** cap on `/search/shows?q={query}` (documented in `README.md` under Data Source & Known Limitations).

---

## 12. Completion evidence

### Desktop & Mobile Screenshots
Desktop and mobile (`375px`) screenshots captured from the live application in Firefox (`docs/screenshots/`):

| View | Desktop (`>=1200px`) | Mobile (`375px`) |
|---|---|---|
| Home & Marquee Search (`/`) | ![Home Desktop](./screenshots/home-desktop.png) | ![Home Mobile](./screenshots/home-mobile.png) |
| Show Episodes & Progress (`/shows/30770/episodes`) | ![Show Episodes Desktop](./screenshots/show-episodes-desktop.png) | ![Show Episodes Mobile](./screenshots/show-episodes-mobile.png) |
| Private Watchlist (`/watchlist`) | ![Watchlist Desktop](./screenshots/watchlist-desktop.png) | ![Watchlist Mobile](./screenshots/watchlist-mobile.png) |

### Plan vs. Final Implementation Comparison

| Planned Area | Initial Plan (`Sections 1–10`) | Final Build Outcome |
|---|---|---|
| **Visual Theme & Layout** | Darkroom Noir (default) + Matinee Print MUI theme, Google Fonts (`Playfair Display`, `Inter`, `IBM Plex Mono`), `FilmStripDivider`, `Navbar` marquee wordmark, `ErrorBoundary` | Implemented in `cinemaTheme.js`, `ThemeContext.jsx`, `Navbar.jsx`, `FilmStripDivider.jsx`, `AppLayout.jsx`, and `ErrorBoundary.jsx`, with theme persisted in `betterwatchtv_theme`. |
| **Discovery & Search (`/`)** | Curated `featuredShows.json` + live TVmaze search with `AbortController`, skeletons, empty/error states | Implemented 10 verified TVmaze classics in `featuredShows.json`, 10-slot `LoadingState`, debounced `useShowSearch.js` (returning all live TVmaze matches up to TVmaze's 10-result API cap) with `AbortController` + request ID guards, `ShowCard`, `PosterImage` 35mm empty-frame fallback, `ErrorState`, and `EmptyState`. |
| **Show Details & Nested Routes (`/shows/:id`)** | Parent `ShowLayoutPage` with header, schedule, selector, progress bar, MUI Tabs, `<Outlet />` to Overview (`DOMPurify`) and Episodes (Season Accordions) | Implemented `useShowDetails.js`, `ShowLayoutPage.jsx`, `ShowOverviewTab.jsx` (`SafeHtml` + `DOMPurify`), `ShowEpisodesTab.jsx`, `SeasonAccordion.jsx`, and `EpisodeRow.jsx` sharing state cleanly via `<Outlet context={...} />`. |
| **Episode Filtering & Auto-Status Rules** | Pure `episodeUtils.js` and immutable `watchlistReducer.js` excluding specials/unaired episodes and auto-transitioning statuses | Implemented and verified all rules (`Not Tracked`/`Planning` → `Watching`, 100% aired → `Completed`, uncheck in `Completed` → `Watching`, `Dropped` preserving `watchedEpisodeIds`). |
| **Watchlist & Backup (`/watchlist`)** | 4 tabs with live counts, filter/sort controls, `betterwatchtv-backup-YYYY-MM-DD.json` export, and schema-validated import | Implemented `WatchlistPage.jsx`, `WatchlistControls.jsx` (title, status, genre, 4 sort modes), quick card status selector footer, and `ImportExportDialog.jsx` backed by `exportValidation.js`. |
| **Testing & Accessibility** | 8 Vitest unit tests + skip link, landmarks, `h1→h2→h3` hierarchy, `:focus-visible`, ARIA labels, WCAG AA contrast | All 8 Vitest tests pass (`npm test`); refactored `SeasonAccordion` (`slots={{ heading: 'div' }}`), heading levels, `:focus-visible` outlines, and `375px` scrollable tabs/navbar. |

### Verification Status
- `npm test` (`vitest run`): **3 test files, 8 tests passed (8/8)**
- `npm run build` (`vite build`): **Succeeded with 0 errors and 0 warnings**
- `npm run lint` (`oxlint`): **0 warnings, 0 errors**
