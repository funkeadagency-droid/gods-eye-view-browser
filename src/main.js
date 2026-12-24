import {mountAtlas} from './atlas.js';
import {mountOrbits} from './orbits.js';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import './style.css';
const app = document.querySelector('#app');
app.innerHTML = `
  <header class="topbar">
    <div class="brand"><span class="brand-mark">◎</span><div><strong>GOD'S EYE VIEW</strong><small>PUBLIC SIGNALS · BROWSER EDITION</small></div></div>
    <form id="search-form" class="search"><span>⌕</span><input id="search-input" data-i18n-placeholder="searchPlaceholder" placeholder="Ort, Stadt oder Koordinaten suchen" autocomplete="off"><button data-i18n="search">SUCHEN</button></form>
    <div class="language-control"><label for="ui-language">OBERFLÄCHE</label><select id="ui-language" aria-label="Sprache der Benutzeroberfläche"><option value="de">Deutsch</option><option value="en">English</option><option value="es">Español</option></select></div><div class="language-control map-language-control"><label for="map-language">KARTENSPRACHE</label><select id="map-language" aria-label="Sprache der Kartenbeschriftungen"><option value="de">Deutsch</option><option value="en">English</option><option value="es">Español</option></select></div>
    <div class="live"><i></i><span>PUBLIC DATA</span></div>
  </header>
  <main class="workspace">
    <button id="panel-toggle" class="panel-toggle" type="button" aria-expanded="false" aria-label="Seitenleiste öffnen">☰</button>
    <aside class="panel" id="side-panel">
      <div class="panel-heading"><span data-i18n="overview">GLOBALE ÜBERSICHT</span><button id="copy-view" type="button" style="border:1px solid #285168;border-radius:6px;color:#70dcff;background:#0d202f;padding:9px;font-size:12px"></button></div>
      <input id="view-link" readonly hidden aria-label="URL" style="width:100%;padding:8px;color:white;background:#091723">
      <div class="section-title"><span data-i18n="layers">DATENEBENEN</span> <span class="layer-count" id="view-count"></span></div>
      <div class="layer-group-title" data-i18n="weatherGroup">WETTER</div>
      <label class="layer"><span class="layer-icon weather">☼</span><span><b data-i18n="weatherAtPoint">Wetter am Kartenpunkt</b><small id="weather-status" data-i18n="weatherClickHint">Aktuelle Werte per Kartenklick</small></span><input id="toggle-weather" type="checkbox"></label>
      <section id="weather-insight" class="layer-insight" hidden><div class="insight-head"><strong id="weather-place">—</strong><span id="weather-updated" class="source-status">—</span></div><div id="weather-readout" class="weather-readout"><div class="event-empty" data-i18n="weatherClickHint">Kartenpunkt auswählen, um Wetterdaten abzurufen.</div></div><small class="weather-source">Open-Meteo · <a href="https://open-meteo.com/" target="_blank" rel="noopener">Quelle</a></small></section>
      <label class="layer"><span class="layer-icon clouds">☁</span><span><b data-i18n="cloudCover">Wolken</b><small id="cloud-status" data-i18n="cloudSource">RealEarth · globale Infrarot-Satellitenbilder</small></span><input id="toggle-clouds" type="checkbox"></label>
      <label class="layer"><span class="layer-icon water-vapor">≋</span><span><b data-i18n="waterVapor">Wasserdampf</b><small id="water-vapor-status" data-i18n="waterVaporStatus">RealEarth · globale Wasserdampfkarte</small></span><input id="toggle-water-vapor" type="checkbox"></label>
      <div class="layer-group-title" data-i18n="precipitationGroup">NIEDERSCHLAG</div>
      <label class="layer precipitation-source"><span class="layer-icon global-rain">▧</span><span><b data-i18n="satelliteGlobal">Satellit · global</b><small id="global-rain-status" data-i18n="globalRainStatus">RealEarth · globale 1-Stunden-Schätzung</small></span><input id="toggle-global-rain" type="checkbox"></label>
      <label class="layer precipitation-source"><span class="layer-icon radar">▦</span><span><b data-i18n="radarRegional">Radar · regional</b><small id="radar-status">RainViewer · letzte 2 Stunden</small></span><input id="toggle-radar" type="checkbox"></label>
      <label class="layer"><span class="layer-icon warning">⚠</span><span><b data-i18n="weatherWarnings">Amtliche Wetterwarnungen</b><small id="warning-status" data-i18n="warningGermanyOnly">DWD · Deutschland</small></span><input id="toggle-weather-warnings" type="checkbox"></label>
      <section id="warning-insight" class="layer-insight" hidden><div class="insight-head"><strong id="warning-summary-count">—</strong><span data-i18n="activeWarnings">Aktive Warnungen</span></div><small id="warning-source-status" class="source-status">DWD · lade Warnmeldungen …</small><div id="warning-event-list" class="event-list"><div class="event-empty" data-i18n="warningLoading">Warnmeldungen werden geladen …</div></div><small class="weather-source">Amtliche Daten: <a href="https://www.dwd.de/" target="_blank" rel="noopener">Deutscher Wetterdienst</a></small></section>
      <div class="layer-group-title" data-i18n="satelliteImageryGroup">SATELLITENBILDER</div>
      <label class="layer"><span class="layer-icon satellite-view">◉</span><span><b data-i18n="naturalSatellite">Satellitenbild · global</b><small id="natural-satellite-status" data-i18n="naturalSatelliteStatus">RealEarth · globales Satellitenbild · stündlich</small></span><input id="toggle-natural-satellite" type="checkbox"></label>
      <label class="layer"><span class="layer-icon satellite-view">◉</span><span><b>SatWeave · Testbild</b><small id="satweave-status">Google · sichtbares Satellitenbild · stündlich</small></span><input id="toggle-satweave" type="checkbox"></label>
      <label class="layer"><span class="layer-icon satellite-view">◉</span><span><b data-i18n="eumetsatGeoColour">Satellit · Europa (MTG)</b><small id="mtg-geocolour-status" data-i18n="eumetsatGeoColourStatus">EUMETSAT · MTG GeoColour · ca. 10 Min.</small></span><input id="toggle-mtg-geocolour" type="checkbox"></label>
      <div class="layer-group-title" data-i18n="naturalEvents">NATUREREIGNISSE</div>
      <label class="layer"><span class="layer-icon quake">✳</span><span><b data-i18n="earthquakes">Erdbeben</b><small id="quake-period-label">USGS · letzte 24 Stunden</small></span><input id="toggle-quakes" type="checkbox"></label>
      <section id="quake-insight" class="layer-insight" hidden><div class="insight-head"><strong id="quake-summary-count">—</strong><span id="quake-summary-period">24 Stunden</span></div><div class="filter-panel"><label><span data-i18n="timeRange">ZEITRAUM</span><select id="quake-period" aria-label="Erdbeben-Zeitraum"><option value="all_day">24 Stunden</option><option value="all_week">7 Tage</option><option value="all_month">30 Tage</option></select></label><label><span data-i18n="minMagnitude">MINDEST-MAGNITUDE</span><select id="quake-min-mag" aria-label="Mindest-Magnitude"><option value="0">Alle</option><option value="2">M 2+</option><option value="3">M 3+</option><option value="4">M 4+</option><option value="5">M 5+</option></select></label></div><small id="quake-source-status" class="source-status">Warte auf Daten</small><div id="quake-event-list" class="event-list"></div></section>
      <label class="layer"><span class="layer-icon fire">♨</span><span><b data-i18n="wildfires">Waldbrände</b><small id="wildfire-status">NASA EONET · Zeitfilter verfügbar</small></span><input id="toggle-fires" type="checkbox"></label>
      <section id="wildfire-insight" class="layer-insight" hidden><div class="insight-head"><strong id="wildfire-summary-count">—</strong><span data-i18n="eventsInPeriod">Ereignisse im Zeitraum</span></div><label class="single-filter"><span data-i18n="timeRange">ZEITRAUM</span><select id="wildfire-period"><option value="1">24 Stunden</option><option value="7" selected>7 Tage</option><option value="30">30 Tage</option></select></label><small id="wildfire-source-status" class="source-status">NASA EONET · Warte auf Daten</small><div id="wildfire-event-list" class="event-list"></div></section>
      <label class="layer"><span class="layer-icon volcano">▲</span><span><b data-i18n="volcanoes">Vulkane</b><small id="volcano-status">NASA EONET · Zeitfilter verfügbar</small></span><input id="toggle-volcanoes" type="checkbox"></label>
      <section id="volcano-insight" class="layer-insight" hidden><div class="insight-head"><strong id="volcano-summary-count">—</strong><span data-i18n="eventsInPeriod">Ereignisse im Zeitraum</span></div><label class="single-filter"><span data-i18n="timeRange">ZEITRAUM</span><select id="volcano-period"><option value="1">24 Stunden</option><option value="7" selected>7 Tage</option><option value="30">30 Tage</option></select></label><small id="volcano-source-status" class="source-status">NASA EONET · Warte auf Daten</small><div id="volcano-event-list" class="event-list"></div></section>
      <div class="layer-group-title" data-i18n="airTraffic">LUFTVERKEHR</div>
      <label class="layer"><span class="layer-icon aircraft">✈</span><span><b data-i18n="aircraft">Flugzeuge</b><small id="aircraft-status">ADSB.lol · Live-Positionen</small></span><input id="toggle-aircraft" type="checkbox"></label>
      <section id="aircraft-insight" class="layer-insight" hidden><div class="insight-head"><strong id="aircraft-summary-count">—</strong><span data-i18n="aircraftInView">Flugzeuge im Kartenausschnitt</span></div><label class="single-filter"><span data-i18n="airborneOnly">NUR IN DER LUFT</span><input id="aircraft-airborne-only" type="checkbox" checked></label><small id="aircraft-source-status" class="source-status">ADSB.lol · Warte auf Daten</small><div id="aircraft-event-list" class="event-list"></div><small class="aircraft-note" data-i18n="aircraftRefreshNote">Europa: regionaler Live-Feed · weltweit: zusätzlich militärisch registrierte Flugzeuge · ADSB.lol</small></section>
      <div class="layer-group-title" data-i18n="maritime">SEEVERKEHR</div>
      <label class="layer"><span class="layer-icon ship">◆</span><span><b data-i18n="ships">Schiffe</b><small id="ships-status">Open Waters AIS · Live-Positionen</small></span><input id="toggle-ships" type="checkbox"></label>
      <section id="ships-insight" class="layer-insight" hidden><div class="insight-head"><strong id="ships-summary-count">—</strong><span data-i18n="shipsInView">Schiffe im Kartenausschnitt</span></div><small id="ships-source-status" class="source-status">Open Waters AIS · Warte auf Daten</small><small class="aircraft-note" data-i18n="shipsCoverageNote">AIS-Empfang ist regional unterschiedlich und nicht vollständig. Nicht für Navigation geeignet.</small></section>
      <div class="layer-group-title" data-i18n="space">WELTRAUM</div>
      <label class="layer"><span class="layer-icon orbit">⌁</span><span><b data-i18n="spaceStation">Internationale Raumstation</b><small data-i18n="currentPosition">ISS · aktuelle Position</small></span><input id="toggle-iss" type="checkbox" checked></label>
      <section id="iss-insight" class="layer-insight" hidden><div class="insight-head"><strong data-i18n="livePosition">LIVE-POSITION</strong><span id="iss-source-status" class="source-status">Warte auf Daten</span></div><div class="iss-readout"><div><small data-i18n="latitude">BREITENGRAD</small><b id="iss-latitude">—</b></div><div><small data-i18n="longitude">LÄNGENGRAD</small><b id="iss-longitude">—</b></div><div><small data-i18n="altitude">HÖHE</small><b id="iss-altitude">—</b></div><div><small data-i18n="velocity">GESCHWINDIGKEIT</small><b id="iss-velocity">—</b></div></div></section>
      <label class="layer"><span class="layer-icon orbit">◎</span><span><b id="orbit-title"></b><small id="orbit-note"></small></span><input id="orbit-toggle" type="checkbox"></label>
      <section id="orbit-box" class="layer-insight" hidden>
        <div class="insight-head"><strong id="orbit-count"></strong><select id="orbit-group" aria-labelledby="orbit-title"><option value=""></option><option value="stations"></option><option value="weather"></option><option value="science"></option></select></div>
        <input type="search" id="orbit-search" style="width:100%;margin:8px 0;background:#08121f;border:1px solid #34516a;color:white;padding:9px;border-radius:6px;font-size:16px">
        <div id="orbit-list" style="max-height:160px;overflow:auto"></div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px;color:#99deff;font-size:12px"><output id="orbit-clock"></output><button type="button" id="orbit-now" style="color:#76e2fc;background:#10293d;padding:8px;border:0;border-radius:6px"></button></div>
        <input type="range" id="orbit-time" min="-90" max="90" value="0" step="5" aria-labelledby="orbit-clock" style="width:100%;height:34px;accent-color:#69d7f0">
        <small id="orbit-key" style="color:#9bbbd0"></small>
      </section>
      
      
      <div class="section-title" data-i18n="selectedObject">AUSGEWÄHLTES OBJEKT</div>
      <div id="details" class="details empty"><span data-i18n="selectMarker">Wähle einen Marker auf dem Globus aus, um verfügbare Informationen anzuzeigen.</span></div>
      <div class="panel-footer"><span class="pulse"></span> <span data-i18n="sourcesLive">DATENQUELLEN DIREKT ABGEFRAGT</span></div>
    </aside>
    <section id="detail-sheet" class="detail-sheet" aria-live="polite"><div class="sheet-handle"></div><div class="sheet-heading"><span data-i18n="eventDetails">EREIGNISDETAILS</span><button id="close-detail" type="button" aria-label="Details schließen">×</button></div><div id="mobile-details" class="details empty"><span data-i18n="selectEvent">Wähle ein Ereignis aus.</span></div></section>
    <section class="map-wrap"><div id="globe"></div><div id="aircraft-legend" class="data-legend aircraft-legend" hidden><strong data-i18n="aircraft">FLUGZEUGE</strong><span><i class="legend-dot aircraft-passenger"></i> <span data-i18n="airPassenger">Passagierflugzeuge</span></span><span><i class="legend-dot aircraft-cargo"></i> <span data-i18n="airCargo">Frachtflugzeuge</span></span><span><i class="legend-dot aircraft-private"></i> <span data-i18n="airPrivate">Privat / Business</span></span><span><i class="legend-dot aircraft-military"></i> <span data-i18n="airMilitary">Militär</span></span><span><i class="legend-dot aircraft-helicopter"></i> <span data-i18n="airHelicopter">Hubschrauber</span></span><span><i class="legend-dot aircraft-other"></i> <span data-i18n="airOther">Sonstige / unbekannt</span></span><small>ADSB.lol · ADS-B · ODbL 1.0</small></div><div id="ships-legend" class="data-legend ships-legend" hidden><strong data-i18n="ships">SCHIFFE</strong><span><i class="legend-dot ship-passenger"></i> <span data-i18n="shipPassenger">Passagier</span></span><span><i class="legend-dot ship-cargo"></i> <span data-i18n="shipCargo">Fracht</span></span><span><i class="legend-dot ship-tanker"></i> <span data-i18n="shipTanker">Tanker</span></span><span><i class="legend-dot ship-fishing"></i> <span data-i18n="shipFishing">Fischerei</span></span><span><i class="legend-dot ship-leisure"></i> <span data-i18n="shipLeisure">Freizeit</span></span><span><i class="legend-dot ship-other"></i> <span data-i18n="shipOther">Sonstige / unbekannt</span></span><small>Open Waters AIS · Quellenangaben in der Karte</small></div><div id="cloud-legend" class="data-legend weather-scale-legend cloud-mask-legend" hidden><strong data-i18n="cloudCover">WOLKENBILD</strong><span data-i18n="cloudScaleCaption">So kannst du das Satellitenbild lesen</span><div class="cloud-key"><i class="cloud-key-dark"></i><span data-i18n="cloudDarkMeaning">Dunkle Flächen: häufig wolkenarme Gebiete oder tiefe Wolken</span></div><div class="cloud-key"><i class="cloud-key-mid"></i><span data-i18n="cloudMidMeaning">Graue Flächen: Wolkenfelder und Übergangsbereiche</span></div><div class="cloud-key"><i class="cloud-key-bright"></i><span data-i18n="cloudBrightMeaning">Helle Flächen: meist ausgedehnte, hohe Wolkenfelder</span></div><p data-i18n="cloudScaleNote">Große, kompakte und helle Wolkengebiete können auf kräftige Wettersysteme hinweisen. Ob es am Boden regnet, zeigt das Regenradar.</p><small data-i18n="cloudCaution">Die Darstellung hilft, Wolkenstrukturen zu erkennen. Sie zeigt nicht zuverlässig, wie viel Prozent des Himmels bedeckt sind.</small><small>University of Wisconsin–Madison · SSEC RealEarth · <a href="https://wms.ssec.wisc.edu/products/" target="_blank" rel="noopener">Datenquelle</a></small></div>
      <div id="water-vapor-legend" class="data-legend weather-scale-legend" hidden><strong data-i18n="waterVaporLegendTitle">WASSERDAMPF</strong><p data-i18n="waterVaporLegendText">Zeigt Feuchtigkeit in mittleren und oberen Luftschichten. Nicht mit Luftfeuchtigkeit am Boden verwechseln.</p><small>RealEarth · Produkt globalwv · <a href="https://wms.ssec.wisc.edu/products/" target="_blank" rel="noopener">Produktinfo</a></small></div>
      <div id="global-rain-legend" class="data-legend weather-scale-legend" hidden><strong data-i18n="globalRainLegendTitle">GLOBALER NIEDERSCHLAG</strong><p data-i18n="globalRainLegendText">Satellitengestützte Schätzung der Niederschlagsmenge über eine Stunde. Kein lokales Radarbild.</p><small data-i18n="globalRainCaution">CMORPH2 · Echtzeitproduktion laut Anbieter im Testbetrieb.</small><small>RealEarth · Produkt c2accum1hr · <a href="https://wms.ssec.wisc.edu/products/" target="_blank" rel="noopener">Produktinfo</a></small></div>
      <div id="natural-satellite-legend" class="data-legend weather-scale-legend" hidden><strong data-i18n="naturalSatelliteLegendTitle">SATELLITENBILD · GLOBAL</strong><p data-i18n="naturalSatelliteLegendText">Globales sichtbares Satellitenbild mit Infrarot-Ergänzung auf der Nachtseite. Das globale sichtbare Produkt ist kein durchgehendes True-Colour-RGB-Bild.</p><small>RealEarth · globalvis-tsp + globalir · <a href="https://wms.ssec.wisc.edu/products/" target="_blank" rel="noopener">Produktinfo</a></small></div>
      <div id="satweave-legend" class="data-legend weather-scale-legend" hidden><strong>SATWEAVE · SICHTBARES LICHT</strong><p>Globales sichtbares Tageslicht-Satellitenbild in neutralen Graustufen. Nachts transparent; Aktualisierung etwa stündlich, Verzögerung ungefähr eine Stunde.</p><small>Google DeepMind / Google Research · CC BY 4.0 · <a href="https://developers.google.com/weathernext/guides/satweave" target="_blank" rel="noopener">Daten &amp; Lizenz</a></small></div>
      <div id="mtg-geocolour-legend" class="data-legend weather-scale-legend" hidden><strong data-i18n="eumetsatGeoColourLegendTitle">EUMETSAT · MTG TRUE COLOUR</strong><p data-i18n="eumetsatGeoColourLegendText">Regionale Echtfarben-Satellitenaufnahme bei Tageslicht.</p><label style="pointer-events:auto;display:grid;grid-template-columns:1fr auto;align-items:center"><span data-i18n="mtgOpacity">MTG-Deckkraft</span><output for="mtg-opacity" id="mtg-value">100%</output><input type="range" id="mtg-opacity" min="0" max="100" step="5" value="100" style="grid-column:1/-1;width:100%;height:36px;margin:0;accent-color:#55d6c2"></label><small id="mtg-load" role="status"></small><small>EUMETSAT MTG FCI · <a href="https://view.eumetsat.int/productviewer/productDetails/mtg_fd:rgb_truecolour?v=default" target="_blank" rel="noopener">Produktinfo</a></small></div>
      
      <div id="radar-legend" class="data-legend weather-scale-legend" hidden><strong data-i18n="rainRadar">REGENRADAR</strong><span data-i18n="radarScaleCaption">Niederschlagsintensität · qualitative Skala</span><div class="scale-gradient rain-scale"></div><div class="scale-labels"><span>Schwach</span><span>Mäßig</span><span>Stark</span><span>Sehr stark</span></div><small>Radar-Farbskala von RainViewer · <a href="https://www.rainviewer.com/" target="_blank" rel="noopener">Quelle</a></small></div><div id="warning-legend" class="data-legend warning-legend" hidden><strong data-i18n="weatherWarnings">WETTERWARNUNGEN</strong><span class="warning-key"><i class="warning-swatch warning-yellow"></i><b data-i18n="warningMinor">Gelb · Wetterwarnung</b></span><span class="warning-key"><i class="warning-swatch warning-orange"></i><b data-i18n="warningModerate">Orange · markantes Wetter</b></span><span class="warning-key"><i class="warning-swatch warning-red"></i><b data-i18n="warningSevere">Rot · Unwetterwarnung</b></span><span class="warning-key"><i class="warning-swatch warning-purple"></i><b data-i18n="warningExtreme">Violett · extremes Unwetter</b></span><small data-i18n="warningLegendNote">Die Farbe zeigt die DWD-Warnstufe. Details stehen in der jeweiligen Warnmeldung.</small><small>Warndaten: <a href="https://www.dwd.de/" target="_blank" rel="noopener">Deutscher Wetterdienst</a></small></div><div id="fire-legend" class="data-legend" hidden><strong>WALDBRÄNDE</strong><span><i class="legend-dot fire-dot"></i> Aktive Ereignisse</span><small>NASA EONET · offene Ereignisse</small></div><div id="volcano-legend" class="data-legend" hidden><strong>VULKANISCHE AKTIVITÄT</strong><span><i class="legend-dot volcano-dot"></i> Aktive Ereignisse</span><small>NASA EONET · offene Ereignisse</small></div><div class="map-tools"><button id="home-btn" title="Zur Weltansicht" data-i18n-title="worldView">⌂</button><button id="compass-btn" class="compass-btn" type="button" title="Nach Norden ausrichten" data-i18n-title="resetNorth"><span class="compass-rotor"><span class="compass-n">N</span><span class="compass-needle" aria-hidden="true">↑</span></span></button><button id="zoom-in" title="Vergrößern">＋</button><button id="zoom-out" title="Verkleinern">－</button></div><div id="quake-legend" class="quake-legend data-legend" hidden><strong>ERDBEBEN · MAGNITUDE</strong><span><i class="legend-dot low"></i> Unter M 3</span><span><i class="legend-dot medium"></i> M 3 bis unter M 5</span><span><i class="legend-dot high"></i> M 5 und höher</span></div></section>
  </main>
  <footer class="statusbar"><span id="status">Initialisiere Globus …</span><span id="updated">Warte auf Daten</span><span>BUILD 0.2.0</span></footer>
`;

