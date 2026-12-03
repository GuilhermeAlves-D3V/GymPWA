# Gym · MyHome (`GA`)

Offline-first workout tracker Progressive Web App built with Vanilla ES6+, HTML5, and CSS3 — redesigned under the **GA** futuristic minimalist design system (`#FFFFFF` / `#09090B` / `#1951FC`).

## Features

- **GA Intro Splash:** Self-contained octagonal `GA` emblem animation on initial launch (`MYHOME · GYM`).
- **Workout Plans (`data/treinos.json`):** Ready-to-use training splits with target sets and per-exercise progress bars.
- **Set & Load Tracking:** Log weights set-by-set, view previous session loads inline, and inspect the last 3 completed sessions per plan.
- **Exercise GIF Demos:** Quick modal previews for proper exercise execution.
- **Theme & Alerts:** Switch between Dark Mode (`#09090B`) and Light Mode (`#FFFFFF`), toggle sound/vibration preferences, and request web notifications.
- **Offline-First PWA:** Installable on Android and iOS via `site.webmanifest` and Service Worker caching (`sw.js`).

## Stack & Structure

- `index.html` — App shell with `GA` emblem header and PWA registration
- `css/style.css` — `GA` design tokens (`Space Grotesk`, `Inter`, `JetBrains Mono`) and responsive layout
- `js/app.js` — Client router and initialization
- `js/components/GAIntroSplash.js` — Reusable `GA` intro animation
- `js/services/DataStore.js` & `js/services/ProgressStore.js` — Training data loader and local persistence
- `js/views/` — `HomeView`, `WorkoutView`, and `SettingsView`

## Running Locally

Serve the repository over HTTP (ES modules and Service Workers require an HTTP server):

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` (or add to Home Screen on mobile).

---

Built by **Guilherme Alves** ([GuilhermeAlves-D3V](https://github.com/GuilhermeAlves-D3V)).
