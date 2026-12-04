# Meridian

A minimalist world clock and time zone converter. Drag the dial to move time in every city at once.

## Features
- **Scroll wheel:** a disc-style dial with momentum and 5-minute snapping. Also responds to the mouse wheel and arrow keys (Shift or Page Up/Down for an hour).
- **City list:** big thin numerals, offsets from a reference city, +day/−day badges, dimming at night. About 190 bundled cities and 21 zone shortcuts (CET, IST, UTC…), searchable offline.
- **Future and past dates:** tap the date beside any time to pick a day. It keeps that city's time of day, and every other city follows.
- **World map:** live day/night boundary and city pins. Drag sideways to move time.
- **Overlap bars:** 24-hour working-hours bars per city, shared working-hours highlight, drag to scrub. Under the map on wide screens, inside the Meeting sheet on phones.
- **Meetings:** `.ics` download, Google Calendar link, share and copy.
- **Your own working day:** set start and end times in Settings (default 9am–6pm); they drive the overlap bars and the night dimming.
- **Language-aware dates:** weekday, month and am/pm words follow the device language (the rest of the interface is English for now).
- **Light/dark/auto theme, six colour schemes (Classic, Ocean, Forest, Rose, Violet, Mono), 12/24-hour time, installable and offline (PWA).**

## Develop
```sh
npm install
npm run dev          # http://localhost:5173
npm run check        # typecheck + lint + unit tests
npm run build        # production build in dist/ (with service worker)
npm run preview      # serve dist/
npm run build:single # one self-contained HTML file for a hosted preview (dist-single/artifact.html)
```

## Layout
- `src/lib/` pure logic with no UI: `time.ts` (zones via `Intl`), `solar.ts` (sun position, terminator), `ics.ts` (calendar export). Covered by tests in `src/lib/__tests__/`. Keep it that way: this is what the iOS and Android ports will reuse.
- `src/data/cities.ts` bundled city list, search and device-city detection.
- `src/components/` UI. `Wheel.tsx` is a canvas component with its own animation loop; the rest is plain React.
- `src/state.ts` persisted settings (localStorage).

## Notes
- Time zone and daylight-saving data come from the runtime's `Intl`, so they stay current without shipping a database.
- The two-pane layout applies at 760px wide and landscape or square; otherwise a single column.

## Deploy (installable PWA)
Any static host works; it must be served over HTTPS for Android to offer "Install app".
- **Netlify:** `npm run build`, then drag the `dist/` folder onto https://app.netlify.com/drop.
- **Vercel / Cloudflare Pages:** build command `npm run build`, output directory `dist`.
- **GitHub Pages:** push to a public repo and set Settings → Pages → Source to "GitHub Actions"; `.github/workflows/pages.yml` builds with the right sub-path (`BASE_PATH=/<repo>/`).
