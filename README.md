# God's Eye View — Browser Edition

**See what is happening on Earth.**

An independent, mobile-first browser application that combines public information sources on an interactive 3D globe. This repository is a separate implementation; the upstream project remains untouched.

## Current application

- **Interactive globe:** MapLibre GL JS with OpenFreeMap basemap.
- **Weather:** point-based current conditions via Open-Meteo.
- **Satellite and atmosphere:** global infrared cloud imagery, water vapour and a global multi-satellite visible composite via SSEC RealEarth; regional MTG True Colour daytime imagery from EUMETSAT; experimental SatWeave RGB where all three visible channels overlap, with transparent grayscale fallback elsewhere.
- **Precipitation:** global satellite-derived one-hour estimate and a separate regional radar layer. These products are not interchangeable.
- **Weather warnings:** official DWD warnings (Germany).
- **Natural events:** USGS earthquakes and NASA EONET wildfire/volcano event feeds.
- **Air traffic:** aircraft positions and details from ADSB.lol; the published snapshot is refreshed by GitHub Actions.
- **Maritime traffic:** vessel positions and details via Open Waters AIS; ship photos are shown only when matched conservatively through Wikimedia Commons' direct IMO category or an exact vessel-name match.
- **Space:** current ISS position.
- **Navigation:** place search via OpenStreetMap Nominatim, selectable event/object details, map-language and interface-language controls (German, English, Spanish).
- **Responsive interface:** desktop and mobile layouts, contextual layer information and legends.

### MTG / EUMETSAT status

The regional EUMETSAT MTG True Colour layer is an optional daytime overlay, not a full-Earth image. MTG is geostationary at 0° longitude; its product footprint is approximately 79° W–79° E and 77° S–77° N. It cannot observe the opposite side of Earth. The app requests the daytime True Colour RGB via WMS in EPSG:3857 with transparency, so the global RealEarth image remains visible at night, outside the MTG footprint and wherever the regional product has no data. The previous GeoColour RGB is deliberately not used here because it includes a static NASA Black Marble background at night, which obscures the live global layer. For worldwide coverage, the app combines the RealEarth global infrared composite (`globalir`) with the global visible composite that becomes transparent at night (`globalvis-tsp`). The RealEarth global visible product is not a continuous natural-colour RGB image. SatWeave supplies 640 nm red globally, but its 509 nm green and 470 nm blue channels overlap only in part of the world; the prototype therefore renders real RGB only where all three channels exist and uses grayscale elsewhere. Both global products are hourly composites; seams and acquisition-time differences can occur.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
```

## Deployment

The independent browser app is published through GitHub Pages from the `main` branch using GitHub Actions:

https://funkeadagency-droid.github.io/gods-eye-view-browser/

The scheduled workflow also refreshes the regional aircraft snapshot. GitHub Pages is used for the development/prototype stage; it is not the planned hosting foundation for a paid commercial SaaS product.

## Data sources and limitations

- Basemap: OpenFreeMap / OpenStreetMap contributors.
- Weather at a selected point: Open-Meteo.
- Clouds, water vapour, natural-colour imagery and global precipitation: SSEC RealEarth, University of Wisconsin–Madison.
- Regional radar: RainViewer.
- German weather warnings: Deutscher Wetterdienst (DWD).
- Earthquakes: USGS Earthquake Hazards Program.
- Wildfires and volcanoes: NASA EONET.
- Aircraft: ADSB.lol.
- Ships: Open Waters AIS.
- ISS position: Where the ISS at? API.
- Place search: OpenStreetMap Nominatim.

Coverage, refresh frequency, delays, service availability and usage rights differ by provider. AIS and ADS-B coverage is incomplete and must not be used for navigation or safety-critical decisions. Global satellite precipitation is an estimate, not local weather radar. Public endpoints may impose rate limits and do not provide an availability guarantee.

**Commercial-use status:** The current public-data prototype is not automatically cleared for paid commercial use. Before monetization, review the provider terms, quotas, attribution, caching and redistribution rights in [docs/DATA_PROVIDERS_AND_COSTS.md](docs/DATA_PROVIDERS_AND_COSTS.md). In particular, Open-Meteo, RainViewer, ADSB.lol, Open Waters AIS and Nominatim require the documented usage restrictions to be respected. API credentials, where required, must be held server-side and must never be embedded in frontend code.

## Project relationship, attribution and license

This is an independent browser implementation inspired by the public-data globe concept of [God's Eye View by Bilawal Sidhu](https://github.com/bilawalsidhu/gods-eye-view). It is not the upstream project, is not endorsed by its author, and does not include upstream source code or bundled datasets.

Application code in this repository is licensed under the MIT License. Third-party services, map tiles and data remain subject to their own terms and attribution requirements.