const $ = id => document.getElementById(id);
const setStatus = message => { $('status').textContent = message; };
const UI_TEXT = {
de:{weatherGroup:'WETTER',weatherAtPoint:'Wetter am Kartenpunkt',weatherClickHint:'Aktuelle Werte per Kartenklick',cloudCover:'Wolken',cloudSource:'RealEarth · globale Infrarot-Satellitenbilder',waterVapor:'Wasserdampf',waterVaporStatus:'RealEarth · globale Wasserdampfkarte',waterVaporLegendTitle:'WASSERDAMPF',waterVaporLegendText:'Zeigt Feuchtigkeit in mittleren und oberen Luftschichten. Nicht mit Luftfeuchtigkeit am Boden verwechseln.',globalRain:'Globaler Niederschlag',globalRainStatus:'RealEarth · globale 1-Stunden-Schätzung',globalRainLegendTitle:'GLOBALER NIEDERSCHLAG',globalRainLegendText:'Satellitengestützte Schätzung der Niederschlagsmenge über eine Stunde. Kein lokales Radarbild.',globalRainCaution:'CMORPH2 · Echtzeitproduktion laut Anbieter im Testbetrieb.',naturalSatellite:'Satellitenbild · global',naturalSatelliteStatus:'RealEarth · globales Mehrsatelliten-Komposit · stündlich',naturalSatelliteLegendTitle:'SATELLITENBILD · GLOBAL',naturalSatelliteLegendText:'Globales Satellitenkomposit aus mehreren Satelliten: sichtbare Tagesaufnahmen und Infrarot auf der Nachtseite. Übergänge zwischen Satelliten können sichtbar sein.',satelliteImageryGroup:'SATELLITENBILDER',eumetsatGeoColour:'MTG · Europa/Afrika',eumetsatGeoColourStatus:'EUMETSAT · True Colour · Tageslicht · ca. 10 Min.',eumetsatGeoColourLegendTitle:'EUMETSAT · MTG TRUE COLOUR',mtgOpacity:'MTG-Deckkraft',eumetsatGeoColourLegendText:'Europa und Afrika bei Tageslicht. Bei 0 % siehst du die globale RealEarth-Basis (nachts Infrarot) ohne MTG.',cloudSatelliteNote:'Globales Satellitenkomposit · stündliche Aktualisierung',cloudScaleCaption:'So kannst du das Satellitenbild lesen',cloudDarkMeaning:'Dunkle Flächen: häufig wolkenarme Gebiete oder tiefe Wolken',cloudMidMeaning:'Graue Flächen: Wolkenfelder und Übergangsbereiche',cloudBrightMeaning:'Helle Flächen: meist ausgedehnte, hohe Wolkenfelder',cloudScaleNote:'Große, kompakte und helle Wolkengebiete können auf kräftige Wettersysteme hinweisen. Ob es am Boden regnet, zeigt das Regenradar.',cloudCaution:'Die Darstellung hilft, Wolkenstrukturen zu erkennen. Sie zeigt nicht zuverlässig, wie viel Prozent des Himmels bedeckt sind.',cloudDetected:'Wolken erkannt',cloudClear:'Wolkenfrei / transparent',warningMinor:'Gelb · Wetterwarnung',warningModerate:'Orange · markantes Wetter',warningSevere:'Rot · Unwetterwarnung',warningExtreme:'Violett · extremes Unwetter',warningLegendNote:'Die Farbe zeigt die DWD-Warnstufe. Details stehen in der jeweiligen Warnmeldung.',radarScaleCaption:'Niederschlagsintensität · qualitative Skala',precipitationGroup:'NIEDERSCHLAG',satelliteGlobal:'Satellit · global',radarRegional:'Radar · regional',rainRadar:'Regenradar',weatherWarnings:'Amtliche Wetterwarnungen',warningGermanyOnly:'DWD · Deutschland',radarRecent:'Radarbilder der letzten 2 Stunden',activeWarnings:'Aktive Warnungen',warningLoading:'Warnmeldungen werden geladen …',overview:'GLOBALE ÜBERSICHT',quakes24:'ERDBEBEN · 24H',issStatus:'ISS-STATUS',layers:'DATENEBENEN',earthquakes:'Erdbeben',last24:'USGS · letzte 24 Stunden',spaceStation:'Internationale Raumstation',currentPosition:'ISS · aktuelle Position',wildfires:'Waldbrände',volcanoes:'Vulkane',selectedObject:'AUSGEWÄHLTES OBJEKT',selectMarker:'Wähle einen Marker auf dem Globus aus, um verfügbare Informationen anzuzeigen.',sourcesLive:'DATENQUELLEN DIREKT ABGEFRAGT',eventDetails:'EREIGNISDETAILS',selectEvent:'Wähle ein Ereignis aus.',searchPlaceholder:'Ort, Schiff, Flugzeug, ISS, Vulkan oder Koordinaten suchen',search:'SUCHEN',quakePeriod:'ERDBEBEN-ZEITRAUM',minMagnitude:'MINDEST-MAGNITUDE',uiLabel:'OBERFLÄCHE',mapLabel:'KARTENSPRACHE',resetNorth:'Nach Norden ausrichten',naturalEvents:'NATUREREIGNISSE',space:'WELTRAUM',timeRange:'ZEITRAUM',eventsInPeriod:'EREIGNISSE IM ZEITRAUM',livePosition:'LIVE-POSITION',latitude:'BREITENGRAD',longitude:'LÄNGENGRAD',altitude:'HÖHE',velocity:'GESCHWINDIGKEIT',airTraffic:'LUFTVERKEHR',aircraft:'Flugzeuge',aircraftInView:'Flugzeuge im Kartenausschnitt',airborneOnly:'NUR IN DER LUFT',aircraftRefreshNote:'Europa: regionaler Live-Feed · weltweit: zusätzlich militärisch registrierte Flugzeuge · ADSB.lol',aircraftLiveLegend:'Live erfasste Flugzeuge',airPassenger:'Passagierflugzeuge',airCargo:'Frachtflugzeuge',airPrivate:'Privat / Business',airMilitary:'Militärflugzeuge',airHelicopter:'Hubschrauber',airOther:'Sonstige / unbekannt',maritime:'SEEVERKEHR',ships:'Schiffe',shipsInView:'Schiffe im Kartenausschnitt',shipsCoverageNote:'AIS-Empfang ist regional unterschiedlich und nicht vollständig. Nicht für Navigation geeignet.',shipPassenger:'Passagier',shipCargo:'Fracht',shipTanker:'Tanker',shipFishing:'Fischerei',shipLeisure:'Freizeit',shipOther:'Sonstige / unbekannt'},
en:{weatherGroup:'WEATHER',weatherAtPoint:'Weather at map point',weatherClickHint:'Select a map point for current conditions',cloudCover:'Cloud cover',cloudSource:'RealEarth · global infrared satellite imagery',waterVapor:'Water vapor',waterVaporStatus:'RealEarth · global water vapor imagery',waterVaporLegendTitle:'WATER VAPOR',waterVaporLegendText:'Shows moisture in the middle and upper atmosphere. It is not the same as humidity at ground level.',globalRain:'Global precipitation',globalRainStatus:'RealEarth · global 1-hour estimate',globalRainLegendTitle:'GLOBAL PRECIPITATION',globalRainLegendText:'Satellite-derived estimate of precipitation accumulated over one hour. Not a local radar image.',globalRainCaution:'CMORPH2 · real-time production is listed as test operation by the provider.',naturalSatellite:'Satellite imagery · global',naturalSatelliteStatus:'RealEarth · global multi-satellite composite · hourly',naturalSatelliteLegendTitle:'SATELLITE IMAGE · GLOBAL',naturalSatelliteLegendText:'Global visible satellite imagery with infrared cloud imagery underneath at night. The visible product is not a continuous true-colour RGB image. Satellite transitions may be visible.',satelliteImageryGroup:'SATELLITE IMAGERY',eumetsatGeoColour:'MTG · Europe/Africa',eumetsatGeoColourStatus:'EUMETSAT · True Colour · daylight · approx. 10 min.',eumetsatGeoColourLegendTitle:'EUMETSAT · MTG TRUE COLOUR',mtgOpacity:'MTG opacity',eumetsatGeoColourLegendText:'Europe and Africa in daylight. At 0% you see the global RealEarth base (infrared at night) without MTG.',cloudSatelliteNote:'Global satellite composite · updated hourly',cloudScaleCaption:'How to read the satellite image',cloudDarkMeaning:'Dark areas: often clearer regions or low clouds',cloudMidMeaning:'Grey areas: cloud fields and transition zones',cloudBrightMeaning:'Bright areas: usually widespread, high cloud fields',cloudScaleNote:'Large, compact and bright cloud areas can indicate strong weather systems. The rain radar shows whether precipitation is reaching the ground.',cloudCaution:'This view helps identify cloud patterns. It does not reliably show the percentage of sky covered by clouds.',cloudDetected:'Clouds detected',cloudClear:'Clear sky / transparent',warningMinor:'Yellow · weather advisory',warningModerate:'Orange · significant weather',warningSevere:'Red · severe weather warning',warningExtreme:'Purple · extreme weather warning',warningLegendNote:'The colour indicates the DWD warning level. See each alert for details.',radarScaleCaption:'Precipitation intensity · qualitative scale',precipitationGroup:'PRECIPITATION',satelliteGlobal:'Satellite · global',radarRegional:'Radar · regional',rainRadar:'Rain radar',weatherWarnings:'Official weather alerts',warningGermanyOnly:'DWD · Germany only',radarRecent:'Radar images from the last 2 hours',activeWarnings:'Active warnings',warningLoading:'Loading official alerts …',overview:'GLOBAL OVERVIEW',quakes24:'EARTHQUAKES · 24H',issStatus:'ISS STATUS',layers:'DATA LAYERS',earthquakes:'Earthquakes',last24:'USGS · last 24 hours',spaceStation:'International Space Station',currentPosition:'ISS · current position',wildfires:'Wildfires',volcanoes:'Volcanoes',selectedObject:'SELECTED OBJECT',selectMarker:'Select a marker on the globe to view available information.',sourcesLive:'DATA SOURCES QUERIED DIRECTLY',eventDetails:'EVENT DETAILS',selectEvent:'Select an event.',searchPlaceholder:'Search places, ships, aircraft, ISS, volcanoes or coordinates',search:'SEARCH',quakePeriod:'EARTHQUAKE PERIOD',minMagnitude:'MINIMUM MAGNITUDE',uiLabel:'INTERFACE',mapLabel:'MAP LABELS',resetNorth:'Align to north',naturalEvents:'NATURAL EVENTS',space:'SPACE',timeRange:'TIME RANGE',eventsInPeriod:'EVENTS IN PERIOD',livePosition:'LIVE POSITION',latitude:'LATITUDE',longitude:'LONGITUDE',altitude:'ALTITUDE',velocity:'VELOCITY',airTraffic:'AIR TRAFFIC',aircraft:'Aircraft',aircraftInView:'Aircraft in map view',airborneOnly:'AIRBORNE ONLY',aircraftRefreshNote:'Europe: regional live feed · worldwide: additional military-registered aircraft · ADSB.lol',aircraftLiveLegend:'Aircraft detected live',airPassenger:'Passenger aircraft',airCargo:'Cargo aircraft',airPrivate:'Private / business',airMilitary:'Military aircraft',airHelicopter:'Helicopters',airOther:'Other / unknown',maritime:'MARITIME TRAFFIC',ships:'Ships',shipsInView:'Ships in map view',shipsCoverageNote:'AIS reception varies by region and is incomplete. Not for navigation.',shipPassenger:'Passenger',shipCargo:'Cargo',shipTanker:'Tankers',shipFishing:'Fishing',shipLeisure:'Leisure',shipOther:'Other / unknown'},
es:{weatherGroup:'TIEMPO',weatherAtPoint:'Tiempo en el punto del mapa',weatherClickHint:'Selecciona un punto para ver el tiempo actual',cloudCover:'Nubosidad',cloudSource:'RealEarth · imágenes infrarrojas globales',waterVapor:'Vapor de agua',waterVaporStatus:'RealEarth · imágenes globales de vapor de agua',waterVaporLegendTitle:'VAPOR DE AGUA',waterVaporLegendText:'Muestra la humedad en las capas medias y altas de la atmósfera. No equivale a la humedad junto al suelo.',globalRain:'Precipitación global',globalRainStatus:'RealEarth · estimación global de 1 hora',globalRainLegendTitle:'PRECIPITACIÓN GLOBAL',globalRainLegendText:'Estimación de la precipitación acumulada durante una hora basada en satélites. No es una imagen de radar local.',globalRainCaution:'CMORPH2 · el proveedor indica que la producción en tiempo real está en fase de pruebas.',naturalSatellite:'Imagen satelital · global',naturalSatelliteStatus:'RealEarth · composición global de varios satélites · cada hora',naturalSatelliteLegendTitle:'IMAGEN SATELITAL · GLOBAL',naturalSatelliteLegendText:'Imagen satelital visible global con imágenes infrarrojas de nubes como base por la noche. El producto visible no es una imagen RGB continua en color natural. Pueden verse transiciones entre satélites.',satelliteImageryGroup:'IMÁGENES SATELITALES',eumetsatGeoColour:'MTG · Europa/África',eumetsatGeoColourStatus:'EUMETSAT · True Colour · luz diurna · aprox. 10 min.',eumetsatGeoColourLegendTitle:'EUMETSAT · MTG TRUE COLOUR',mtgOpacity:'Opacidad MTG',eumetsatGeoColourLegendText:'Europa y África de día. Al 0 % se ve la base global RealEarth (infrarrojo nocturno) sin MTG.',cloudSatelliteNote:'Composición satelital global · actualización cada hora',cloudScaleCaption:'Cómo interpretar la imagen satelital',cloudDarkMeaning:'Zonas oscuras: a menudo áreas poco nubosas o nubes bajas',cloudMidMeaning:'Zonas grises: campos nubosos y zonas de transición',cloudBrightMeaning:'Zonas claras: normalmente extensos campos de nubes altas',cloudScaleNote:'Las zonas nubosas grandes, compactas y claras pueden indicar sistemas meteorológicos intensos. El radar de lluvia muestra si la precipitación llega al suelo.',cloudCaution:'Esta vista ayuda a reconocer estructuras nubosas. No indica de forma fiable el porcentaje del cielo cubierto.',cloudDetected:'Nubes detectadas',cloudClear:'Cielo despejado / transparente',warningMinor:'Amarillo · aviso meteorológico',warningModerate:'Naranja · tiempo significativo',warningSevere:'Rojo · aviso de temporal',warningExtreme:'Violeta · temporal extremo',warningLegendNote:'El color indica el nivel de aviso del DWD. Consulta cada aviso para más detalles.',radarScaleCaption:'Intensidad de precipitación · escala cualitativa',precipitationGroup:'PRECIPITACIÓN',satelliteGlobal:'Satélite · global',radarRegional:'Radar · regional',rainRadar:'Radar de lluvia',weatherWarnings:'Avisos meteorológicos oficiales',warningGermanyOnly:'DWD · solo Alemania',radarRecent:'Imágenes de radar de las últimas 2 horas',activeWarnings:'Avisos activos',warningLoading:'Cargando avisos oficiales …',overview:'VISTA GLOBAL',quakes24:'TERREMOTOS · 24 H',issStatus:'ESTADO DE LA EEI',layers:'CAPAS DE DATOS',earthquakes:'Terremotos',last24:'USGS · últimas 24 horas',spaceStation:'Estación Espacial Internacional',currentPosition:'EEI · posición actual',wildfires:'Incendios forestales',volcanoes:'Volcanes',selectedObject:'OBJETO SELECCIONADO',selectMarker:'Selecciona un marcador del globo para ver la información disponible.',sourcesLive:'FUENTES DE DATOS CONSULTADAS DIRECTAMENTE',eventDetails:'DETALLES DEL EVENTO',selectEvent:'Selecciona un evento.',searchPlaceholder:'Buscar lugares, barcos, aviones, EEI, volcanes o coordenadas',search:'BUSCAR',quakePeriod:'PERÍODO DE TERREMOTOS',minMagnitude:'MAGNITUD MÍNIMA',uiLabel:'INTERFAZ',mapLabel:'IDIOMA DEL MAPA',resetNorth:'Orientar hacia el norte',naturalEvents:'FENÓMENOS NATURALES',space:'ESPACIO',timeRange:'PERÍODO',eventsInPeriod:'EVENTOS EN EL PERÍODO',livePosition:'POSICIÓN EN DIRECTO',latitude:'LATITUD',longitude:'LONGITUD',altitude:'ALTITUD',velocity:'VELOCIDAD',airTraffic:'TRÁFICO AÉREO',aircraft:'Aeronaves',aircraftInView:'Aeronaves en el área visible',airborneOnly:'SOLO EN VUELO',aircraftRefreshNote:'Europa: datos regionales en directo · mundial: aeronaves militares adicionales · ADSB.lol',aircraftLiveLegend:'Aeronaves detectadas en directo',airPassenger:'Aviones de pasajeros',airCargo:'Aviones de carga',airPrivate:'Privados / negocios',airMilitary:'Aeronaves militares',airHelicopter:'Helicópteros',airOther:'Otros / desconocidos',maritime:'TRÁFICO MARÍTIMO',ships:'Buques',shipsInView:'Buques en el área visible',shipsCoverageNote:'La recepción AIS varía según la región y es incompleta. No apta para navegación.',shipPassenger:'Pasajeros',shipCargo:'Carga',shipTanker:'Petroleros',shipFishing:'Pesca',shipLeisure:'Recreo',shipOther:'Otros / desconocidos'}
};
const uiLanguageSelect = $('ui-language');
const languageSelect = $('map-language');
function applyUiLanguage(language){const d=UI_TEXT[language]||UI_TEXT.de;document.documentElement.lang=language;document.querySelectorAll('[data-i18n]').forEach(el=>{const k=el.dataset.i18n;if(d[k])el.textContent=d[k];});document.querySelectorAll('[data-i18n-placeholder]').forEach(el=>{const k=el.dataset.i18nPlaceholder;if(d[k])el.placeholder=d[k];});document.querySelectorAll('[data-i18n-title]').forEach(el=>{const k=el.dataset.i18nTitle;if(d[k])el.title=d[k];});document.querySelector('label[for="ui-language"]').textContent=d.uiLabel;document.querySelector('label[for="map-language"]').textContent=d.mapLabel;
      const periodLabels=language==='en'?['24 hours','7 days','30 days']:language==='es'?['24 horas','7 días','30 días']:['24 Stunden','7 Tage','30 Tage'];
      document.querySelectorAll('#quake-period,.single-filter select').forEach(select=>Array.from(select.options).forEach((option,index)=>option.textContent=periodLabels[index]));
      const magnitudeOptions=$('quake-min-mag')?.options;
      if(magnitudeOptions&&magnitudeOptions[0])magnitudeOptions[0].textContent=language==='en'?'All':language==='es'?'Todos':'Alle';

      localStorage.setItem('gods-eye-ui-language',language);}
