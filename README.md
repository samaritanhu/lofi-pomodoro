# Muséum — a little listening room

A personal record shelf and a quiet Pomodoro timer. Cream paper, ink typography, a little burgundy, and original typographic record sleeves.

## In the room

- **A personal collection:** twelve selected records and tracks, based on the user’s YouTube Music “Listen again”, library, and liked songs reviewed December 9, 2026. These include David Tao’s *太平盛世* and *黑色柳丁*, *冀西南林路行*, *AAA LIVE*, *四人游*, Tinashe’s *BB/ANG3L*, SZA’s *SOS Deluxe: LANA*, Lee, Billie’s rain mix, and more. Add YouTube videos or playlists with your own title, artist, and sleeve color. Remove added records with a 10-second undo.
- **A turntable:** lazy-loaded, visible YouTube player, music volume, source links, real playback-state feedback, and the speeds supported by the current video. Slow playback and an ambient layer are listening effects, not AI-generated arrangements or audio exports.
- **A little atmosphere:** independent synthesized rain, wind, forest, and warm hum textures. No ambient sound starts automatically; the Billie mix already includes rain.
- **A moment to focus:** 25 / 5 / 15 minute sessions, pause, reset, skip, spacebar shortcut, intention input, and a gentle completion chime. Four completed focus sessions lead to a long break; skipped sessions do not count. Breaks start manually.
- **Reliable time:** countdown uses a saved wall-clock deadline, survives refresh, and catches up after tab suspension. No promise that a browser can sound an alarm while the device is asleep.
- **Local state:** collection, current record, music volume, intention, and timer persist in this browser when storage is available. No sign-in or backend. Local daily counts use the viewer's time zone. The old intention field is imported, but the old project files and storage keys are not overwritten.
- **Accessible basics:** semantic buttons, labeled inputs, keyboard focus styles, native dialogs, readable timer status, reduced-motion support, and responsive CSS.

The sleeves are original CSS designs, not official album covers. Both Tao entries now link to full album playlists. Public playback URLs are normalized; no personal “Liked Music” playlist identifier, account identifier, or credentials are included. This is a curated snapshot, not a live sync with YouTube Music.

## One-screen layout

Desktop keeps the timer and record player side by side, atmosphere controls in one strip, and a single row of records below. The shelf pages through 4 records (3 on medium widths) rather than growing vertically. Loading a video replaces the sleeve in the same media area, so playback does not add page height.

At widths of 800px and below, Focus / Listen / Records tabs reuse the available screen; records are paged two at a time. Very short windows retain a minimum readable height (600px desktop, 620px mobile), so scrolling remains possible there rather than cutting off controls. Dialogs can scroll when required for accessibility. Existing personal additions are merged with updated recommendations and retained.

## Run

No dependencies or package install are needed. Node.js 18+:

```sh
npm start
```

Open **http://127.0.0.1:8765**. Alternatively, `python3 -m http.server 8765 --bind 127.0.0.1` works from the project root.

YouTube embeds require HTTP(S), a network connection, and videos that allow embedding in your region/browser. Some browsers require pressing play inside the visible player. Unavailable embeds retain a direct source link and explain when YouTube rejects embedded playback. Only speeds reported by YouTube are shown, and the UI follows the actual speed-change event. Switching records recreates the player so an unavailable playlist cannot accidentally resume the previous song.

## Single-file preview

```sh
npm run build:preview
```

Open `preview.html` to see the complete UI, timer, shelf, and generated atmospheres without an installation. When opened directly as a local file, use the YouTube source links for music. Serve it over HTTP to test embedded playback. The generated preview is reproducible from the source files.

## Verification

```sh
npm test
```

The tests cover recommendation migration and deduplication, bounded shelf pagination, deadline/refresh behavior, pause/resume, exact completion, four-session cycles, skip accounting, daily totals, corrupted storage, video and playlist URLs, and rejection of unsafe/lookalike links.

Verified December 9, 2026 in Chrome over localhost:

- 15 logic tests, HTML target checks, and JavaScript syntax/whitespace checks pass.
- Desktop 1205 × 757 and mobile 375 × 812 fit without horizontal or vertical page scrolling, including the visible player. Mobile Focus / Listen / Records views work.
- The official YouTube IFrame API example video plays with advancing elapsed time; pause and 0.75× speed work. The temporary test record was removed afterward.
- Timer start, pause, reset and refresh continuation work. Adding a record, removing it, undoing removal, and rapid rain toggling were exercised.
- Important limitation: the tested David Tao album, Billie rain mix, 四人游, and Satellite sources returned YouTube error 150 (embedded playback not allowed). The original Lofi Girl stream also reported unavailable. Their source links remain available; this is not a claim that every recommendation plays inline. Availability can change by source, region, and browser.

Suggested manual check: desktop and 375px mobile layouts; start/pause/reset/skip and refresh; enter an intention; add and remove/undo a video and a playlist; change records while paused and playing; change speed; toggle an ambient texture off and on quickly; use keyboard-only navigation; check reduced-motion settings.

## Files

- `index.html`, `style.css`: layout and visual design
- `core.js`: timer state, validated YouTube links, shelf pagination, and collection migration
- `records.js`: the curated public music links
- `sound.js`: Web Audio textures, adapted from the previous local version
- `script.js`: page, collection, and player interactions
- `tests/core.test.cjs`: logic tests using Node's built-in runner

## Deployment

This remains a plain static site. The source can be hosted with GitHub Pages from the repository root; no build is required.
