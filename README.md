# God's Eye View — Browser Edition

An independent, mobile-friendly browser implementation inspired by the public-data globe concept of God's Eye View. This repository is a clean implementation; it does not copy the upstream application's source or bundled datasets.

## Current scope

- CesiumJS 3D globe with OpenStreetMap imagery.
- Live USGS earthquake feed (past 24 hours) with selectable event details.
- Live ISS position from the Where the ISS at? public API.
- Search places through OpenStreetMap Nominatim.
- Responsive dark operations-console interface, layer toggles, refresh status and object details.
- Static deployment to GitHub Pages; no private server or API key required for this first version.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

## Deploy

The GitHub Actions workflow builds the app and publishes the `dist` directory to GitHub Pages on pushes to `main`. Enable **Settings → Pages → Build and deployment → GitHub Actions** once in the repository settings.

## Data sources and limitations

- Earthquakes: USGS Earthquake Hazards Program GeoJSON feed.
- ISS position: Where the ISS at? API.
- Place search: OpenStreetMap Nominatim.

These are public services with their own availability, usage policies and rate limits. Data can be delayed or temporarily unavailable. The application does not claim to provide classified, exhaustive or guaranteed real-time intelligence. No flight or ship feed is included in this initial version; those require reliable provider access and, in some cases, credentials or usage agreements.

OpenStreetMap data © OpenStreetMap contributors. USGS and Where the ISS at? retain their respective data/API terms.

## Project relationship and attribution

This is an independent browser implementation inspired by the public-data globe concept of [God's Eye View by Bilawal Sidhu](https://github.com/bilawalsidhu/gods-eye-view). It is not the upstream project, is not endorsed by its author, and does not include the upstream source code or bundled datasets. The upstream project identifies God's Eye View as a trademark; this repository uses the name descriptively to identify the project context.

Application code in this repository is licensed under the MIT License. Third-party services, map tiles and data remain subject to their own terms.