const savedUiLanguage=localStorage.getItem('gods-eye-ui-language');if(['de','en','es'].includes(savedUiLanguage))uiLanguageSelect.value=savedUiLanguage;applyUiLanguage(uiLanguageSelect.value);uiLanguageSelect.addEventListener('change',()=>{applyUiLanguage(uiLanguageSelect.value);if(quakeTotalFeatures.length)applyQuakeFilters();if(wildfireFeatures.length)renderEventList('wildfire-event-list',wildfireFeatures,'wildfires');if(volcanoFeatures.length)renderEventList('volcano-event-list',volcanoFeatures,'volcanoes');});
const stamp = () => $('updated').textContent = weatherLabel('AKTUALISIERT ','UPDATED ','ACTUALIZADO ') + new Date().toLocaleTimeString('de-DE');
const sidePanel = $('side-panel');
const panelToggle = $('panel-toggle');
let quakeFeatures = [];
let quakeTotalFeatures = [];
let issFeature = null;
let wildfireFeatures = [];
let volcanoFeatures = [];
let aircraftFeatures = [];
let aircraftTotalFeatures = [];
let aircraftHistory = new Map();
let selectedAircraft = null;
let aircraftRequestActive = false;
let mapReady = false;

const DATA_LAYERS = {
  earthquakes: { toggle: 'toggle-quakes', source: 'earthquakes', legend: 'quake-legend', features: () => quakeFeatures, enabled: false },
  iss: { toggle: 'toggle-iss', source: 'iss', features: () => issFeature ? [issFeature] : [], enabled: true },
  wildfires: { toggle: 'toggle-fires', source: 'wildfires', legend: 'fire-legend', features: () => wildfireFeatures, enabled: false },
  volcanoes: { toggle: 'toggle-volcanoes', source: 'volcanoes', legend: 'volcano-legend', features: () => volcanoFeatures, enabled: false },
  aircraft: { toggle: 'toggle-aircraft', source: 'aircraft', legend: 'aircraft-legend', features: () => aircraftFeatures, enabled: false },
  weather: { toggle: 'toggle-weather', source: 'weather-point', features: () => weatherFeature ? [weatherFeature] : [], enabled: false }
};
function syncLayer(layerKey) {
  const layer = DATA_LAYERS[layerKey];
  const enabled = $(layer.toggle).checked;
  layer.enabled = enabled;
  const source = map.getSource(layer.source);
  if (source) source.setData({ type: 'FeatureCollection', features: enabled ? layer.features() : [] });
  if (layer.legend) $(layer.legend).hidden = !enabled;
  const insightId={earthquakes:'quake-insight',iss:'iss-insight',wildfires:'wildfire-insight',volcanoes:'volcano-insight',aircraft:'aircraft-insight',weather:'weather-insight'}[layerKey];
  if(insightId)$(insightId).hidden=!enabled;
  if(layerKey==='earthquakes')renderEventList('quake-event-list',quakeFeatures,'earthquakes');
  if(layerKey==='wildfires')renderEventList('wildfire-event-list',wildfireFeatures,'wildfires');
  if(layerKey==='volcanoes')renderEventList('volcano-event-list',volcanoFeatures,'volcanoes');
  if(layerKey==='aircraft')renderAircraftList();
  syncLegendPositions();
}
function syncLegendPositions() {
  const legends = ['quake-legend', 'fire-legend', 'volcano-legend', 'aircraft-legend', 'ships-legend', 'cloud-legend', 'water-vapor-legend', 'global-rain-legend', 'natural-satellite-legend', 'satweave-legend', 'mtg-geocolour-legend', 'radar-legend', 'warning-legend'].map($).filter(el => el && !el.hidden);
  let offset = window.matchMedia('(max-width: 700px)').matches ? 10 : 14;
  for (const legend of legends) {
    legend.style.bottom = offset + 'px';
    offset += legend.offsetHeight + 8;
  }
}
function periodName(days) {
  const lang=uiLanguageSelect.value;
  return days===1?(lang==='en'?'24 hours':lang==='es'?'24 horas':'24 Stunden'):days===7?(lang==='en'?'7 days':lang==='es'?'7 días':'7 Tage'):(lang==='en'?'30 days':lang==='es'?'30 días':'30 Tage');
}
function renderEventList(id,features,layerKey) {
  const container=$(id);if(!container)return;
  const lang=uiLanguageSelect.value;
  if(!features.length){container.innerHTML='<div class="event-empty">'+(lang==='en'?'No events in this period':lang==='es'?'No hay eventos en este período':'Keine Ereignisse in diesem Zeitraum')+'</div>';return;}
  container.innerHTML=features.slice(0,8).map((feature,index)=>{
    const p=feature.properties||{};
    const title=layerKey==='earthquakes'?'M '+Number(p.mag).toFixed(1)+' · '+(p.place||'Erdbeben'):(p.title||'Ereignis');
    const date=p.time?new Date(p.time):p.date?new Date(p.date):null;
    const when=date&&!Number.isNaN(date.getTime())?date.toLocaleString(lang==='en'?'en-US':lang==='es'?'es-ES':'de-DE',{dateStyle:'short',timeStyle:'short'}):'';
    const state=p.eventStatus?(p.eventStatus==='open'?(lang==='en'?'Active':lang==='es'?'Activo':'Aktiv'):(lang==='en'?'Ended':lang==='es'?'Finalizado':'Beendet')):'';
    return '<button type="button" class="event-item" data-event-layer="'+layerKey+'" data-event-index="'+index+'"><span>'+escapeHtml(title)+'</span><small>'+escapeHtml([when,state].filter(Boolean).join(' · '))+'</small></button>';
  }).join('')+(features.length>8?'<small class="event-more">+'+(features.length-8)+' '+(lang==='en'?'more events':lang==='es'?'eventos más':'weitere Ereignisse')+'</small>':'');
}
function applyQuakeFilters() {
  const minimum=Number($('quake-min-mag').value||0);
  quakeFeatures=quakeTotalFeatures.filter(feature=>Number(feature.properties.mag)>=minimum);
  if(map.getSource('earthquakes'))map.getSource('earthquakes').setData({type:'FeatureCollection',features:$('toggle-quakes').checked?quakeFeatures:[]});
  const lang=uiLanguageSelect.value,period=$('quake-period').value;
  const label=period==='all_week'?periodName(7):period==='all_month'?periodName(30):periodName(1);
  const count=quakeFeatures.length.toLocaleString(lang==='en'?'en-US':lang==='es'?'es-ES':'de-DE');
  $('quake-summary-count').textContent=count+' '+(lang==='en'?'earthquakes':lang==='es'?'terremotos':'Erdbeben');
  $('quake-summary-period').textContent=label;
  $('quake-period-label').textContent=(lang==='en'?'USGS · last ':lang==='es'?'USGS · últimos ':'USGS · letzte ')+label;
  $('quake-source-status').textContent=(lang==='en'?'USGS · updated ':lang==='es'?'USGS · actualizado ':'USGS · aktualisiert ')+new Date().toLocaleTimeString();
  renderEventList('quake-event-list',quakeFeatures,'earthquakes');
}

const map = new maplibregl.Map({
  container: 'globe',
  style: 'https://tiles.openfreemap.org/styles/liberty',
  center: [12, 24],
  zoom: 1.15,
  projection: { type: 'globe' },
  attributionControl: false,
  renderWorldCopies: false
});
map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');

function applyMapLanguage(language) {
  if (!mapReady) return;
  const preferred = language === 'de' ? ['name:de', 'name_de'] : language === 'es' ? ['name:es', 'name_es'] : ['name:en', 'name_en'];
  const fallback = ['name:latin', 'name'];
  const expression = ['coalesce', ...preferred.map(field => ['get', field]), ...fallback.map(field => ['get', field])];
  for (const layer of map.getStyle().layers) {
    if (layer.source==='openmaptiles' && layer.type === 'symbol' && layer.layout && layer.layout['text-field'] !== undefined) {
      try { map.setLayoutProperty(layer.id, 'text-field', expression); } catch (error) { /* Skip incompatible label layers. */ }
    }
  }
  localStorage.setItem('gods-eye-map-language', language);
  setStatus('Kartenbeschriftung: ' + ({de:'Deutsch',en:'English',es:'Español'}[language]));
}
const savedLanguage = localStorage.getItem('gods-eye-map-language');
if (['de','en','es'].includes(savedLanguage)) languageSelect.value = savedLanguage;
languageSelect.addEventListener('change', () => applyMapLanguage(languageSelect.value));

map.on('load', () => {
  mapReady = true;
  // The Liberty basemap's road-number shield badges render as empty white boxes on some devices; hide only those badges while preserving roads and labels.
  for (const layer of map.getStyle().layers) {
    if (layer.type === 'symbol' && /shield/i.test(layer.id)) {
      map.setLayoutProperty(layer.id, 'visibility', 'none');
    }
  }
  map.setProjection({ type: 'globe' });
  map.addSource('earthquakes', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({
    id: 'earthquake-points', type: 'circle', source: 'earthquakes',
    paint: {
      'circle-radius': ['interpolate', ['linear'], ['get', 'mag'], 0, 4, 3, 7, 5, 11, 7, 15],
      'circle-color': ['case', ['>=', ['get', 'mag'], 5], '#ff5d58', ['>=', ['get', 'mag'], 3], '#ffb454', '#55d6c2'],
      'circle-stroke-color': '#ffffff', 'circle-stroke-width': 1, 'circle-opacity': 0.92
    }
  });
  if($('toggle-mtg-geocolour').checked)setMtgGeoColourLayer(true);
  else if($('toggle-natural-satellite').checked)setNaturalSatelliteLayer(true);
  if($('toggle-satweave').checked)setSatWeaveLayer(true);
  map.addSource('iss', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addSource('weather-point', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({ id: 'weather-point-marker', type: 'circle', source: 'weather-point', paint: { 'circle-radius': 8, 'circle-color': '#f5c85b', 'circle-stroke-color': '#fff3c4', 'circle-stroke-width': 2, 'circle-opacity': 0.96 } });
  addShipIcons();
  map.addSource('aircraft', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addSource('aircraft-track', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({ id: 'aircraft-track-line', type: 'line', source: 'aircraft-track', paint: { 'line-color': '#6bdcf5', 'line-width': 2.2, 'line-opacity': 0.85, 'line-dasharray': [2, 1.5] } });
  map.addLayer({ id: 'aircraft-emergency-halo', type: 'circle', source: 'aircraft', filter: ['all',['has','emergency'],['!=',['get','emergency'],'none']], paint: { 'circle-radius': 8, 'circle-color': '#ff3434', 'circle-opacity': 0.22, 'circle-stroke-color': '#ff3434', 'circle-stroke-width': 2 } });
  [['passenger','#42c8ff'],['cargo','#b48cff'],['private','#ffc857'],['military','#ff6268'],['helicopter','#55d69e'],['other','#a9b8c8']].forEach(([category,color])=>addAircraftIcon('aircraft-'+category,color));
  map.addLayer({ id: 'aircraft-points', type: 'symbol', source: 'aircraft', layout: { 'icon-image': ['match',['get','aircraftCategory'],'passenger','aircraft-passenger','cargo','aircraft-cargo','private','aircraft-private','military','aircraft-military','helicopter','aircraft-helicopter','aircraft-other'], 'icon-size': ['interpolate',['linear'],['zoom'],1,0.42,4,0.62,8,0.82], 'icon-rotate': ['coalesce',['get','track'],0], 'icon-rotation-alignment':'map', 'icon-allow-overlap':true, 'icon-ignore-placement':true } });
  map.addSource('wildfires', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({ id: 'wildfire-points', type: 'circle', source: 'wildfires', paint: { 'circle-radius': 7, 'circle-color': '#ff783e', 'circle-stroke-color': '#ffe1c7', 'circle-stroke-width': 1.5, 'circle-opacity': 0.94 } });
  map.addSource('volcanoes', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({ id: 'volcano-points', type: 'circle', source: 'volcanoes', paint: { 'circle-radius': 7, 'circle-color': '#c28aff', 'circle-stroke-color': '#f0dcff', 'circle-stroke-width': 1.5, 'circle-opacity': 0.94 } });
  map.addLayer({ id: 'iss-point', type: 'circle', source: 'iss', paint: { 'circle-radius': 7, 'circle-color': '#66d9ff', 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 2 } });
  map.addLayer({ id: 'iss-label', type: 'symbol', source: 'iss', layout: { 'text-field': 'ISS', 'text-font': ['Open Sans Bold'], 'text-size': 12, 'text-offset': [0, 1.4] }, paint: { 'text-color': '#ffffff', 'text-halo-color': '#000000', 'text-halo-width': 1.5 } });
  applyMapLanguage(languageSelect.value);
  syncLayer('earthquakes');
  syncLayer('iss');
  syncLayer('aircraft');
  syncLayer('weather');
  setStatus('Globus bereit · OpenFreeMap verbunden');
  loadQuakes();
  loadIss();
  loadEonetCategory('wildfires');
  loadEonetCategory('volcanoes');
});
map.on('error', event => {
  if(event.error&&event.sourceId==='ships'){
    $('ships-source-status').textContent=uiLanguageSelect.value==='en'?'Open Waters AIS · source unavailable':uiLanguageSelect.value==='es'?'Open Waters AIS · fuente no disponible':'Open Waters AIS · Datenquelle nicht erreichbar';
  }else if(event.error)setStatus('Kartenverbindung: '+event.error.message);
});

const aircraftPhotoCacheKey = id => 'gods-eye-aircraft-photo:' + id;
async function fetchAircraftPhoto(url) {
  const response = await fetch(url, { headers:{ 'Accept':'application/json' }, cache:'no-store' });
  if (!response.ok) throw new Error('Photo API HTTP ' + response.status);
  return response.json();
}
async function loadAircraftPhoto(p) {
  const hex=String(p.icao24||'').trim().toLowerCase();
  const registration=String(p.registration||'').trim().toUpperCase();
  const containerId='aircraft-photo-'+hex;
  const cached=hex?localStorage.getItem(aircraftPhotoCacheKey(hex)):null;
  let result=null;
  if(cached){
    try{const entry=JSON.parse(cached);if(entry&&Date.now()-entry.savedAt<24*60*60*1000)result=entry.photo||null;}catch{}
  }
  if(!cached||(()=>{try{return Date.now()-JSON.parse(cached).savedAt>=24*60*60*1000;}catch{return true;}})()){
    try{
      let data=hex?await fetchAircraftPhoto('https://api.planespotters.net/pub/photos/hex/'+encodeURIComponent(hex)):null;
      if(!data?.photos?.length&&registration)data=await fetchAircraftPhoto('https://api.planespotters.net/pub/photos/reg/'+encodeURIComponent(registration));
      const photo=data?.photos?.[0];
      if(photo?.thumbnail?.src||photo?.thumbnail_large?.src){
        result={src:photo.thumbnail_large?.src||photo.thumbnail?.src,link:photo.link||'https://www.planespotters.net/',photographer:photo.photographer||'Planespotters.net'};
      }
      if(hex)localStorage.setItem(aircraftPhotoCacheKey(hex),JSON.stringify({savedAt:Date.now(),photo:result}));
    }catch(error){console.warn('Aircraft photo lookup failed:',error);}
  }
  if(!result)return;
  const safeSrc=safeUrl(result.src),safeLink=safeUrl(result.link);
  if(safeSrc==='#')return;
  const markup='<a class="aircraft-photo-link" href="'+safeLink+'" target="_blank" rel="noopener"><img class="aircraft-photo-image" src="'+safeSrc+'" alt="'+escapeHtml(p.aircraftType||p.registration||'Aircraft')+'" loading="lazy"><span>'+escapeHtml(result.photographer)+' · Planespotters.net ↗</span></a>';
  document.querySelectorAll('#'+containerId).forEach(el=>{el.innerHTML=markup;});
}
function renderDetails(html) {
  $('details').className = 'details'; $('details').innerHTML = html;
  $('mobile-details').className = 'details'; $('mobile-details').innerHTML = html;
  $('detail-sheet').classList.add('is-visible');
  if (window.matchMedia('(max-width: 700px)').matches && sidePanel.classList.contains('is-open')) {
    sidePanel.classList.remove('is-open');
    panelToggle.setAttribute('aria-expanded', 'false');
    panelToggle.setAttribute('aria-label', 'Seitenleiste öffnen');
    panelToggle.textContent = '☰';
  }
}
let selectedShipMmsi = null;
let shipClickHandlerAttached = false;
function addShipIcons(){
  const colors={passenger:'#42c8ff',cargo:'#b48cff',tanker:'#ff9b67',fishing:'#55d69e',leisure:'#ffc857',other:'#a9b8c8'};
  for(const [category,color] of Object.entries(colors)){
    const canvas=document.createElement('canvas');canvas.width=64;canvas.height=64;
    const ctx=canvas.getContext('2d');ctx.fillStyle=color;ctx.strokeStyle='#07111c';ctx.lineWidth=3;ctx.lineJoin='round';
    ctx.beginPath();ctx.moveTo(32,4);ctx.lineTo(48,24);ctx.lineTo(45,48);ctx.lineTo(38,59);ctx.lineTo(26,59);ctx.lineTo(19,48);ctx.lineTo(16,24);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#07111c';ctx.fillRect(27,25,10,17);ctx.fillRect(24,44,16,3);
    map.addImage('ship-'+category,ctx.getImageData(0,0,64,64),{pixelRatio:2});
  }
}
function ensureShipLayer(){
  if(!map.getSource('ships')){
    map.addSource('ships',{type:'vector',url:'https://ais.openwaters.io/v1/vessels/tiles.json?kind=vessel'});
    const type=['to-number',['coalesce',['get','type'],0]];
    const category=['case',
      ['all',['>=',type,60],['<',type,70]],'ship-passenger',
      ['all',['>=',type,70],['<',type,80]],'ship-cargo',
      ['all',['>=',type,80],['<',type,90]],'ship-tanker',
      ['==',type,30],'ship-fishing',
      ['any',['==',type,36],['==',type,37]],'ship-leisure',
      'ship-other'];
    map.addLayer({id:'ship-points',type:'symbol',source:'ships','source-layer':'vessels',filter:['==',['get','kind'],'vessel'],layout:{'icon-image':category,'icon-size':['interpolate',['linear'],['zoom'],1,0.24,3,0.38,6,0.58,9,0.78],'icon-rotate':['coalesce',['get','hdg'],['get','cog'],0],'icon-rotation-alignment':'map','icon-allow-overlap':true,'icon-ignore-placement':true}});
    if(!shipClickHandlerAttached){
      map.on('click','ship-points',event=>{const f=event.features?.[0];if(f)showShipDetails(f);});
      map.on('mouseenter','ship-points',()=>map.getCanvas().style.cursor='pointer');
      map.on('mouseleave','ship-points',()=>map.getCanvas().style.cursor='');
      shipClickHandlerAttached=true;
    }
    $('ships-source-status').textContent=uiLanguageSelect.value==='en'?'Open Waters AIS · loading vessel tiles …':uiLanguageSelect.value==='es'?'Open Waters AIS · cargando buques …':'Open Waters AIS · lade Schiffspositionen …';
    map.once('idle',updateShipCount);
  }
}
function removeShipLayer(){
  if(map.getLayer('ship-points'))map.removeLayer('ship-points');
  if(map.getSource('ships'))map.removeSource('ships');
  $('ships-summary-count').textContent='—';
}
function updateShipCount(){
  if(!$('toggle-ships').checked||!map.getLayer('ship-points'))return;
  try{
    const features=map.queryRenderedFeatures({layers:['ship-points']});
    const ids=new Set(features.map(f=>String(f.properties?.mmsi||f.id||'' )).filter(Boolean));
    const lang=uiLanguageSelect.value;
    $('ships-summary-count').textContent=ids.size.toLocaleString(lang==='en'?'en-US':lang==='es'?'es-ES':'de-DE')+' '+(lang==='en'?'ships':lang==='es'?'buques':'Schiffe');
    $('ships-source-status').textContent=lang==='en'?'Open Waters AIS · live tiles · refreshed every 15 s':lang==='es'?'Open Waters AIS · datos en directo · cada 15 s':'Open Waters AIS · Live-Kacheln · Aktualisierung alle 15 s';
    $('ships-status').textContent=lang==='en'?'Open Waters AIS · live AIS':lang==='es'?'Open Waters AIS · AIS en directo':'Open Waters AIS · Live-AIS';
  }catch(error){console.warn('Ship count unavailable:',error);}
}
const shipPhotoCacheKey = name => 'gods-eye-ship-photo:' + name.toLowerCase().trim();
async function loadShipPhoto(name,mmsi,imo){
  const key='gods-eye-ship-photo-v5-strict-'+(imo||'none')+'-'+mmsi;
  const targets=Array.from(document.querySelectorAll('[id="ship-photo-'+mmsi+'"]'));
  if(!targets.length)return;
  const updateTargets=html=>targets.forEach(target=>{target.innerHTML=html;});
  const lang=uiLanguageSelect.value;
  const label=(de,en,es)=>lang==='en'?en:lang==='es'?es:de;
  const empty=label('Keine eindeutig zuordenbaren Außenaufnahmen gefunden. Es wird bewusst kein unsicheres Bild angezeigt.','No clearly attributable exterior photos found. Unverified images are deliberately hidden.','No se encontraron fotos exteriores atribuibles con certeza. Las imágenes no verificadas se ocultan.');
  const searchUrl=imo?'https://commons.wikimedia.org/wiki/Category:IMO_'+encodeURIComponent(imo):'https://commons.wikimedia.org/w/index.php?search='+encodeURIComponent(name);
  if(!imo){
    updateTargets('<div class="ship-photo-empty">'+label('Für dieses Schiff fehlt die IMO-Nummer. Deshalb wird kein unzugeordnetes Bild angezeigt.','This vessel has no IMO number available, so no unverified image is shown.','No hay número IMO disponible; no se muestra una imagen sin verificar.')+'</div><a class="ship-photo-link" href="'+searchUrl+'" target="_blank" rel="noopener">'+label('Manuell in Wikimedia Commons suchen','Search Wikimedia Commons','Buscar en Wikimedia Commons')+' ↗</a>');
    return;
  }
  let record=null;
  try{
    const cached=localStorage.getItem(key);
    if(cached){
      const entry=JSON.parse(cached);
      if(entry&&Date.now()-entry.savedAt<3*24*60*60*1000&&Array.isArray(entry.record?.photos)&&entry.record.photos.length)record=entry.record;
    }
  }catch{}
  const api='https://commons.wikimedia.org/w/api.php';
  const apiQuery=async params=>{
    const u=new URL(api);
    u.search=new URLSearchParams({...params,format:'json',origin:'*'}).toString();
    const r=await fetch(u.toString(),{cache:'no-store',signal:AbortSignal.timeout(12000)});
    if(!r.ok)throw new Error('Commons API HTTP '+r.status);
    return r.json();
  };
  if(!record){
    try{
      // Only direct files in the exact IMO category are treated as identity-verified.
      // Nested categories are excluded because they can contain interiors, ports, plans,
      // and other material that is not an exterior photograph of the vessel.
      const root=await apiQuery({action:'query',list:'categorymembers',cmtitle:'Category:IMO '+imo,cmtype:'file',cmlimit:'100'});
      const imoTitles=(root.query?.categorymembers||[]).map(x=>x.title);
      const shipName=String(name||'').trim();
      let searchTitles=[];
      if(shipName){
        const search=await apiQuery({action:'query',list:'search',srsearch:'"'+shipName+'"',srnamespace:'6',srlimit:'50'});
        searchTitles=(search.query?.search||[]).map(x=>x.title);
      }
      const allTitles=[...new Set([...imoTitles,...searchTitles])].slice(0,100);
      const chunks=[];
      for(let i=0;i<allTitles.length;i+=50)chunks.push(allTitles.slice(i,i+50));
      const results=await Promise.all(chunks.map(titles=>apiQuery({
        action:'query',titles:titles.join('|'),prop:'imageinfo',
        iiprop:'url|extmetadata|size|mime',iiurlwidth:'1000'
      }).catch(error=>({requestError:error}))));
      const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
      const normalizedName=normalize(shipName);
      const generic=new Set(['ship','ships','vessel','vessels','boat','boats','ferry','cruise','passenger','cargo','tanker','container','lines','line','shipping','company','the','mv','ms','ss','imo','tui','msc']);
      const strongTokens=normalizedName.split(' ').filter(token=>token.length>2&&!generic.has(token));
      const rejectTerms=/\b(interior|cabin|stateroom|deck plan|floor plan|brochure|logo|flag|map|diagram|model|miniature|toy|postcard|poster|drawing|schematic|engine room|blueprint)\b/i;
      const photos=[];
      for(const result of results){
        if(result.requestError||result.error)continue;
        for(const page of Object.values(result.query?.pages||{})){
          const info=page.imageinfo?.[0];
          if(!info?.thumburl||!info?.descriptionurl)continue;
          if(!['image/jpeg','image/png','image/webp'].includes(String(info.mime||'').toLowerCase()))continue;
          const width=Number(info.width||0),height=Number(info.height||0),ratio=width/Math.max(1,height);
          if(width<700||height<280||ratio<0.65||ratio>4.5)continue;
          const meta=info.extmetadata||{};
          const clean=v=>String(v||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&#160;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#039;/g,"'").replace(/\s+/g,' ').trim();
          const description=clean(meta.ImageDescription?.value);
          const title=String(page.title||'');
          const normalizedText=normalize(title+' '+description);
          if(rejectTerms.test(normalizedText))continue;
          const inExactImoCategory=imoTitles.includes(title);
          const exactName=normalizedName&&normalizedText.includes(normalizedName);
          const tokenMatch=(strongTokens.length>=2||strongTokens[0]?.length>=6)&&strongTokens.every(token=>normalizedText.split(' ').includes(token));
          if(!inExactImoCategory&&!exactName&&!tokenMatch)continue;
          const score=(inExactImoCategory?100:0)+(exactName?50:0)+(tokenMatch?25:0)+Math.min(width,2400)/100;
          photos.push({title,url:info.thumburl,source:info.descriptionurl,artist:clean(meta.Artist?.value)||'Wikimedia Commons',license:clean(meta.LicenseShortName?.value)||'',description,score});
        }
      }
      const unique=[...new Map(photos.map(photo=>[photo.title,photo])).values()];
      unique.sort((x,y)=>y.score-x.score);
      record={photos:unique.slice(0,3)};
      if(record.photos.length)localStorage.setItem(key,JSON.stringify({savedAt:Date.now(),record}));
    }catch(error){
      console.warn('Strict Wikimedia vessel photo lookup failed:',error);
      record={error:true,photos:[]};
    }
  }
  const currentTargets=Array.from(document.querySelectorAll('[id="ship-photo-'+mmsi+'"]'));
  if(!currentTargets.length||selectedShipMmsi!==mmsi)return;
  const photos=Array.isArray(record.photos)?record.photos:[];
  if(!photos.length){
    updateTargets('<div class="ship-photo-empty">'+(record.error?label('Wikimedia Commons ist momentan nicht erreichbar.','Wikimedia Commons is temporarily unavailable.','Wikimedia Commons no está disponible temporalmente.'):empty)+'</div><a class="ship-photo-link" href="'+searchUrl+'" target="_blank" rel="noopener">'+label('Schiffsfotos und IMO-Kategorie öffnen','Open vessel photos and IMO category','Abrir fotos y categoría IMO')+' ↗</a>');
    return;
  }
  updateTargets('<div class="ship-photo-gallery">'+photos.map(photo=>'<a class="ship-photo-link" href="'+safeUrl(photo.source)+'" target="_blank" rel="noopener"><img class="ship-photo-image" src="'+safeUrl(photo.url)+'" alt="'+escapeHtml(name)+'" loading="lazy"><span>'+escapeHtml(photo.artist)+(photo.license?' · '+escapeHtml(photo.license):'')+'</span></a>').join('')+'</div><a class="ship-photo-more" href="'+searchUrl+'" target="_blank" rel="noopener">'+label('Weitere Schiffsfotos auf Wikimedia Commons','More vessel photos on Wikimedia Commons','Más fotos del buque en Wikimedia Commons')+' ↗</a>');
  currentTargets.forEach(current=>current.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{
    const gallery=img.closest('.ship-photo-gallery');
    img.closest('a')?.remove();
    if(gallery&&!gallery.querySelector('a'))gallery.innerHTML='<div class="ship-photo-empty">'+empty+'</div>';
  },{once:true})));
}
function renderShipDetails(p,mmsi,baseName){
  const lang=uiLanguageSelect.value,label=(de,en,es)=>lang==='en'?en:lang==='es'?es:de;
  const unavailable=label('Nicht verfügbar','Unavailable','No disponible');
  const val=(v,suffix='')=>v!==undefined&&v!==null&&v!==''?escapeHtml(String(v)+suffix):unavailable;
  const details=p.particulars||{};
  const age=Number.isFinite(Number(p.age_s))?Math.max(0,Number(p.age_s)):null;
  const ageText=age===null?unavailable:age<60?Math.round(age)+' s':age<3600?Math.round(age/60)+' min':Math.round(age/3600)+' h';
  const statusNames=lang==='en'?{0:'Under way · engine',1:'At anchor',2:'Not under command',3:'Restricted manoeuvrability',4:'Constrained by draught',5:'Moored',6:'Aground',7:'Engaged in fishing',8:'Under way · sailing'}:lang==='es'?{0:'En navegación · motor',1:'Fondeado',2:'Sin gobierno',3:'Maniobra restringida',4:'Calado limitado',5:'Amarrado',6:'Varado',7:'Pesca',8:'En navegación · vela'}:{0:'Unterwegs · Motor',1:'Vor Anker',2:'Manövrierunfähig',3:'Manövrierbehindert',4:'Tiefgang beschränkt',5:'Festgemacht',6:'Auf Grund',7:'Fischend',8:'Unterwegs · Segel'};
  const nav=Number.isFinite(Number(p.nav_status))?(statusNames[Number(p.nav_status)]||String(p.nav_status)):unavailable;
  const rows=[
    [label('SCHIFFSTYP','VESSEL TYPE','TIPO'),details.ship_type||p.type_name||p.type],
    [label('FLAGGE','FLAG','BANDERA'),p.flag],
    [label('GESCHWINDIGKEIT','SPEED','VELOCIDAD'),Number.isFinite(Number(p.sog))?Number(p.sog).toFixed(1)+' kn':null],
    [label('KURS ÜBER GRUND','COURSE OVER GROUND','RUMBO SOBRE FONDO'),Number.isFinite(Number(p.cog))?Math.round(p.cog)+'°':null],
    [label('BUGRICHTUNG','HEADING','RUMBO DE PROA'),Number.isFinite(Number(p.heading))?Math.round(p.heading)+'°':null],
    [label('NAVIGATIONSSTATUS','NAVIGATION STATUS','ESTADO DE NAVEGACIÓN'),nav],
    [label('LÄNGE','LENGTH','ESLORA'),Number.isFinite(Number(details.length||p.length))?Number(details.length||p.length)+' m':null],
    [label('BREITE','BEAM','MANGA'),Number.isFinite(Number(details.beam||p.beam))?Number(details.beam||p.beam)+' m':null],
    [label('ZIELHAFEN','DESTINATION','DESTINO'),p.destination],
    [label('ANKUNFT (AIS)','ETA','LLEGADA (AIS)'),p.eta],
    [label('LETZTES AIS-SIGNAL','LAST AIS REPORT','ÚLTIMO INFORME AIS'),ageText],
    [label('DATENQUELLE','DATA SOURCE','FUENTE'),p.source]
  ];
  const photoState=String(p.imo||details.imo||details.IMO||p.IMO||'').replace(/[^0-9]/g,'')
    ?label('Schiffsfoto wird gesucht …','Looking up vessel photo …','Buscando foto del buque …')
    :label('Prüfe Schiffsidentifikation …','Checking vessel identification …','Comprobando identificación del buque …');
  const html='<div class="tag">OPEN WATERS AIS · '+label('SCHIFFSVERKEHR','MARITIME TRAFFIC','TRÁFICO MARÍTIMO')+'</div><h3>'+escapeHtml(p.name||baseName)+'</h3><div class="big-value">'+escapeHtml(mmsi)+'</div><div class="ship-photo" id="ship-photo-'+escapeHtml(mmsi)+'"><div class="aircraft-photo-loading">'+photoState+'</div></div><dl>'+rows.map(([k,v])=>'<dt>'+escapeHtml(k)+'</dt><dd>'+val(v)+'</dd>').join('')+'</dl><small class="aircraft-note">'+label('AIS-Positionen können verzögert oder unvollständig sein. Nicht für Navigation oder Sicherheitsentscheidungen verwenden.','AIS positions may be delayed or incomplete. Do not use for navigation or safety decisions.','Las posiciones AIS pueden estar retrasadas o incompletas.')+'</small><a href="https://openwaters.io/ais/" target="_blank" rel="noopener">Open Waters AIS · '+label('Datenquelle öffnen','Open data source','Abrir fuente de datos')+' ↗</a>';
  renderDetails(html);
}
async function showShipDetails(feature){
  const raw=feature.properties||{};
  const mmsi=String(raw.mmsi||feature.id||'');
  if(!/^\d{9}$/.test(mmsi))return;
  selectedShipMmsi=mmsi;
  const baseName=raw.name||(uiLanguageSelect.value==='en'?'Unknown vessel':uiLanguageSelect.value==='es'?'Buque desconocido':'Unbekanntes Schiff');
  let p={...raw};
  // Open the information panel immediately; enrichment must never block the click response.
  renderShipDetails(p,mmsi,baseName);
  let imo=String(p.imo||p.IMO||'').replace(/[^0-9]/g,'');
  if(imo)loadShipPhoto(String(p.name||baseName),mmsi,imo);
  try{
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),9000);
    try{
      const response=await fetch('https://ais.openwaters.io/v1/vessels/'+encodeURIComponent(mmsi),{cache:'no-store',signal:controller.signal});
      if(!response.ok)throw new Error('AIS HTTP '+response.status);
      const data=await response.json();
      const enriched=data.properties||data.vessel||data;
      if(enriched&&typeof enriched==='object')p={...raw,...enriched};
    }finally{clearTimeout(timeout);}
  }catch(error){console.warn('Vessel detail lookup failed:',error);}
  if(selectedShipMmsi!==mmsi)return;
  renderShipDetails(p,mmsi,baseName);
  const particulars=p.particulars||{};
  imo=String(p.imo||particulars.imo||particulars.IMO||p.IMO||'').replace(/[^0-9]/g,'');
  // Always settle the photo area, including missing IMO data and failed AIS lookups.
  loadShipPhoto(String(p.name||baseName),mmsi,imo);
}
function showDetails(feature) {
  const p = feature.properties || {};
  if (p.kind === 'earthquake') {
    const html = `<div class="tag">USGS · ERDBEBEN</div><h3>${escapeHtml(p.place || 'Erdbeben')}</h3><div class="big-value">M ${Number(p.mag).toFixed(1)}</div><dl><dt>TIEFE</dt><dd>${Number(p.depth).toFixed(1)} km</dd><dt>ZEIT</dt><dd>${new Date(p.time).toLocaleString(uiLanguageSelect.value==='en'?'en-US':uiLanguageSelect.value==='es'?'es-ES':'de-DE')}</dd><dt>STATUS</dt><dd>${escapeHtml(p.status || 'Unbekannt')}</dd></dl><a href="${safeUrl(p.url)}" target="_blank" rel="noopener">USGS-Ereignis öffnen ↗</a>`;
    renderDetails(html);
  } else if (p.kind === 'eonet') {
    const kindLabel = p.category === 'wildfires' ? 'WALDBRAND' : 'VULKANISCHE AKTIVITÄT';
    const eventState=p.eventStatus==='closed'?(uiLanguageSelect.value==='en'?'Ended':uiLanguageSelect.value==='es'?'Finalizado':'Beendet'):(uiLanguageSelect.value==='en'?'Active':uiLanguageSelect.value==='es'?'Activo':'Aktiv');
    const html = `<div class="tag">NASA EONET · ${kindLabel}</div><h3>${escapeHtml(p.title || 'Ereignis')}</h3><div class="big-value">${p.category === 'wildfires' ? 'FIRE' : 'VOLCANO'}</div><dl><dt>KATEGORIE</dt><dd>${escapeHtml(p.categoryLabel || kindLabel)}</dd><dt>LETZTE MELDUNG</dt><dd>${escapeHtml(p.date ? new Date(p.date).toLocaleString(uiLanguageSelect.value==='en'?'en-US':uiLanguageSelect.value==='es'?'es-ES':'de-DE') : 'Unbekannt')}</dd><dt>STATUS</dt><dd>${eventState}</dd></dl><a href="${safeUrl(p.url)}" target="_blank" rel="noopener">NASA-Ereignis öffnen ↗</a>`;
    renderDetails(html);
  } else if (p.kind === 'aircraft') {
    const lang=uiLanguageSelect.value;
    const label=(de,en,es)=>lang==='en'?en:lang==='es'?es:de;
    const unavailable=label('Nicht verfügbar','Unavailable','No disponible');
    const altitude=Number.isFinite(p.altitudeM)?(p.altitudeM/1000).toFixed(2)+' km':unavailable;
    const speed=Number.isFinite(p.velocityMs)?Math.round(p.velocityMs*3.6)+' km/h':unavailable;
    const heading=Number.isFinite(p.track)?Math.round(p.track)+'°':unavailable;
    const climb=Number.isFinite(p.verticalRate)?(p.verticalRate>0?'+':'')+(p.verticalRate*60).toFixed(0)+' m/min':unavailable;
    const seen=p.lastContact?new Date(p.lastContact*1000).toLocaleString(lang==='en'?'en-US':lang==='es'?'es-ES':'de-DE'):'—';
    const routeCount=aircraftHistory.get(p.icao24)?.length||0;
    const optional=(v,suffix='')=>v!==null&&v!==undefined&&v!==''?escapeHtml(String(v)+suffix):unavailable;
    const emergency=p.emergency&&p.emergency!=='none'?String(p.emergency):'';
    const html='<div class="aircraft-photo" id="aircraft-photo-'+escapeHtml(p.icao24||'unknown')+'"><div class="aircraft-photo-loading">'+label('Flugzeugfoto wird gesucht …','Looking up aircraft photo …','Buscando foto de la aeronave …')+'</div></div><div class="tag">ADSB.LOL · '+(p.military?label('MILITÄR · GLOBALER FEED','MILITARY · GLOBAL FEED','MILITAR · COBERTURA GLOBAL'):label('LIVE ADS-B','LIVE ADS-B','ADS-B EN DIRECTO'))+'</div><h3>'+escapeHtml((p.callsign||p.icao24||label('Flugzeug','Aircraft','Aeronave')).trim())+'</h3><div class="big-value">'+escapeHtml(p.onGround?label('Am Boden','On ground','En tierra'):label('In der Luft','Airborne','En vuelo'))+'</div><dl><dt>'+label('KENNUNG','ICAO24','ICAO24')+'</dt><dd>'+escapeHtml(p.icao24||'—')+'</dd><dt>'+label('REGISTRIERUNG','REGISTRATION','MATRÍCULA')+'</dt><dd>'+escapeHtml(p.registration||'—')+'</dd><dt>'+label('LAND','COUNTRY','PAÍS')+'</dt><dd>'+escapeHtml(p.country||'—')+'</dd><dt>'+label('FLUGZEUGTYP','AIRCRAFT TYPE','TIPO DE AERONAVE')+'</dt><dd>'+escapeHtml(p.aircraftType||'—')+'</dd><dt>'+label('BETREIBER','OPERATOR','OPERADOR')+'</dt><dd>'+escapeHtml(p.operator||'—')+'</dd><dt>'+label('FLUGHÖHE','ALTITUDE','ALTITUD')+'</dt><dd>'+altitude+'</dd><dt>'+label('GEOMETRISCHE HÖHE','GEOMETRIC ALTITUDE','ALTITUD GEOMÉTRICA')+'</dt><dd>'+optional(p.geometricAltitudeM===null?null:(p.geometricAltitudeM/1000).toFixed(2),' km')+'</dd><dt>'+label('GESCHWINDIGKEIT','SPEED','VELOCIDAD')+'</dt><dd>'+speed+'</dd><dt>'+label('KURSRICHTUNG','HEADING','RUMBO')+'</dt><dd>'+heading+'</dd><dt>'+label('STEIG-/SINKRATE','VERTICAL RATE','TASA VERTICAL')+'</dt><dd>'+climb+'</dd><dt>'+label('SQUAWK','SQUAWK','SQUAWK')+'</dt><dd>'+optional(p.squawk)+'</dd><dt>'+label('NOTFALLSTATUS','EMERGENCY','EMERGENCIA')+'</dt><dd>'+escapeHtml(emergency||unavailable)+'</dd><dt>'+label('MELDUNGEN','MESSAGES','MENSAJES')+'</dt><dd>'+optional(p.messages)+'</dd><dt>'+label('SIGNALSTÄRKE','SIGNAL STRENGTH','SEÑAL')+'</dt><dd>'+optional(p.signalDbfs,' dBFS')+'</dd><dt>'+label('LETZTES SIGNAL','LAST CONTACT','ÚLTIMO CONTACTO')+'</dt><dd>'+escapeHtml(seen)+'</dd><dt>'+label('VERLAUF IN DIESER SITZUNG','SESSION TRACK','RECORRIDO DE SESIÓN')+'</dt><dd>'+routeCount+' '+label('Positionen','positions','posiciones')+'</dd></dl><a href="https://adsb.lol/" target="_blank" rel="noopener">ADSB.lol · '+label('Datenquelle','data source','fuente de datos')+' ↗</a>';
    renderDetails(html); selectedAircraft=p.icao24; renderAircraftTrack(p.icao24); loadAircraftPhoto(p);
  } else if (p.kind === 'iss') {
    const html = `<div class="tag">ORBITAL · LIVE POSITION</div><h3>Internationale Raumstation</h3><div class="big-value">ISS</div><dl><dt>BREITENGRAD</dt><dd>${Number(p.latitude).toFixed(3)}°</dd><dt>LÄNGENGRAD</dt><dd>${Number(p.longitude).toFixed(3)}°</dd><dt>HÖHE</dt><dd>${Number(p.altitude).toFixed(1)} km</dd><dt>GESCHWINDIGKEIT</dt><dd>${Number(p.velocity).toFixed(0)} km/h</dd></dl><a href="https://wheretheiss.at/w/developer" target="_blank" rel="noopener">ISS-Datenquelle öffnen ↗</a>`;
    renderDetails(html);
  }
}
$('close-detail').addEventListener('click', () => $('detail-sheet').classList.remove('is-visible'));
function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function safeUrl(value) { try { const u = new URL(value); return u.protocol === 'https:' ? u.href : '#'; } catch { return '#'; } }

async function loadQuakes() {
  const period = $('quake-period').value;
  const periodLabel = period === 'all_week' ? '7 Tage' : period === 'all_month' ? '30 Tage' : '24 Stunden';
  const loading=weatherLabel('Erdbeben werden geladen …','Loading earthquakes …','Cargando sismos …');
  setStatus(loading);
  try {
    const response = await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/' + period + '.geojson', { cache: 'no-store' });
    if (!response.ok) throw new Error('USGS HTTP ' + response.status);
    const data = await response.json();
    quakeTotalFeatures = data.features.map(feature => ({
      type: 'Feature', geometry: feature.geometry,
      properties: { kind: 'earthquake', mag: feature.properties.mag ?? 0, place: feature.properties.place || 'Erdbeben', depth: feature.geometry.coordinates[2] ?? 0, time: feature.properties.time, url: feature.properties.url, status: feature.properties.status }
    }));
    applyQuakeFilters();
    if($('status').textContent===loading)setStatus(weatherLabel('Globus bereit','Globe ready','Globo listo'));
    $('quake-source-status').textContent = (uiLanguageSelect.value === 'en' ? 'USGS · updated ' : uiLanguageSelect.value === 'es' ? 'USGS · actualizado ' : 'USGS · aktualisiert ') + new Date().toLocaleTimeString();
    stamp();
  } catch (error) {
    $('quake-source-status').textContent = uiLanguageSelect.value === 'en' ? 'Source unavailable' : uiLanguageSelect.value === 'es' ? 'Fuente no disponible' : 'Datenquelle nicht erreichbar';
    setStatus('USGS momentan nicht erreichbar: ' + error.message);
  }
}
function eventPoint(geometry) {
  if (!geometry?.coordinates) return null;
  let coords = geometry.coordinates;
  if (geometry.type === 'Point') return coords;
  if (geometry.type === 'MultiPoint') return coords[0];
  if (geometry.type === 'Polygon') coords = coords[0];
  else if (geometry.type === 'MultiPolygon') coords = coords[0]?.[0];
  else if (geometry.type === 'LineString' || geometry.type === 'MultiLineString') coords = geometry.type === 'LineString' ? coords : coords[0];
  if (!Array.isArray(coords) || !coords.length) return null;
  const valid = coords.filter(c => Array.isArray(c) && Number.isFinite(c[0]) && Number.isFinite(c[1]));
  if (!valid.length) return null;
  return [valid.reduce((sum,c)=>sum+c[0],0)/valid.length, valid.reduce((sum,c)=>sum+c[1],0)/valid.length];
}
async function loadEonetCategory(category) {
  const statusId = category === 'wildfires' ? 'wildfire-status' : 'volcano-status';
  const layerKey = category;
  $(statusId).textContent = uiLanguageSelect.value === 'en' ? 'NASA EONET · loading …' : uiLanguageSelect.value === 'es' ? 'NASA EONET · cargando …' : 'NASA EONET · lade …';
  try {
    const endpoint = new URL('https://eonet.gsfc.nasa.gov/api/v3/events');
    const period=Number($(category==='wildfires'?'wildfire-period':'volcano-period').value||7);
    endpoint.search = new URLSearchParams({ status: 'all', category, days: String(period), limit: '200' });
    const response = await fetch(endpoint, { cache: 'no-store' });
    if (!response.ok) throw new Error('EONET HTTP ' + response.status);
    const data = await response.json();
    const events = (data.events || []).map(event => {
      const geometry = [...(event.geometry || [])].reverse().find(g => eventPoint(g));
      if (!geometry) return null;
      const coords = eventPoint(geometry);
      const categoryInfo = event.categories?.[0] || {};
      return {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: coords },
        properties: { kind: 'eonet', category, title: event.title, categoryLabel: categoryInfo.title || category, date: geometry.date, eventStatus: event.closed ? 'closed' : 'open', url: event.sources?.[0]?.url || 'https://eonet.gsfc.nasa.gov/', eventId: event.id }
      };
    }).filter(Boolean);
    if (category === 'wildfires') wildfireFeatures = events;
    else volcanoFeatures = events;
    syncLayer(layerKey);
    const key=category==='wildfires'?'wildfire':'volcano',lang=uiLanguageSelect.value;
    $(key+'-summary-count').textContent=events.length.toLocaleString(lang==='en'?'en-US':lang==='es'?'es-ES':'de-DE')+' '+(lang==='en'?'events':lang==='es'?'eventos':'Ereignisse');
    $(statusId).textContent=(lang==='en'?'NASA EONET · updated ':lang==='es'?'NASA EONET · actualizado ':'NASA EONET · aktualisiert ')+new Date().toLocaleTimeString();
    renderEventList(key+'-event-list',events,category);
    stamp();
  } catch (error) {
    $(statusId).textContent = uiLanguageSelect.value === 'en' ? 'Source unavailable' : uiLanguageSelect.value === 'es' ? 'Fuente no disponible' : 'Datenquelle nicht erreichbar';
    setStatus('NASA EONET momentan nicht erreichbar: ' + error.message);
  }
}

let weatherFeature = null;
let weatherRequestController = null;
let weatherRequestId = 0;
let weatherPlaceLookupController = null;
const weatherPlaceCache = new Map();
async function resolveWeatherPlace(lat,lon,lang,requestId){
  const key=lat.toFixed(3)+','+lon.toFixed(3)+':'+lang;
  if(weatherPlaceCache.has(key))return weatherPlaceCache.get(key);
  if(weatherPlaceLookupController)weatherPlaceLookupController.abort();
  const controller=new AbortController();
  weatherPlaceLookupController=controller;
  const timeout=setTimeout(()=>controller.abort(),6000);
  try{
    const url=new URL('https://nominatim.openstreetmap.org/reverse');
    url.search=new URLSearchParams({format:'jsonv2',lat:String(lat),lon:String(lon),zoom:'10',addressdetails:'1','accept-language':lang});
    const response=await fetch(url,{cache:'force-cache',signal:controller.signal});
    if(!response.ok)throw new Error('Geocoding HTTP '+response.status);
    const data=await response.json();
    if(requestId!==weatherRequestId)return null;
    const a=data.address||{};
    const place=a.city||a.town||a.village||a.municipality||a.hamlet||a.suburb||a.county||a.state_district;
    if(!place)return null;
    const region=[a.state,a.country].filter(Boolean).filter((v,i,arr)=>arr.indexOf(v)===i&&v!==place).join(' · ');
    const result={name:place,region};
    weatherPlaceCache.set(key,result);
    if(weatherPlaceCache.size>100)weatherPlaceCache.delete(weatherPlaceCache.keys().next().value);
    return result;
  }catch(error){if(error.name!=='AbortError')console.warn('Weather point reverse geocoding unavailable:',error);return null;}
  finally{clearTimeout(timeout);if(weatherPlaceLookupController===controller)weatherPlaceLookupController=null;}
}
function weatherCodeLabel(code,lang=uiLanguageSelect.value){
  const labels={
    0:['Klarer Himmel','Clear sky','Cielo despejado'],1:['Überwiegend klar','Mainly clear','Principalmente despejado'],2:['Teilweise bewölkt','Partly cloudy','Parcialmente nublado'],3:['Bedeckt','Overcast','Cubierto'],
    45:['Nebel','Fog','Niebla'],48:['Nebel mit Reif','Depositing rime fog','Niebla con escarcha'],
    51:['Leichter Nieselregen','Light drizzle','Llovizna ligera'],53:['Mäßiger Nieselregen','Moderate drizzle','Llovizna moderada'],55:['Starker Nieselregen','Dense drizzle','Llovizna intensa'],56:['Gefrierender Nieselregen','Freezing drizzle','Llovizna helada'],57:['Starker gefrierender Nieselregen','Dense freezing drizzle','Llovizna helada intensa'],
    61:['Leichter Regen','Slight rain','Lluvia ligera'],63:['Mäßiger Regen','Moderate rain','Lluvia moderada'],65:['Starker Regen','Heavy rain','Lluvia intensa'],66:['Gefrierender Regen','Freezing rain','Lluvia helada'],67:['Starker gefrierender Regen','Heavy freezing rain','Lluvia helada intensa'],
    71:['Leichter Schneefall','Slight snow fall','Nevada ligera'],73:['Mäßiger Schneefall','Moderate snow fall','Nevada moderada'],75:['Starker Schneefall','Heavy snow fall','Nevada intensa'],77:['Schneegriesel','Snow grains','Granos de nieve'],
    80:['Leichte Regenschauer','Slight rain showers','Chubascos ligeros'],81:['Mäßige Regenschauer','Moderate rain showers','Chubascos moderados'],82:['Heftige Regenschauer','Violent rain showers','Chubascos violentos'],85:['Leichte Schneeschauer','Slight snow showers','Chubascos de nieve ligeros'],86:['Starke Schneeschauer','Heavy snow showers','Chubascos de nieve intensos'],
    95:['Gewitter','Thunderstorm','Tormenta'],96:['Gewitter mit leichtem Hagel','Thunderstorm with slight hail','Tormenta con granizo ligero'],99:['Gewitter mit starkem Hagel','Thunderstorm with heavy hail','Tormenta con granizo intenso']
  };
  return labels[Number(code)]?.[lang==='en'?1:lang==='es'?2:0]||(lang==='en'?'Conditions unavailable':lang==='es'?'Condiciones no disponibles':'Wetterlage nicht verfügbar');
}
function weatherLabel(de,en,es){return uiLanguageSelect.value==='en'?en:uiLanguageSelect.value==='es'?es:de;}
function weatherValue(value,unit,digits=0){return Number.isFinite(Number(value))?Number(value).toFixed(digits)+' '+unit:'—';}
function weatherGlyph(code){const n=Number(code);if(n===0)return '☀';if(n===1||n===2)return '🌤';if(n===3)return '☁';if(n===45||n===48)return '≋';if(n>=51&&n<=67)return '🌧';if(n>=71&&n<=86)return '❄';if(n>=95)return '⛈';return '☁';}
async function loadWeatherAt(lat,lon,label=''){
  // A newer map click supersedes an older request; stale responses must not replace the selected point.
  if(weatherRequestController)weatherRequestController.abort();
  const controller=new AbortController();
  weatherRequestController=controller;
  const requestId=++weatherRequestId;
  const timeout=setTimeout(()=>controller.abort(),12000);
  const lang=uiLanguageSelect.value;
  $('weather-status').textContent=weatherLabel('Open-Meteo · lade Wetterdaten …','Open-Meteo · loading weather …','Open-Meteo · cargando tiempo …');
  try{
    const url=new URL('https://api.open-meteo.com/v1/forecast');
    url.search=new URLSearchParams({latitude:String(lat),longitude:String(lon),current:'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m',daily:'temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset',forecast_days:'1',timezone:'auto',wind_speed_unit:'kmh'});
    const response=await fetch(url,{cache:'no-store',signal:controller.signal});
    if(!response.ok)throw new Error('Open-Meteo HTTP '+response.status);
    const data=await response.json();
    if(requestId!==weatherRequestId)return;
    const c=data.current||{},d=data.daily||{};
    weatherFeature={type:'Feature',geometry:{type:'Point',coordinates:[lon,lat]},properties:{kind:'weather',latitude:lat,longitude:lon,temperature:c.temperature_2m,weatherCode:c.weather_code}};
    if(map.getSource('weather-point'))map.getSource('weather-point').setData({type:'FeatureCollection',features:$('toggle-weather').checked?[weatherFeature]:[]});
    const locale=lang==='en'?'en-US':lang==='es'?'es-ES':'de-DE';
    const updated=c.time?new Date(c.time).toLocaleString(locale):new Date().toLocaleString(locale);
    const coordinateLabel=label||lat.toFixed(4)+'°, '+lon.toFixed(4)+'°';
    $('weather-place').textContent=coordinateLabel;
    $('weather-updated').textContent=updated;
    $('weather-status').textContent=weatherLabel('Open-Meteo · aktualisiert '+new Date().toLocaleTimeString(locale),'Open-Meteo · updated '+new Date().toLocaleTimeString(locale),'Open-Meteo · actualizado '+new Date().toLocaleTimeString(locale));
    const direction=Number.isFinite(Number(c.wind_direction_10m))?Math.round(c.wind_direction_10m)+'°':'—';
    const rows=[
      [weatherLabel('WETTER','CONDITIONS','TIEMPO'),weatherCodeLabel(c.weather_code)],
      [weatherLabel('TEMPERATUR','TEMPERATURE','TEMPERATURA'),weatherValue(c.temperature_2m,'°C',1)],
      [weatherLabel('GEFÜHLT','FEELS LIKE','SENSACIÓN'),weatherValue(c.apparent_temperature,'°C',1)],
      [weatherLabel('LUFTFEUCHTIGKEIT','HUMIDITY','HUMEDAD'),weatherValue(c.relative_humidity_2m,'%')],
      [weatherLabel('WIND','WIND','VIENTO'),weatherValue(c.wind_speed_10m,'km/h')+' · '+direction],
      [weatherLabel('BÖEN','GUSTS','RÁFAGAS'),weatherValue(c.wind_gusts_10m,'km/h')],
      [weatherLabel('NIEDERSCHLAG','PRECIPITATION','PRECIPITACIÓN'),weatherValue(c.precipitation,'mm')],
      [weatherLabel('BEWÖLKUNG','CLOUD COVER','NUBOSIDAD'),weatherValue(c.cloud_cover,'%')],
      [weatherLabel('LUFTDRUCK','PRESSURE','PRESIÓN'),weatherValue(c.pressure_msl,'hPa')],
      [weatherLabel('TAGESHÖCHST','DAILY HIGH','MÁXIMA DIARIA'),weatherValue(d.temperature_2m_max?.[0],'°C',1)],
      [weatherLabel('TAGESTIEFST','DAILY LOW','MÍNIMA DIARIA'),weatherValue(d.temperature_2m_min?.[0],'°C',1)],
      [weatherLabel('REGENWAHRSCHEINLICHKEIT','PRECIPITATION CHANCE','PROBABILIDAD DE LLUVIA'),weatherValue(d.precipitation_probability_max?.[0],'%')]
    ];
    $('weather-readout').innerHTML=rows.map(([k,v])=>'<div><small>'+escapeHtml(k)+'</small><b>'+escapeHtml(v)+'</b></div>').join('');
    const metrics=[[weatherLabel('WIND','WIND','VIENTO'),'↗',weatherValue(c.wind_speed_10m,'km/h')],[weatherLabel('LUFTFEUCHTIGKEIT','HUMIDITY','HUMEDAD'),'◌',weatherValue(c.relative_humidity_2m,'%')],[weatherLabel('NIEDERSCHLAG','PRECIPITATION','PRECIPITACIÓN'),'⌁',weatherValue(c.precipitation,'mm')],[weatherLabel('BEWÖLKUNG','CLOUD COVER','NUBOSIDAD'),'☁',weatherValue(c.cloud_cover,'%')]];
    const html='<article class="weather-service-card"><div class="weather-service-top"><div><span class="weather-eyebrow">OPEN-METEO · '+weatherLabel('WETTER AKTUELL','CURRENT WEATHER','TIEMPO ACTUAL')+'</span><h2 id="weather-card-place">'+escapeHtml(label||weatherLabel('Ausgewählter Kartenpunkt','Selected map point','Punto seleccionado'))+'</h2><small id="weather-card-area" class="weather-location-detail">'+escapeHtml(lat.toFixed(4)+'°, '+lon.toFixed(4)+'°')+'</small><small>'+escapeHtml(updated)+'</small></div><div class="weather-condition-icon">'+weatherGlyph(c.weather_code)+'</div></div><div class="weather-temperature"><strong>'+weatherValue(c.temperature_2m,'°',1)+'</strong><div><b>'+escapeHtml(weatherCodeLabel(c.weather_code))+'</b><small>'+weatherLabel('Gefühlt','Feels like','Sensación')+' '+weatherValue(c.apparent_temperature,'°C',1)+'</small></div></div><div class="weather-day-range"><span>'+weatherLabel('HÖCHST','HIGH','MÁX')+' <b>'+weatherValue(d.temperature_2m_max?.[0],'°',0)+'</b></span><i></i><span>'+weatherLabel('TIEFST','LOW','MÍN')+' <b>'+weatherValue(d.temperature_2m_min?.[0],'°',0)+'</b></span><span class="weather-rain-chance">☂ '+weatherValue(d.precipitation_probability_max?.[0],'%')+'</span></div><div class="weather-service-grid">'+metrics.map(([k,i,v])=>'<div class="weather-service-metric"><span>'+i+'</span><small>'+escapeHtml(k)+'</small><b>'+escapeHtml(v)+'</b></div>').join('')+'</div><div class="weather-extra-grid">'+rows.slice(5,9).map(([k,v])=>'<div><small>'+escapeHtml(k)+'</small><b>'+escapeHtml(v)+'</b></div>').join('')+'</div><footer>'+weatherLabel('Position','Location','Ubicación')+': '+lat.toFixed(4)+'°, '+lon.toFixed(4)+'° · '+weatherLabel('Modellbasierte Werte, keine amtliche Warnung.','Model-based data, not an official alert.','Datos de modelo, no aviso oficial.')+'<a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo ↗</a></footer></article>';
    renderDetails(html);
    // Resolve the nearest named settlement separately; weather values remain tied to the exact clicked coordinates.
    resolveWeatherPlace(lat,lon,lang,requestId).then(place=>{
      if(!place||requestId!==weatherRequestId)return;
      $('weather-place').textContent=place.name;
      // renderDetails creates desktop and mobile copies; update both detail cards.
      document.querySelectorAll('[id="weather-card-place"]').forEach(node=>{node.textContent=place.name;});
      document.querySelectorAll('[id="weather-card-area"]').forEach(node=>{
        node.textContent=place.region||weatherLabel('Nächstgelegener Ort','Nearest settlement','Localidad más cercana');
      });
    });
    stamp();
  }catch(error){
    if(requestId===weatherRequestId){
      $('weather-status').textContent=weatherLabel('Open-Meteo · Daten nicht verfügbar','Open-Meteo · data unavailable','Open-Meteo · datos no disponibles');
      $('weather-readout').innerHTML='<div class="event-empty">'+escapeHtml(error.name==='AbortError'?'Anfrage abgebrochen':error.message)+'</div>';
    }
  }finally{
    clearTimeout(timeout);
    if(requestId===weatherRequestId)weatherRequestController=null;
  }
}
function syncSatelliteInfraredFallback(){
  if(!mapReady)return;
  const satelliteOn=globalSatelliteRequested()&&!!map.getLayer('natural-satellite-layer');
  const cloudsOn=$('toggle-clouds').checked&&!!map.getLayer('cloud-layer');
  if(map.getLayer('natural-satellite-ir-layer'))map.setLayoutProperty('natural-satellite-ir-layer','visibility',satelliteOn&&!cloudsOn?'visible':'none');
  // When both layers are enabled, keep infrared beneath the transparent daytime-visible layer.
  if(satelliteOn&&cloudsOn&&map.getLayer('cloud-layer'))map.moveLayer('cloud-layer','natural-satellite-layer');
}
function setCloudLayer(enabled){
  $('cloud-legend').hidden=!enabled;
  if(!enabled){
    if(map.getLayer('cloud-layer'))map.setLayoutProperty('cloud-layer','visibility','none');
    syncSatelliteInfraredFallback();
    syncLegendPositions();
    return;
  }
  if(!mapReady)return;
  const tile='https://wms.ssec.wisc.edu/tiles/globalir/{z}/{x}/{y}.png';
  if(!map.getSource('cloud-source'))map.addSource('cloud-source',{type:'raster',tiles:[tile],tileSize:256,attribution:'Global infrared satellite composite · Source: SSEC RealEarth, UW-Madison',maxzoom:8});
  if(!map.getLayer('cloud-layer'))map.addLayer({id:'cloud-layer',type:'raster',source:'cloud-source',paint:{'raster-opacity':0.72}},'earthquake-points');
  else map.setLayoutProperty('cloud-layer','visibility','visible');
  $('cloud-status').textContent=weatherLabel('RealEarth · Global Infrared · stündlich','RealEarth · Global Infrared · hourly','RealEarth · infrarrojo global · cada hora');
  syncSatelliteInfraredFallback();
  syncSatWeaveInfraredFallback();
  syncLegendPositions();
}
function setRealEarthLayer(enabled,config){
  $(config.legend).hidden=!enabled;
  if(!enabled){
    if(map.getLayer(config.layer))map.setLayoutProperty(config.layer,'visibility','none');
    syncLegendPositions();
    return;
  }
  if(!mapReady)return;
  const tile='https://wms.ssec.wisc.edu/tiles/'+config.product+'/{z}/{x}/{y}.png';
  if(!map.getSource(config.source))map.addSource(config.source,{type:'raster',tiles:[tile],tileSize:256,attribution:config.attribution,maxzoom:8});
  if(!map.getLayer(config.layer))map.addLayer({id:config.layer,type:'raster',source:config.source,paint:{'raster-opacity':config.opacity}},'earthquake-points');
  else map.setLayoutProperty(config.layer,'visibility','visible');
  $(config.status).textContent=weatherLabel(config.statusText[0],config.statusText[1],config.statusText[2]);
  syncLegendPositions();
}
function setWaterVaporLayer(enabled){
  setRealEarthLayer(enabled,{legend:'water-vapor-legend',source:'water-vapor-source',layer:'water-vapor-layer',product:'globalwv',opacity:0.68,status:'water-vapor-status',statusText:['RealEarth · Wasserdampf · global · stündlich','RealEarth · water vapor · global · hourly','RealEarth · vapor de agua · global · cada hora'],attribution:'Global Water Vapor · University of Wisconsin–Madison SSEC RealEarth'});
}
function setGlobalRainLayer(enabled){
  setRealEarthLayer(enabled,{legend:'global-rain-legend',source:'global-rain-source',layer:'global-rain-layer',product:'c2accum1hr',opacity:0.76,status:'global-rain-status',statusText:['RealEarth · CMORPH2 · Niederschlag letzte Stunde','RealEarth · CMORPH2 · precipitation in the last hour','RealEarth · CMORPH2 · precipitación de la última hora'],attribution:'CMORPH2 1-Hour Precipitation · University of Wisconsin–Madison SSEC RealEarth'});
  // Keep the detailed regional radar above the global satellite estimate when both are enabled.
  if(enabled&&mapReady&&map.getLayer('global-rain-layer')&&map.getLayer('weather-radar-layer'))map.moveLayer('global-rain-layer','weather-radar-layer');
}
function syncSatWeaveInfraredFallback(){
  if(!mapReady||!map.getLayer('satweave-ir-layer'))return;
  const showFallback=$('toggle-satweave').checked&&!globalSatelliteRequested();
  map.setLayoutProperty('satweave-ir-layer','visibility',showFallback?'visible':'none');
}
function globalSatelliteRequested(){
  return $('toggle-natural-satellite').checked || $('toggle-mtg-geocolour').checked;
}
function orderSatelliteLayers(){
  if(!mapReady)return;
  // Keep the shared base below optional imagery, regardless of activation order.
  for(const id of ['satweave-layer','mtg-geocolour-layer']){
    if(map.getLayer(id))map.moveLayer(id,'earthquake-points');
  }
}
function setNaturalSatelliteLayer(enabled){
  $('natural-satellite-legend').hidden=!enabled;
  if(!mapReady)return;
  enabled=globalSatelliteRequested();
  if(!enabled){
    for(const id of ['natural-satellite-layer','natural-satellite-ir-layer'])if(map.getLayer(id))map.setLayoutProperty(id,'visibility','none');
    syncSatWeaveInfraredFallback();
    syncLegendPositions();
    return;
  }
  if(!mapReady)return;
  // Global day/night composite: visible imagery is transparent at night, so global IR
  // remains visible underneath it. This fills the full globe without pretending MTG is global.
  const irTile='https://wms.ssec.wisc.edu/tiles/globalir/{z}/{x}/{y}.png';
  const visibleTile='https://wms.ssec.wisc.edu/tiles/globalvis-tsp/{z}/{x}/{y}.png';
  if(!map.getSource('natural-satellite-ir-source'))map.addSource('natural-satellite-ir-source',{type:'raster',tiles:[irTile],tileSize:256,attribution:'Global Infrared · Source: SSEC RealEarth, UW-Madison',maxzoom:8});
  if(!map.getLayer('natural-satellite-ir-layer'))map.addLayer({id:'natural-satellite-ir-layer',type:'raster',source:'natural-satellite-ir-source',paint:{'raster-opacity':0.62}},'earthquake-points');
  else map.setLayoutProperty('natural-satellite-ir-layer','visibility','visible');
  if(!map.getSource('natural-satellite-source'))map.addSource('natural-satellite-source',{type:'raster',tiles:[visibleTile],tileSize:256,attribution:'Global Visible (transparent night) · Source: SSEC RealEarth, UW-Madison',maxzoom:8});
  if(!map.getLayer('natural-satellite-layer'))map.addLayer({id:'natural-satellite-layer',type:'raster',source:'natural-satellite-source',paint:{'raster-opacity':0.82}},'earthquake-points');
  else map.setLayoutProperty('natural-satellite-layer','visibility','visible');
  $('natural-satellite-status').textContent=weatherLabel('RealEarth · global: Tagesfarben + Infrarot bei Nacht · stündlich','RealEarth · global: daytime visible + infrared at night · hourly','RealEarth · global: color diurno + infrarrojo nocturno · cada hora');
  syncSatelliteInfraredFallback();
  orderSatelliteLayers();
  syncLegendPositions();
}

function setSatWeaveLayer(enabled){
  $('satweave-legend').hidden=!enabled;
  if(!enabled){if(map.getLayer('satweave-layer'))map.setLayoutProperty('satweave-layer','visibility','none');syncSatWeaveInfraredFallback();syncLegendPositions();return;}
  if(!mapReady)return;
  // XYZ raster tiles are used instead of a single image source: MapLibre can
  // reproject these reliably on the globe projection.
  const tileUrl=`${import.meta.env.BASE_URL}satellite/tiles/{z}/{x}/{y}.png`;
  const irTile='https://wms.ssec.wisc.edu/tiles/globalir/{z}/{x}/{y}.png';
  if(!map.getSource('natural-satellite-ir-source'))map.addSource('natural-satellite-ir-source',{type:'raster',tiles:[irTile],tileSize:256,attribution:'Global Infrared · Source: SSEC RealEarth, UW-Madison',maxzoom:8});
  if(!map.getLayer('satweave-ir-layer'))map.addLayer({id:'satweave-ir-layer',type:'raster',source:'natural-satellite-ir-source',paint:{'raster-opacity':0.62}},'earthquake-points');
  if(!map.getSource('satweave-source'))map.addSource('satweave-source',{type:'raster',tiles:[tileUrl],tileSize:256,minzoom:0,maxzoom:4,attribution:'SatWeave · Google Research · CC BY 4.0'});
  if(!map.getLayer('satweave-layer'))map.addLayer({id:'satweave-layer',type:'raster',source:'satweave-source',paint:{'raster-opacity':0.96,'raster-fade-duration':0}},'earthquake-points');
  else map.setLayoutProperty('satweave-layer','visibility','visible');
  syncSatWeaveInfraredFallback();
  orderSatelliteLayers();
  $('satweave-status').textContent=weatherLabel('SatWeave · sichtbares Tageslicht in Graustufen · stündlich','SatWeave · visible daylight in grayscale · hourly','SatWeave · luz visible diurna en escala de grises · cada hora');
  syncLegendPositions();
}
function setMtgGeoColourLayer(enabled){
  $('mtg-geocolour-legend').hidden=!enabled;
  if(!mapReady)return;
  setNaturalSatelliteLayer($('toggle-natural-satellite').checked);
  if(enabled)showImageState();
  if(!enabled){
    if(map.getLayer('mtg-geocolour-layer'))map.setLayoutProperty('mtg-geocolour-layer','visibility','none');
    syncLegendPositions();
    return;
  }
  if(!mapReady)return;
  // Use daytime True Colour, not GeoColour: GeoColour includes a static NASA Black Marble
  // background at night, which obscures the live global RealEarth composite underneath.
  // EUMETSAT's WMS reprojects the regional image to Web Mercator and returns transparent no-data.
  // At night/outside the MTG disk, the global RealEarth imagery remains visible.
  const tile='https://view.eumetsat.int/geoserver/wms?service=WMS&version=1.1.1&request=GetMap&layers=mtg_fd%3Argb_truecolour&styles=&format=image%2Fpng&transparent=true&srs=EPSG%3A3857&bbox={bbox-epsg-3857}&width=256&height=256';
  if(!map.getSource('mtg-geocolour-source'))map.addSource('mtg-geocolour-source',{type:'raster',tiles:[tile],tileSize:256,bounds:[-79,-77,79,77],maxzoom:8,attribution:'True Colour RGB © EUMETSAT'});
  if(!map.getLayer('mtg-geocolour-layer'))map.addLayer({id:'mtg-geocolour-layer',type:'raster',source:'mtg-geocolour-source',paint:{'raster-opacity':1}},'earthquake-points');
  else map.setLayoutProperty('mtg-geocolour-layer','visibility','visible');
  orderSatelliteLayers();
  updateMtgOpacity();
  $('mtg-geocolour-status').textContent=weatherLabel('EUMETSAT · MTG True Colour · Tageslicht · ca. 10 Min.','EUMETSAT · MTG True Colour · daylight · approx. 10 min','EUMETSAT · MTG True Colour · luz diurna · aprox. 10 min');
  syncLegendPositions();
}
async function loadRainRadar(){
  if(!mapReady||!$('toggle-radar').checked)return;
  const lang=uiLanguageSelect.value;
  $('radar-status').textContent=weatherLabel('RainViewer · lade Radar …','RainViewer · loading radar …','RainViewer · cargando radar …');
  try{
    const response=await fetch('https://api.rainviewer.com/public/weather-maps.json',{cache:'no-store',signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw new Error('RainViewer HTTP '+response.status);
    const data=await response.json(),frames=data.radar?.past||[],frame=frames[frames.length-1];
    if(!frame)throw new Error('Keine Radarframes verfügbar');
    const tile=String(data.host).replace(/\/$/,'')+frame.path+'/256/{z}/{x}/{y}/2/1_1.png';
    if(map.getLayer('weather-radar-layer'))map.removeLayer('weather-radar-layer');
    if(map.getSource('weather-radar'))map.removeSource('weather-radar');
    map.addSource('weather-radar',{type:'raster',tiles:[tile],tileSize:256,attribution:'Weather data by RainViewer',maxzoom:7});
    map.addLayer({id:'weather-radar-layer',type:'raster',source:'weather-radar',paint:{'raster-opacity':0.68}},'earthquake-points');
    $('radar-status').textContent=weatherLabel('RainViewer · Radarstand ','RainViewer · radar time ','RainViewer · radar de ')+new Date(frame.time*1000).toLocaleTimeString(lang==='en'?'en-US':lang==='es'?'es-ES':'de-DE');
    stamp();
  }catch(error){$('radar-status').textContent=weatherLabel('RainViewer · Radar nicht verfügbar','RainViewer · radar unavailable','RainViewer · radar no disponible');console.warn('RainViewer radar unavailable:',error);}
}
let dwdWarningFeatures=[];
function warningProp(properties,names){const entries=Object.entries(properties||{}),wanted=names.map(n=>n.toLowerCase());const found=entries.find(([k,v])=>wanted.includes(k.toLowerCase())&&v!==null&&v!==undefined&&String(v).trim()!=='');return found?String(found[1]):'';}
function warningData(feature){const p=feature.properties||{};return {event:warningProp(p,['event','phenomenon','warnereignis','ereignis','type','headline','eventname'])||weatherLabel('Wetterwarnung','Weather warning','Aviso meteorológico'),location:warningProp(p,['areadesc','area_desc','name','gemeinde','gemeindename','kreis','landkreis','gebiet','location','name_gem','name_krs','warncellid'])||weatherLabel('Betroffenes Gebiet siehe Karte','Affected area shown on map','Zona afectada en el mapa'),severity:warningProp(p,['severity','warnstufe','level','stufe'])||'—',description:warningProp(p,['description','beschreibung','text','instruction','hinweis','headline'])||'',onset:warningProp(p,['onset','effective','beginn','start','validfrom'])||'',expires:warningProp(p,['expires','expiry','ende','validto','end'])||''};}
function severityRank(value){const v=String(value).toLowerCase();if(/extreme|extrem|4|violet/.test(v))return 4;if(/severe|schwer|3|red/.test(v))return 3;if(/moderate|mäßig|maessig|2|orange/.test(v))return 2;if(/minor|gering|1|yellow/.test(v))return 1;return 0;}
function renderDwdWarnings(){
 const list=$('warning-event-list');$('warning-summary-count').textContent=String(dwdWarningFeatures.length);
 if(!dwdWarningFeatures.length){list.innerHTML='<div class="event-empty">'+weatherLabel('Der DWD meldet derzeit keine aktiven Warngebiete.','DWD currently reports no active warning areas.','El DWD no informa de zonas de aviso activas.')+'</div>';return;}
 const sorted=dwdWarningFeatures.map((f,index)=>({index,data:warningData(f)})).sort((a,b)=>severityRank(b.data.severity)-severityRank(a.data.severity));
 list.innerHTML=sorted.slice(0,40).map(({index,data})=>'<button class="event-item warning-event-item" data-warning-index="'+index+'"><span><i class="warning-level-dot level-'+severityRank(data.severity)+'"></i><b>'+escapeHtml(data.event)+'</b></span><small>'+escapeHtml(data.location)+' · '+weatherLabel('Warnstufe ','Severity ','Nivel ')+escapeHtml(data.severity)+'</small>'+(data.expires?'<small>'+weatherLabel('Bis ','Until ','Hasta ')+escapeHtml(data.expires)+'</small>':'')+'</button>').join('')+(sorted.length>40?'<small class="event-more">'+(sorted.length-40)+' '+weatherLabel('weitere Warngebiete','more warning areas','zonas de aviso más')+'</small>':'');
}
function warningBounds(feature){const coords=[];const walk=value=>{if(Array.isArray(value)){if(value.length>=2&&typeof value[0]==='number'&&typeof value[1]==='number')coords.push(value);else value.forEach(walk);}};walk(feature.geometry?.coordinates);if(!coords.length)return null;return coords.reduce((b,c)=>[[Math.min(b[0][0],c[0]),Math.min(b[0][1],c[1])],[Math.max(b[1][0],c[0]),Math.max(b[1][1],c[1])]],[[Infinity,Infinity],[-Infinity,-Infinity]]);}
function showDwdWarning(feature){const d=warningData(feature),severity=severityRank(d.severity),bounds=warningBounds(feature);if(bounds)map.fitBounds(bounds,{padding:70,maxZoom:8,duration:1100});const html='<div class="tag">DWD · '+weatherLabel('AMTLICHE WETTERWARNUNG','OFFICIAL WEATHER WARNING','AVISO METEOROLÓGICO OFICIAL')+'</div><article class="warning-detail-card"><div class="warning-detail-heading"><i class="warning-level-dot level-'+severity+'"></i><span>'+escapeHtml(d.severity)+'</span></div><h3>'+escapeHtml(d.event)+'</h3><p class="warning-area">'+escapeHtml(d.location)+'</p>'+(d.description?'<p>'+escapeHtml(d.description)+'</p>':'')+(d.onset?'<div><small>'+weatherLabel('GÜLTIG AB','VALID FROM','VÁLIDO DESDE')+'</small><b>'+escapeHtml(d.onset)+'</b></div>':'')+(d.expires?'<div><small>'+weatherLabel('GÜLTIG BIS','VALID UNTIL','VÁLIDO HASTA')+'</small><b>'+escapeHtml(d.expires)+'</b></div>':'')+'<p class="warning-disclaimer">'+weatherLabel('Bitte die vollständige Meldung des DWD beachten.','Please consult the full DWD alert.','Consulta el aviso completo del DWD.')+'</p><a href="https://www.dwd.de/DE/wetter/warnungen_aktuell/warnungen_aktuell_node.html" target="_blank" rel="noopener">DWD · '+weatherLabel('Warnlage','warning overview','situación de avisos')+' ↗</a></article>';renderDetails(html);}
async function setDwdWarningsLayer(enabled){
 $('warning-insight').hidden=!enabled;$('warning-legend').hidden=!enabled;
 if(!enabled){for(const id of ['dwd-warnings-fill','dwd-warnings-line','dwd-warning-map-layer'])if(map.getLayer(id))map.setLayoutProperty(id,'visibility','none');$('warning-status').textContent=weatherLabel('DWD · Deutschland','DWD · Germany only','DWD · solo Alemania');syncLegendPositions();return;}
 if(!mapReady)return;
 $('warning-status').textContent=weatherLabel('DWD · lade aktive Warnungen …','DWD · loading active warnings …','DWD · cargando avisos activos …');$('warning-source-status').textContent=$('warning-status').textContent;
 try{
  // Show the official warning map immediately; detailed GeoJSON is an enhancement, not a prerequisite.
  if(!map.getSource('dwd-warning-map'))map.addSource('dwd-warning-map',{type:'raster',tiles:['https://maps.dwd.de/geoproxy_warnungen/service/?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=Warnungen_Gemeinden_vereinigt&STYLES=&FORMAT=image/png&TRANSPARENT=true&SRS=EPSG:3857&WIDTH=256&HEIGHT=256&BBOX={bbox-epsg-3857}'],tileSize:256,attribution:'DWD Warnungen · GeoProxy',maxzoom:12});
  if(!map.getLayer('dwd-warning-map-layer'))map.addLayer({id:'dwd-warning-map-layer',type:'raster',source:'dwd-warning-map',paint:{'raster-opacity':0.78}},'earthquake-points');else map.setLayoutProperty('dwd-warning-map-layer','visibility','visible');
  $('warning-status').textContent=weatherLabel('DWD · Warnkarte wird geladen …','DWD · loading warning map …','DWD · cargando mapa de avisos …');
  $('warning-source-status').textContent=weatherLabel('Amtliche DWD-Warnkarte','Official DWD warning map','Mapa oficial de avisos DWD');
  const url=new URL('https://maps.dwd.de/geoserver/dwd/ows');url.search=new URLSearchParams({service:'WFS',version:'2.0.0',request:'GetFeature',typeNames:'dwd:Warnungen_Gemeinden_vereinigt',count:'350',outputFormat:'application/json',srsName:'EPSG:4326',bbox:'5.5,47.0,15.5,55.2,urn:ogc:def:crs:EPSG::4326'});
  let vectorLoaded=false;
  try{
   const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(8000)});if(!response.ok)throw Error('DWD WFS HTTP '+response.status);
   const data=await response.json();dwdWarningFeatures=(data.features||[]).filter(f=>f.geometry);const fc={type:'FeatureCollection',features:dwdWarningFeatures};
   if(!map.getSource('dwd-warning-data'))map.addSource('dwd-warning-data',{type:'geojson',data:fc});else map.getSource('dwd-warning-data').setData(fc);
   if(!map.getLayer('dwd-warnings-fill'))map.addLayer({id:'dwd-warnings-fill',type:'fill',source:'dwd-warning-data',paint:{'fill-color':['match',['get','severity'],'Extreme','#c65be8','Severe','#f05b62','Moderate','#f49a42','Minor','#f2d45a','#f05b62'],'fill-opacity':0.20}},'earthquake-points');else map.setLayoutProperty('dwd-warnings-fill','visibility','visible');
   if(!map.getLayer('dwd-warnings-line'))map.addLayer({id:'dwd-warnings-line',type:'line',source:'dwd-warning-data',paint:{'line-color':'#ff7777','line-width':1.4,'line-opacity':0.9}},'earthquake-points');else map.setLayoutProperty('dwd-warnings-line','visibility','visible');
   renderDwdWarnings();vectorLoaded=true;
  }catch(wfsError){
   console.warn('DWD detail feed unavailable; retaining official GeoProxy map layer:',wfsError);
   $('warning-summary-count').textContent='—';
   $('warning-event-list').innerHTML='<div class="event-empty">'+weatherLabel('Die Warnkarte ist aktiv. Einzelheiten konnten vom DWD-Datendienst gerade nicht geladen werden.','The warning map is active, but detailed alerts are temporarily unavailable from DWD.','El mapa está activo, pero los detalles no están disponibles temporalmente.')+'</div>';
  }
  $('warning-status').textContent=vectorLoaded?weatherLabel('DWD · '+dwdWarningFeatures.length+' aktive Warngebiete','DWD · '+dwdWarningFeatures.length+' active warning areas','DWD · '+dwdWarningFeatures.length+' zonas activas'):weatherLabel('DWD · Warnkarte aktiv · Details derzeit nicht verfügbar','DWD · warning map active · details temporarily unavailable','DWD · mapa de avisos activo · detalles no disponibles');
  $('warning-source-status').textContent=vectorLoaded?weatherLabel('Amtliche DWD-Daten · aktive Warngebiete','Official DWD data · active warning areas','Datos oficiales DWD · zonas activas'):weatherLabel('DWD GeoProxy · Kartenanzeige','DWD GeoProxy · map display','DWD GeoProxy · visualización del mapa');

 }catch(error){$('warning-status').textContent=weatherLabel('DWD · Warnungen nicht abrufbar','DWD · warnings unavailable','DWD · avisos no disponibles');$('warning-source-status').textContent=error.message;$('warning-event-list').innerHTML='<div class="event-empty">'+weatherLabel('Die DWD-Warnmeldungen konnten nicht geladen werden.','DWD alerts could not be loaded.','No se pudieron cargar los avisos DWD.')+'</div>';console.warn('DWD warnings unavailable:',error);}
 syncLegendPositions();
}
map.on('click','dwd-warnings-fill',event=>{const f=event.features?.[0];if(f)showDwdWarning(f);});
map.on('error',event=>{
  if(event.sourceId==='weather-radar')$('radar-status').textContent=weatherLabel('RainViewer · Kacheln nicht erreichbar','RainViewer · tiles unavailable','RainViewer · mosaicos no disponibles');
  if(event.sourceId==='cloud-source')$('cloud-status').textContent=weatherLabel('RealEarth · Satellitenbild nicht erreichbar','RealEarth · satellite imagery unavailable','RealEarth · imagen satelital no disponible');
  if(event.sourceId==='mtg-geocolour-source')$('mtg-geocolour-status').textContent=weatherLabel('EUMETSAT · MTG-Bild derzeit nicht erreichbar','EUMETSAT · MTG imagery currently unavailable','EUMETSAT · imagen MTG no disponible');
  if(event.sourceId==='dwd-warning-map')$('warning-status').textContent=weatherLabel('DWD · Warnkarte nicht erreichbar','DWD · warning map unavailable','DWD · mapa de avisos no disponible');
});
function classifyAircraft(p){
  const type=String(p.aircraftType||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  const operator=String(p.operator||'').toLowerCase();
  const callsign=String(p.callsign||'').toUpperCase().replace(/\s/g,'');
  if(p.military===true)return 'military';
  if(/(HELICOPTER|ROTOR)/i.test(operator))return 'helicopter';
  if(/^(H(?![A-Z0-9]{3}$)|EC[0-9A-Z]{2,3}|AS[0-9A-Z]{2,3}|R44|R66|B06|B407|S76|S92|A139|A169|A189|MD5[0-9]{2})/.test(type))return 'helicopter';
  if(/(CARGO|FREIGHT|LOGISTICS|DHL|UPS|FEDEX|FEDERAL EXPRESS|CARGOLUX|ATLAS AIR|KALITTA|WEST ATLANTIC|ASL AIRLINES)/i.test(operator+' '+callsign))return 'cargo';
  if(/^(DHK|BCS|CLX|GTI|FDX|UPS|ABR|TAY|BOX|ADB|QY|5X|FX)/.test(callsign))return 'cargo';
  if(/^(C172|C152|C182|C206|C208|PA28|PA32|PA34|PA44|SR20|SR22|DA40|DA42|BE[0-9A-Z]{2,3}|PC12|TBM[0-9]{2}|P28[0-9])/.test(type))return 'private';
  if(/^(LJ[0-9A-Z]{2,3}|C25[0-9A-Z]|C56[0-9A-Z]|CL[0-9A-Z]{2,3}|GLF[0-9A-Z]{0,2}|G[0-9A-Z]{3}|FA[0-9A-Z]{2,3}|E55P|E50P|H25[0-9A-Z])/.test(type))return 'private';
  if(/^(A[23][0-9A-Z]{2}|B[37][0-9A-Z]{2,3}|E[0-9]{3}|CRJ[0-9A-Z]{0,2}|AT[0-9]{2}|DH8[0-9A-Z]|BCS[0-9]{2})/.test(type))return 'passenger';
  return 'other';
}
function addAircraftIcon(name,color){
  const canvas=document.createElement('canvas');canvas.width=64;canvas.height=64;
  const ctx=canvas.getContext('2d');ctx.fillStyle=color;ctx.strokeStyle='#07111c';ctx.lineWidth=3;ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(32,3);ctx.lineTo(37,25);ctx.lineTo(59,38);ctx.lineTo(59,44);ctx.lineTo(37,39);ctx.lineTo(36,55);ctx.lineTo(44,60);ctx.lineTo(44,64);ctx.lineTo(32,60);ctx.lineTo(20,64);ctx.lineTo(20,60);ctx.lineTo(28,55);ctx.lineTo(27,39);ctx.lineTo(5,44);ctx.lineTo(5,38);ctx.lineTo(27,25);ctx.closePath();ctx.fill();ctx.stroke();
  map.addImage(name,ctx.getImageData(0,0,64,64),{pixelRatio:2});
}
function renderAircraftList() {
  const box=$('aircraft-event-list'),lang=uiLanguageSelect.value;if(!box)return;
  if(!aircraftFeatures.length){box.innerHTML='<div class="event-empty">'+(lang==='en'?'No aircraft visible in this area':lang==='es'?'No hay aeronaves visibles en esta área':'Keine Flugzeuge in diesem Kartenausschnitt')+'</div>';return;}
  box.innerHTML=aircraftFeatures.slice(0,8).map((f,i)=>{const p=f.properties;const name=(p.callsign||p.icao24||'Aircraft').trim();const altitude=Number.isFinite(p.altitudeM)?(p.altitudeM/1000).toFixed(1)+' km':'—';const state=p.onGround?(lang==='en'?'on ground':lang==='es'?'en tierra':'am Boden'):(lang==='en'?'airborne':lang==='es'?'en vuelo':'in der Luft');return '<button type="button" class="event-item" data-aircraft-index="'+i+'"><span>'+escapeHtml(name)+' · '+escapeHtml(p.country||'')+'</span><small>'+altitude+' · '+state+'</small></button>';}).join('')+(aircraftFeatures.length>8?'<small class="event-more">+'+(aircraftFeatures.length-8)+' '+(lang==='en'?'more aircraft':lang==='es'?'aeronaves más':'weitere Flugzeuge')+'</small>':'');
}
function applyAircraftFilter(){
  // Keep the full regional feed in the source; MapLibre clips points to the visible globe.
  const inView=aircraftTotalFeatures;
  aircraftFeatures=$('aircraft-airborne-only').checked?inView.filter(f=>!f.properties.onGround):inView;
  const source=map.getSource('aircraft');if(source)source.setData({type:'FeatureCollection',features:$('toggle-aircraft').checked?aircraftFeatures:[]});
  const lang=uiLanguageSelect.value;$('aircraft-summary-count').textContent=aircraftFeatures.length.toLocaleString(lang==='en'?'en-US':lang==='es'?'es-ES':'de-DE')+' '+(lang==='en'?'aircraft':lang==='es'?'aeronaves':'Flugzeuge');renderAircraftList();
}
function renderAircraftTrack(id){const points=aircraftHistory.get(id)||[];const features=points.length>1?[{type:'Feature',geometry:{type:'LineString',coordinates:points.map(p=>p.coordinates)},properties:{icao24:id}}]:[];const source=map.getSource('aircraft-track');if(source)source.setData({type:'FeatureCollection',features});}
function renderAircraftTracks(){
  const features=[];
  for(const [id,points] of aircraftHistory.entries()){
    if(points.length>1)features.push({type:'Feature',geometry:{type:'LineString',coordinates:points.map(p=>p.coordinates)},properties:{icao24:id}});
  }
  const source=map.getSource('aircraft-track');if(source)source.setData({type:'FeatureCollection',features});
}
async function loadAircraft(){
  if(!$('toggle-aircraft').checked||aircraftRequestActive||!mapReady)return;
  aircraftRequestActive=true;
  const lang=uiLanguageSelect.value;
  $('aircraft-source-status').textContent=lang==='en'?'ADSB.lol · loading snapshot …':lang==='es'?'ADSB.lol · cargando datos …':'ADSB.lol · lade Flugzeugdaten …';
  try{
    const response=await fetch(import.meta.env.BASE_URL+'aircraft.json?ts='+Date.now(),{cache:'no-store'});
    if(!response.ok)throw new Error('Datendatei HTTP '+response.status);
    const data=await response.json();
    if(!Array.isArray(data.aircraft))throw new Error(data.error||'Ungültiges Datenformat');
    const now=Date.now();
    aircraftTotalFeatures=data.aircraft.filter(x=>Number.isFinite(x.lon)&&Number.isFinite(x.lat)&&x.lon>=-180&&x.lon<=180&&x.lat>=-90&&x.lat<=90).map(x=>{
      const id=String(x.hex||'').toLowerCase();
      const p={kind:'aircraft',icao24:id,callsign:String(x.flight||'').trim(),country:x.country||'',registration:x.registration||'',aircraftType:x.aircraftType||'',operator:x.operator||'',military:x.military===true,emitterCategory:x.emitterCategory||'',aircraftCategory:classifyAircraft({aircraftType:x.aircraftType,operator:x.operator,callsign:String(x.flight||''),military:x.military===true}),lastContact:Number.isFinite(x.lastContact)?x.lastContact:Math.floor(now/1000),altitudeM:Number.isFinite(x.altitudeM)?x.altitudeM:null,geometricAltitudeM:Number.isFinite(x.geometricAltitudeM)?x.geometricAltitudeM:null,onGround:!!x.onGround,velocityMs:Number.isFinite(x.velocityMs)?x.velocityMs:null,track:Number.isFinite(x.track)?x.track:0,trueHeading:x.trueHeading,magneticHeading:x.magneticHeading,verticalRate:Number.isFinite(x.verticalRate)?x.verticalRate:null,squawk:x.squawk||'',emergency:x.emergency||'none',messages:x.messages,signalDbfs:x.signalDbfs,signalType:x.signalType,navModes:x.navModes||[],source:x.source||'ADSB.lol'};
      if(!p.onGround&&id){const history=aircraftHistory.get(id)||[],last=history[history.length-1];if(!last||Math.abs(last.coordinates[0]-x.lon)+Math.abs(last.coordinates[1]-x.lat)>0.015)history.push({coordinates:[x.lon,x.lat],time:now});aircraftHistory.set(id,history.slice(-36));}
      return {type:'Feature',geometry:{type:'Point',coordinates:[x.lon,x.lat]},properties:p};
    });
    if(aircraftHistory.size>1200)aircraftHistory=new Map(Array.from(aircraftHistory.entries()).slice(-900));
    applyAircraftFilter();
    const updated=data.generatedAt?new Date(data.generatedAt).toLocaleTimeString(lang==='en'?'en-US':lang==='es'?'es-ES':'de-DE'):new Date().toLocaleTimeString();
    if(data.error)throw new Error(data.error);
    const militaryCount=aircraftTotalFeatures.filter(f=>f.properties.military).length;
    $('aircraft-source-status').textContent=(lang==='en'?'ADSB.lol · ':lang==='es'?'ADSB.lol · ':'ADSB.lol · Datenstand ')+updated+' · '+aircraftTotalFeatures.length+' '+(lang==='en'?'aircraft':lang==='es'?'aeronaves':'Flugzeuge')+' · '+militaryCount+' '+(lang==='en'?'military worldwide':lang==='es'?'militares globales':'Militär global');
    $('aircraft-status').textContent=lang==='en'?'ADSB.lol · live ADS-B':lang==='es'?'ADSB.lol · ADS-B en directo':'ADSB.lol · Live-ADS-B';
    renderAircraftTracks();
    stamp();
  }catch(error){
    $('aircraft-source-status').textContent=lang==='en'?'ADSB.lol · data unavailable':lang==='es'?'ADSB.lol · datos no disponibles':'ADSB.lol · Daten nicht verfügbar';
    setStatus((lang==='en'?'Aircraft data unavailable: ':lang==='es'?'Datos de vuelo no disponibles: ':'Flugverkehr momentan nicht verfügbar: ')+error.message);
  }finally{aircraftRequestActive=false;}
}

async function loadIss() {
  try {
    const response = await fetch('https://api.wheretheiss.at/v1/satellites/25544', { cache: 'no-store' });
    if (!response.ok) throw new Error('ISS API HTTP ' + response.status);
    const p = await response.json();
    issFeature = { type: 'Feature', geometry: { type: 'Point', coordinates: [p.longitude, p.latitude] }, properties: { kind: 'iss', latitude: p.latitude, longitude: p.longitude, altitude: p.altitude, velocity: p.velocity } };
    if (map.getSource('iss')) map.getSource('iss').setData({ type: 'FeatureCollection', features: $('toggle-iss').checked ? [issFeature] : [] });
    const lang=uiLanguageSelect.value;
    $('iss-source-status').textContent=(lang==='en'?'LIVE · updated ':lang==='es'?'EN VIVO · actualizado ':'LIVE · aktualisiert ')+new Date().toLocaleTimeString();
    $('iss-latitude').textContent=Number(p.latitude).toFixed(3)+'°';
    $('iss-longitude').textContent=Number(p.longitude).toFixed(3)+'°';
    $('iss-altitude').textContent=Number(p.altitude).toFixed(1)+' km';
    $('iss-velocity').textContent=Number(p.velocity).toFixed(0)+' km/h';
    stamp();
  } catch (error) {
    $('iss-source-status').textContent=uiLanguageSelect.value==='en'?'OFFLINE · source unavailable':uiLanguageSelect.value==='es'?'SIN CONEXIÓN · fuente no disponible':'OFFLINE · Datenquelle nicht erreichbar';
    setStatus('ISS-Daten momentan nicht erreichbar');
  }
}
map.on('click', event => {
  if(!$('toggle-weather').checked)return;
  const interactive=['orbital','earthquake-points','wildfire-points','volcano-points','aircraft-points','iss-point','iss-label'];
  if(map.getLayer('ship-points'))interactive.push('ship-points');
  const hits=map.queryRenderedFeatures(event.point,{layers:interactive.filter(id=>map.getLayer(id))});
  if(hits.length)return;
  const [lon,lat]=event.lngLat.toArray();
  loadWeatherAt(lat,lon);
});
map.on('click', 'earthquake-points', event => { const f = event.features?.[0]; if (f) showDetails(f); });
map.on('click', 'wildfire-points', event => { const f = event.features?.[0]; if (f) showDetails(f); });
map.on('click', 'volcano-points', event => { const f = event.features?.[0]; if (f) showDetails(f); });
map.on('mouseenter', 'wildfire-points', () => map.getCanvas().style.cursor = 'pointer');
map.on('mouseleave', 'wildfire-points', () => map.getCanvas().style.cursor = '');
map.on('mouseenter', 'volcano-points', () => map.getCanvas().style.cursor = 'pointer');
map.on('mouseleave', 'volcano-points', () => map.getCanvas().style.cursor = '');
map.on('click', 'aircraft-points', event => {const f=event.features?.[0];if(f)showDetails(f);});
map.on('mouseenter', 'aircraft-points', () => map.getCanvas().style.cursor='pointer');
map.on('mouseleave', 'aircraft-points', () => map.getCanvas().style.cursor='');
map.on('click', 'iss-point', event => { const f = event.features?.[0]; if (f) showDetails(issFeature || f); });
map.on('click', 'iss-label', event => { const f = event.features?.[0]; if (f) showDetails(issFeature || f); });
map.on('mouseenter', 'earthquake-points', () => map.getCanvas().style.cursor = 'pointer');
map.on('mouseleave', 'earthquake-points', () => map.getCanvas().style.cursor = '');
map.on('mouseenter', 'iss-point', () => map.getCanvas().style.cursor = 'pointer');
map.on('mouseleave', 'iss-point', () => map.getCanvas().style.cursor = '');

panelToggle.addEventListener('click', () => {
  const isOpen = sidePanel.classList.toggle('is-open');
  panelToggle.setAttribute('aria-expanded', String(isOpen));
  panelToggle.setAttribute('aria-label', isOpen ? 'Seitenleiste schließen' : 'Seitenleiste öffnen');
  panelToggle.textContent = isOpen ? '×' : '☰';
});
$('toggle-quakes').addEventListener('change', () => syncLayer('earthquakes'));
$('quake-period').addEventListener('change', loadQuakes);
$('quake-min-mag').addEventListener('change', applyQuakeFilters);
$('toggle-iss').addEventListener('change', () => syncLayer('iss'));
$('toggle-aircraft').addEventListener('change',()=>{syncLayer('aircraft');if($('toggle-aircraft').checked)loadAircraft();else{selectedAircraft=null;if(map.getSource('aircraft-track'))map.getSource('aircraft-track').setData({type:'FeatureCollection',features:[]});}});
$('toggle-ships').addEventListener('change',()=>{
  const enabled=$('toggle-ships').checked;
  $('ships-insight').hidden=!enabled;$('ships-legend').hidden=!enabled;
  if(enabled){ensureShipLayer();$('ships-source-status').textContent=uiLanguageSelect.value==='en'?'Open Waters AIS · connecting …':uiLanguageSelect.value==='es'?'Open Waters AIS · conectando …':'Open Waters AIS · verbinde …';}
  else{removeShipLayer();selectedShipMmsi=null;$('ships-source-status').textContent=uiLanguageSelect.value==='en'?'Open Waters AIS · off':uiLanguageSelect.value==='es'?'Open Waters AIS · desactivado':'Open Waters AIS · deaktiviert';}
  syncLegendPositions();
});
$('aircraft-airborne-only').addEventListener('change',applyAircraftFilter);
$('toggle-weather').addEventListener('change', () => {syncLayer('weather');if($('toggle-weather').checked)$('weather-status').textContent=weatherLabel('Open-Meteo · auf einen Kartenpunkt klicken','Open-Meteo · click the map','Open-Meteo · pulsa en el mapa');});
$('toggle-clouds').addEventListener('change',()=>setCloudLayer($('toggle-clouds').checked));
$('toggle-water-vapor').addEventListener('change',()=>setWaterVaporLayer($('toggle-water-vapor').checked));
$('toggle-global-rain').addEventListener('change',()=>setGlobalRainLayer($('toggle-global-rain').checked));
$('toggle-natural-satellite').addEventListener('change',()=>setNaturalSatelliteLayer($('toggle-natural-satellite').checked));
$('toggle-satweave').addEventListener('change',()=>setSatWeaveLayer($('toggle-satweave').checked));
function updateMtgOpacity(){
  const value=$('mtg-opacity').valueAsNumber;
  $('mtg-value').value=value+'%';
  if(mapReady&&map.getLayer('mtg-geocolour-layer'))map.setPaintProperty('mtg-geocolour-layer','raster-opacity',value/100);
}
$('mtg-opacity').addEventListener('input',updateMtgOpacity);
$('toggle-mtg-geocolour').addEventListener('change',()=>setMtgGeoColourLayer($('toggle-mtg-geocolour').checked));
$('toggle-radar').addEventListener('change',()=>{const enabled=$('toggle-radar').checked;$('radar-legend').hidden=!enabled;if(enabled)loadRainRadar();else if(map.getLayer('weather-radar-layer'))map.setLayoutProperty('weather-radar-layer','visibility','none');syncLegendPositions();});
$('toggle-weather-warnings').addEventListener('change',()=>setDwdWarningsLayer($('toggle-weather-warnings').checked));
$('toggle-fires').addEventListener('change', () => syncLayer('wildfires'));
$('toggle-volcanoes').addEventListener('change', () => syncLayer('volcanoes'));
$('wildfire-period').addEventListener('change', () => loadEonetCategory('wildfires'));
$('volcano-period').addEventListener('change', () => loadEonetCategory('volcanoes'));
document.addEventListener('click', event => {
  const warningButton=event.target.closest('[data-warning-index]');
  if(warningButton){const feature=dwdWarningFeatures[Number(warningButton.dataset.warningIndex)];if(feature)showDwdWarning(feature);return;}
  const aircraftButton=event.target.closest('[data-aircraft-index]');
  if(aircraftButton){const feature=aircraftFeatures[Number(aircraftButton.dataset.aircraftIndex)];if(feature){map.flyTo({center:feature.geometry.coordinates,zoom:Math.max(map.getZoom(),5),duration:1200});showDetails(feature);}return;}
  const button=event.target.closest('[data-event-layer]');if(!button)return;
  const key=button.dataset.eventLayer,index=Number(button.dataset.eventIndex);
  const features=key==='earthquakes'?quakeFeatures:key==='wildfires'?wildfireFeatures:volcanoFeatures;
  const feature=features[index];if(!feature)return;
  map.flyTo({center:feature.geometry.coordinates,zoom:Math.max(map.getZoom(),5),duration:1200});
  showDetails(feature);
});
$('home-btn').addEventListener('click', () => map.flyTo({ center:[12,24], zoom:1.15, pitch:0, bearing:0, duration:1200 }));
function updateCompass(){const rotor=$('compass-btn')?.querySelector('.compass-rotor');if(rotor)rotor.style.transform=`rotate(${-map.getBearing()}deg)`;}
map.on('rotate', updateCompass);
$('compass-btn').addEventListener('click', () => map.easeTo({ bearing:0, duration:650 }));
updateCompass();
$('zoom-in').addEventListener('click', () => map.zoomIn({ duration:250 }));
$('zoom-out').addEventListener('click', () => map.zoomOut({ duration:250 }));

$('search-form').addEventListener('submit', async event => {
  event.preventDefault();
  const query = $('search-input').value.trim();
  if (!query) return;
  const normalized = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const q = normalized(query);
  const matchesQuery = value => {
    const candidate = normalized(value);
    if (!candidate || candidate.length < 3 || q.length < 2) return false;
    return candidate === q || (q.length >= 3 && candidate.includes(q));
  };
  const coordinateMatch = query.match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*[,; ]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);
  if (coordinateMatch) {
    const lat = Number(coordinateMatch[1]), lon = Number(coordinateMatch[2]);
    if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
      map.flyTo({ center:[lon,lat], zoom:8, duration:1600 });
      setStatus('Koordinaten: ' + lat.toFixed(4) + ', ' + lon.toFixed(4));
      return;
    }
  }
  const openResult = (feature, zoom=8) => {
    const coords=feature?.geometry?.coordinates;
    if(!Array.isArray(coords)||!Number.isFinite(Number(coords[0]))||!Number.isFinite(Number(coords[1])))return false;
    map.flyTo({center:[Number(coords[0]),Number(coords[1])],zoom,duration:1500});
    return true;
  };
  setStatus('Suche in allen verfügbaren Datenquellen …');
  try {
    if(query.length>=2){
      try{
        const endpoint=new URL('https://ais.openwaters.io/v1/vessels');
        endpoint.search=new URLSearchParams({q:query,kind:'vessel'});
        const response=await fetch(endpoint,{cache:'no-store'});
        if(response.ok){
          const data=await response.json();
          const candidates=(data.features||[]).filter(f=>f.geometry?.type==='Point'&&f.properties?.mmsi);
          // Never substitute an unrelated first result: only accept a ship whose name matches the query.
          const vessel=candidates.find(f=>matchesQuery(f.properties?.name));
          if(vessel){
            $('toggle-ships').checked=true;$('ships-insight').hidden=false;$('ships-legend').hidden=false;
            ensureShipLayer();openResult(vessel,5);await showShipDetails(vessel);
            setStatus('Schiff gefunden: '+(vessel.properties.name||query)+' · Open Waters AIS');return;
          }
        }
      }catch(error){console.warn('AIS name search unavailable:',error);}
    }
    if(/^(iss|international space station|internationale raumstation|estacion espacial internacional)$/.test(q)){
      if(!issFeature)await loadIss();
      if(issFeature&&openResult(issFeature,4)){showDetails(issFeature);setStatus('ISS gefunden · aktuelle Live-Position');return;}
    }
    const eventSets=[
      ...quakeTotalFeatures,
      ...wildfireFeatures,
      ...volcanoFeatures
    ];
    const eventMatch=eventSets.find(feature=>{
      const p=feature.properties||{};
      return [p.place,p.title,p.categoryLabel].some(matchesQuery);
    });
    if(eventMatch){
      const p=eventMatch.properties||{};
      if(p.kind==='earthquake'){$('toggle-quakes').checked=true;syncLayer('earthquakes');}
      else if(p.category==='volcanoes'){$('toggle-volcanoes').checked=true;syncLayer('volcanoes');}
      else{$('toggle-fires').checked=true;syncLayer('wildfires');}
      openResult(eventMatch,6);showDetails(eventMatch);
      setStatus('Ereignis gefunden: '+(p.place||p.title));return;
    }
    const aircraftWasEnabled=$('toggle-aircraft').checked;
    if(!aircraftWasEnabled){$('toggle-aircraft').checked=true;syncLayer('aircraft');}
    if(!aircraftTotalFeatures.length)await loadAircraft();
    const aircraft=aircraftTotalFeatures.find(feature=>{
      const p=feature.properties||{};
      return [p.callsign,p.icao24,p.registration,p.aircraftType,p.operator].some(matchesQuery);
    });
    if(aircraft){
      openResult(aircraft,7);showDetails(aircraft);
      setStatus('Flugzeug gefunden: '+(aircraft.properties.callsign||aircraft.properties.registration||aircraft.properties.icao24));return;
    }
    if(!aircraftWasEnabled){$('toggle-aircraft').checked=false;syncLayer('aircraft');}
    const url = new URL('https://nominatim.openstreetmap.org/search');
    url.search = new URLSearchParams({q:query,format:'jsonv2',limit:'5',addressdetails:'1'});
    const response = await fetch(url,{headers:{'Accept-Language':languageSelect.value}});
    if(!response.ok)throw new Error('Suchdienst HTTP '+response.status);
    const places=await response.json();
    if(!places.length)throw new Error('Kein Treffer in den verfügbaren Datenquellen');
    const place=places.find(p=>/volcano/i.test(String(p.type)+' '+String(p.class)))||places[0];
    const coords=[Number(place.lon),Number(place.lat)];
    map.flyTo({center:coords,zoom:Math.max(7,Math.min(11,Number(place.type==='volcano'?9:8))),duration:1500});
    const label=place.display_name||query;
    const typeLabel=/volcano/i.test(String(place.type)+' '+String(place.class))?'Vulkan / geografisches Objekt':'Geografischer Treffer';
    const html='<div class="tag">OPENSTREETMAP · '+typeLabel.toUpperCase()+'</div><h3>'+escapeHtml(place.name||query)+'</h3><dl><dt>KATEGORIE</dt><dd>'+escapeHtml(place.type||place.class||'Ort')+'</dd><dt>POSITION</dt><dd>'+coords[1].toFixed(4)+'°, '+coords[0].toFixed(4)+'°</dd></dl><small>'+escapeHtml(label)+'</small><p><a href="'+safeUrl('https://www.openstreetmap.org/?mlat='+coords[1]+'&mlon='+coords[0]+'#map=10/'+coords[1]+'/'+coords[0])+'" target="_blank" rel="noopener">OpenStreetMap öffnen ↗</a></p>';
    renderDetails(html);setStatus(typeLabel+': '+label);
  } catch(error) {setStatus('Suche fehlgeschlagen: '+error.message);}
});
setInterval(() => { if (mapReady) loadQuakes(); }, 5 * 60 * 1000);
setInterval(() => { if (mapReady && $('toggle-radar').checked) loadRainRadar(); }, 10 * 60 * 1000);
setInterval(() => {
  if(!mapReady)return;
  for(const sourceId of ['cloud-source','water-vapor-source','global-rain-source','natural-satellite-source','natural-satellite-ir-source']){
    const toggleId={'cloud-source':'toggle-clouds','water-vapor-source':'toggle-water-vapor','global-rain-source':'toggle-global-rain','natural-satellite-source':'toggle-natural-satellite','natural-satellite-ir-source':'toggle-natural-satellite'}[sourceId];
    const active=sourceId==='natural-satellite-ir-source'
      ? (globalSatelliteRequested()||$('toggle-satweave').checked)
      : sourceId==='natural-satellite-source'?globalSatelliteRequested():$(toggleId).checked;
    if(active&&map.getSource(sourceId)){try{map.refreshTiles(sourceId);}catch(error){console.warn('RealEarth imagery refresh unavailable:',sourceId,error);}}
  }
}, 60 * 60 * 1000);
setInterval(() => { if(mapReady&&$('toggle-mtg-geocolour').checked&&map.getSource('mtg-geocolour-source')){try{map.refreshTiles('mtg-geocolour-source');}catch(error){console.warn('MTG GeoColour refresh unavailable:',error);}} }, 10 * 60 * 1000);
setInterval(() => { if (mapReady) loadIss(); }, 15 * 1000);
setInterval(() => { if (mapReady && $('toggle-aircraft').checked) loadAircraft(); }, 5 * 60 * 1000);
map.on('moveend',()=>{if(mapReady&&$('toggle-aircraft').checked)applyAircraftFilter();if(mapReady&&$('toggle-ships').checked)updateShipCount();});
map.on('idle',()=>{if(mapReady&&$('toggle-ships').checked)updateShipCount();});
setInterval(()=>{
  if(!mapReady||!$('toggle-ships').checked||!map.getSource('ships'))return;
  try{map.refreshTiles('ships');}
  catch(error){$('ships-source-status').textContent=uiLanguageSelect.value==='en'?'Open Waters AIS · refresh failed':uiLanguageSelect.value==='es'?'Open Waters AIS · error de actualización':'Open Waters AIS · Aktualisierung fehlgeschlagen';}
},15000);
setInterval(() => { if (mapReady) { loadEonetCategory('wildfires'); loadEonetCategory('volcanoes'); } }, 15 * 60 * 1000);
window.addEventListener('resize', () => { map.resize(); syncLegendPositions(); });

mountOrbits(map,renderDetails,escapeHtml,weatherLabel);
const imageSources=['natural-satellite-ir-source','natural-satellite-source','mtg-geocolour-source'];
const failedImages=new Set();
function showImageState(){
  if(!$('toggle-mtg-geocolour').checked||!mapReady)return;
  const active=imageSources.filter(id=>id!==imageSources[0]||!$('toggle-clouds').checked);
  const loaded=active.every(id=>map.getSource(id)&&map.isSourceLoaded(id));
  $('mtg-load').textContent=active.some(id=>failedImages.has(id))
    ?weatherLabel('Bilddaten teilweise nicht verfügbar','Some imagery unavailable','Faltan imágenes')
    :loaded?weatherLabel('Ladevorgang beendet','Loading complete','Carga finalizada')
    :weatherLabel('Satellitenbilder laden …','Loading imagery …','Cargando imágenes …');
}
map.on('sourcedataloading',e=>{if(imageSources.includes(e.sourceId)){failedImages.delete(e.sourceId);showImageState()}});
map.on('error',e=>{if(imageSources.includes(e.sourceId)){failedImages.add(e.sourceId);showImageState()}});
map.on('idle',showImageState);
uiLanguageSelect.addEventListener('change',showImageState);

// A view stores camera and layer switches only. Never serialize search text or user settings.
const atlas=mountAtlas(map,weatherLabel);
const switches=[...document.querySelectorAll('input[id^="toggle-"],#orbit-toggle')];
function updateViewControls(){
  $('view-count').textContent=switches.filter(el=>el.checked).length+' / '+switches.length;
  $('copy-view').textContent=weatherLabel('Link kopieren','Copy link','Copiar enlace');
  $('view-link').hidden=true;
}
function currentView(){
  const {lng,lat}=map.getCenter().wrap();
  const camera=[lng,lat,map.getZoom(),map.getBearing(),map.getPitch()].map(n=>Number(n.toFixed(5)));
  const layers=switches.filter(el=>el.checked).map(el=>el.id.replace(/^toggle-/,''));
  return location.origin+location.pathname+'#v1/'+camera.join(',')+'/'+layers.join(',')+'/'+$('mtg-opacity').value+'/'+atlas.encode();
}
$('copy-view').onclick=async()=>{
  const url=currentView();
  try{
    await navigator.clipboard.writeText(url);
    $('copy-view').textContent=weatherLabel('Kopiert ✓','Copied ✓','Copiado ✓');
  }catch{
    $('view-link').value=url;
    $('view-link').hidden=false;
    $('view-link').select();
  }
};
function restoreView(){
  updateViewControls();
  if(!mapReady||!location.hash.startsWith('#v1/'))return;
  const [,raw,ids,alpha,theme,showLabels]=location.hash.split('/');
  const nums=raw.split(',').map(Number);
  if(ids===undefined||nums.length!==5||!nums.every(Number.isFinite))return;
  const [lng,lat,zoom,bearing,pitch]=nums;
  if(Math.abs(lng)>180||Math.abs(lat)>90||zoom<0||zoom>24||Math.abs(bearing)>360||pitch<0||pitch>85)return;
  atlas.restore(theme,showLabels);
  map.jumpTo({center:[lng,lat],zoom,bearing,pitch});
  const active=new Set(ids.split(','));
  for(const el of switches){
    const checked=active.has(el.id.replace(/^toggle-/,''));
    if(el.checked===checked)continue;
    el.checked=checked;
    el.dispatchEvent(new Event('change'));
  }
  if(/^\d{1,3}$/.test(alpha)){$('mtg-opacity').value=alpha;updateMtgOpacity()}
  updateViewControls();
}
switches.forEach(el=>el.addEventListener('change',updateViewControls));
uiLanguageSelect.addEventListener('change',updateViewControls);
map.on('load',restoreView);
map.on('movestart',updateViewControls);
window.addEventListener('hashchange',restoreView);
updateViewControls();

import {mountMobile} from './mobile.js';
import {mountEvents} from './events.js';
mountMobile();
mountEvents(map,()=>({earthquakes:quakeFeatures,wildfires:wildfireFeatures,volcanoes:volcanoFeatures}),showDetails,weatherLabel);

// Retain the native checkboxes and insights. Collapsing a category never changes its layers.
const groupStyle=document.createElement('style');
groupStyle.textContent=`
#side-panel>*{flex-shrink:0}
#side-panel .group-hidden{display:none!important}
#side-panel .layer-group-title{display:flex;align-items:center;min-height:44px;margin:3px 0;padding:6px 3px;border-bottom:1px solid #1d3043;cursor:pointer;font-size:11px;letter-spacing:.7px;color:#b1ccdf}
#side-panel .layer-group-title:before{content:'›';font:20px/1 sans-serif;color:#78d5ed;margin:0 12px 0 3px}
#side-panel .layer-group-title[aria-expanded=true]:before{transform:rotate(90deg)}
#side-panel .layer-group-title:after{content:attr(data-count);margin-left:auto;font:12px system-ui;letter-spacing:0;color:#91acbf}
#side-panel .layer-group-title.has-active:after{color:#65dfef}
#side-panel .layer input[type=checkbox]{appearance:none;flex:none;width:30px;height:18px;border:1px solid #436078;border-radius:20px;background:#1a2c3c;position:relative;margin:0;cursor:pointer}
#side-panel .layer input[type=checkbox]:before{content:'';position:absolute;top:2px;left:2px;width:12px;height:12px;background:#a6bbce;border-radius:50%}
#side-panel .layer input[type=checkbox]:checked{background:#176277;border-color:#65d5e7}
#side-panel .layer input[type=checkbox]:checked:before{left:14px;background:#92f2ff}
#side-panel .layer{grid-template-columns:28px minmax(0,1fr) 32px}
#side-panel .section-title{font-size:10px}
#side-panel .layer-count{font-size:11px;white-space:nowrap}
`;
document.head.append(groupStyle);
const headings=[...sidePanel.querySelectorAll('.layer-group-title')];
for(const heading of headings){
  const children=[];
  for(let el=heading.nextElementSibling;el&&!el.matches('.layer-group-title,.section-title');el=el.nextElementSibling)children.push(el);
  const controls=children.flatMap(el=>[...el.querySelectorAll('input[type=checkbox]')]).filter(el=>switches.includes(el));
  const count=()=>{
    const active=controls.filter(el=>el.checked).length;
    heading.dataset.count=active+' / '+controls.length;
    heading.classList.toggle('has-active',active>0);
    $('view-count').textContent=switches.filter(el=>el.checked).length+' / '+switches.length;
  };
  const expand=open=>{
    heading.setAttribute('aria-expanded',String(open));
    children.forEach(el=>el.classList.toggle('group-hidden',!open));
  };
  heading.setAttribute('role','button');heading.tabIndex=0;
  heading.onclick=()=>expand(heading.getAttribute('aria-expanded')!=='true');
  heading.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();heading.click()}};
  controls.forEach(el=>el.addEventListener('change',()=>{count();if(el.checked)expand(true)}));
  count();expand(controls.some(el=>el.checked)&&heading.dataset.i18n!=='space');
  if(heading.dataset.i18n==='space')map.on('load',()=>{if($('orbit-toggle').checked)expand(true)});
  new MutationObserver(count).observe(heading,{childList:true});
}
