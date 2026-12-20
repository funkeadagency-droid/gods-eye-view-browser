import * as Cesium from 'cesium';
import 'cesium/Build/Cesium/Widgets/widgets.css';
import './style.css';

const app = document.querySelector('#app');
app.innerHTML = `
  <header class="topbar">
    <div class="brand"><span class="brand-mark">◎</span><div><strong>GOD'S EYE VIEW</strong><small>PUBLIC SIGNALS · BROWSER EDITION</small></div></div>
    <form id="search-form" class="search"><span>⌕</span><input id="search-input" placeholder="Ort, Stadt oder Koordinaten suchen" autocomplete="off"><button>SUCHEN</button></form>
    <div class="live"><i></i><span>PUBLIC DATA</span></div>
  </header>
  <main class="workspace">
    <button id="panel-toggle" class="panel-toggle" type="button" aria-expanded="false" aria-label="Seitenleiste öffnen">☰</button>
    <aside class="panel" id="side-panel">
      <div class="panel-heading"><span>GLOBALE ÜBERSICHT</span><span class="muted">01 / 04</span></div>
      <div class="metric-grid">
        <div class="metric"><b id="quake-count">—</b><small>ERDBEBEN · 24H</small></div>
        <div class="metric"><b id="iss-state">—</b><small>ISS-STATUS</small></div>
      </div>
      <div class="section-title">DATENEBENEN</div>
      <label class="layer"><span class="layer-icon quake">✳</span><span><b>Erdbeben</b><small>USGS · letzte 24 Stunden</small></span><input id="toggle-quakes" type="checkbox" checked></label>
      <label class="layer"><span class="layer-icon orbit">⌁</span><span><b>Internationale Raumstation</b><small>ISS · aktuelle Position</small></span><input id="toggle-iss" type="checkbox" checked></label>
      <div class="section-title">AUSGEWÄHLTES OBJEKT</div>
      <div id="details" class="details empty">Wähle einen Marker auf dem Globus aus, um verfügbare Informationen anzuzeigen.</div>
      <div class="panel-footer"><span class="pulse"></span> DATENQUELLEN DIREKT ABGEFRAGT</div>
    </aside>
    <section id="detail-sheet" class="detail-sheet" aria-live="polite"><div class="sheet-handle"></div><div class="sheet-heading"><span>EREIGNISDETAILS</span><button id="close-detail" type="button" aria-label="Details schließen">×</button></div><div id="mobile-details" class="details empty">Wähle ein Ereignis aus.</div></section>
    <section class="map-wrap"><div id="globe"></div><div class="map-tools"><button id="home-btn" title="Zur Weltansicht">⌂</button><button id="zoom-in" title="Vergrößern">＋</button><button id="zoom-out" title="Verkleinern">－</button></div><div class="quake-legend"><strong>ERDBEBEN · MAGNITUDE</strong><span><i class="legend-dot low"></i> Unter M 3</span><span><i class="legend-dot medium"></i> M 3 bis unter M 5</span><span><i class="legend-dot high"></i> M 5 und höher</span></div><div class="map-caption">3D GLOBE <span>·</span> WGS84</div></section>
  </main>
  <footer class="statusbar"><span id="status">Initialisiere Globus …</span><span id="updated">Warte auf Daten</span><span>BUILD 0.1.0</span></footer>
`;

const viewer = new Cesium.Viewer('globe', {
  // Cesium 1.124+ uses baseLayer instead of the deprecated imageryProvider option.
  // Disable the implicit ion basemap and add the public tile layer explicitly below.
  baseLayer: false,
  baseLayerPicker: false, geocoder: false, animation: false, timeline: false,
  sceneModePicker: false, navigationHelpButton: false, homeButton: false,
  fullscreenButton: false, infoBox: false, selectionIndicator: false,
  scene3DOnly: true, shouldAnimate: true
});
// Add the map as an explicit imagery layer. The old Viewer imageryProvider
// option is deprecated and may be ignored by current Cesium versions.
viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({
  url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  maximumLevel: 19,
  credit: '© OpenStreetMap contributors'
}));
viewer.scene.globe.enableLighting = true;
viewer.scene.backgroundColor = Cesium.Color.fromCssColorString('#050a12');
viewer.camera.setView({ destination: Cesium.Cartesian3.fromDegrees(12, 24, 24500000) });
viewer.scene.screenSpaceCameraController.minimumZoomDistance = 150;
viewer.scene.screenSpaceCameraController.maximumZoomDistance = 30000000;

const entities = { quakes: [], iss: null };
const $ = id => document.getElementById(id);
const setStatus = message => { $('status').textContent = message; };
const stamp = () => $('updated').textContent = 'AKTUALISIERT ' + new Date().toLocaleTimeString('de-DE');

function addQuake(feature) {
  const [lon, lat, depth = 0] = feature.geometry.coordinates;
  const mag = feature.properties.mag ?? 0;
  const color = mag >= 5 ? Cesium.Color.fromCssColorString('#ff5d58') : mag >= 3 ? Cesium.Color.fromCssColorString('#ffb454') : Cesium.Color.fromCssColorString('#55d6c2');
  const entity = viewer.entities.add({
    position: Cesium.Cartesian3.fromDegrees(lon, lat, 15000),
    point: { pixelSize: Math.max(6, Math.min(18, 5 + mag * 2)), color, outlineColor: Cesium.Color.WHITE.withAlpha(.8), outlineWidth: 1 },
    properties: { kind: 'earthquake', title: feature.properties.place || 'Erdbeben', magnitude: mag, depth, time: feature.properties.time, url: feature.properties.url, status: feature.properties.status }
  });
  entities.quakes.push(entity);
}

async function loadQuakes() {
  setStatus('Lade USGS-Erdbebendaten …');
  try {
    const response = await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson', { cache: 'no-store' });
    if (!response.ok) throw new Error('USGS HTTP ' + response.status);
    const data = await response.json();
    entities.quakes.forEach(entity => viewer.entities.remove(entity));
    entities.quakes = [];
    data.features.forEach(addQuake);
    $('quake-count').textContent = data.features.length.toLocaleString('de-DE');
    $('toggle-quakes').checked ? entities.quakes.forEach(e => e.show = true) : entities.quakes.forEach(e => e.show = false);
    stamp();
    setStatus('USGS verbunden · ' + data.features.length + ' Ereignisse geladen');
  } catch (error) {
    setStatus('USGS momentan nicht erreichbar: ' + error.message);
  }
}

async function loadIss() {
  try {
    const response = await fetch('https://api.wheretheiss.at/v1/satellites/25544', { cache: 'no-store' });
    if (!response.ok) throw new Error('ISS API HTTP ' + response.status);
    const p = await response.json();
    const position = Cesium.Cartesian3.fromDegrees(p.longitude, p.latitude, (p.altitude || 420) * 1000);
    if (!entities.iss) {
      entities.iss = viewer.entities.add({
        position,
        point: { pixelSize: 12, color: Cesium.Color.fromCssColorString('#66d9ff'), outlineColor: Cesium.Color.WHITE, outlineWidth: 2 },
        label: { text: 'ISS', font: '12px sans-serif', fillColor: Cesium.Color.WHITE, outlineColor: Cesium.Color.BLACK, outlineWidth: 3, style: Cesium.LabelStyle.FILL_AND_OUTLINE, pixelOffset: new Cesium.Cartesian2(0, -18) },
        properties: { kind: 'iss', title: 'Internationale Raumstation', latitude: p.latitude, longitude: p.longitude, altitude: p.altitude, velocity: p.velocity }
      });
    } else {
      entities.iss.position = position;
      entities.iss.properties = new Cesium.PropertyBag({ kind: 'iss', title: 'Internationale Raumstation', latitude: p.latitude, longitude: p.longitude, altitude: p.altitude, velocity: p.velocity });
    }
    entities.iss.show = $('toggle-iss').checked;
    $('iss-state').textContent = 'LIVE';
    stamp();
  } catch (error) {
    $('iss-state').textContent = 'OFFLINE';
    setStatus('ISS-Daten momentan nicht erreichbar');
  }
}

function showDetails(entity) {
  const p = entity.properties;
  if (!p) return;
  const kind = p.kind?.getValue?.() ?? p.kind;
  const get = key => p[key]?.getValue?.() ?? p[key];
  if (kind === 'earthquake') {
    const time = new Date(get('time')).toLocaleString('de-DE');
    const html = `<div class="tag">USGS · ERDBEBEN</div><h3>${escapeHtml(get('title'))}</h3><div class="big-value">M ${Number(get('magnitude')).toFixed(1)}</div><dl><dt>TIEFE</dt><dd>${Number(get('depth')).toFixed(1)} km</dd><dt>ZEIT</dt><dd>${time}</dd><dt>STATUS</dt><dd>${escapeHtml(get('status') || 'Unbekannt')}</dd></dl><a href="${safeUrl(get('url'))}" target="_blank" rel="noopener">USGS-Ereignis öffnen ↗</a>`;
    renderDetails(html);
  } else if (kind === 'iss') {
    const html = `<div class="tag">ORBITAL · LIVE POSITION</div><h3>Internationale Raumstation</h3><div class="big-value">ISS</div><dl><dt>BREITENGRAD</dt><dd>${Number(get('latitude')).toFixed(3)}°</dd><dt>LÄNGENGRAD</dt><dd>${Number(get('longitude')).toFixed(3)}°</dd><dt>HÖHE</dt><dd>${Number(get('altitude')).toFixed(1)} km</dd><dt>GESCHWINDIGKEIT</dt><dd>${Number(get('velocity')).toFixed(0)} km/h</dd></dl>`;
    renderDetails(html);
  }
}
function renderDetails(html) {
  $('details').className = 'details';
  $('details').innerHTML = html;
  $('mobile-details').className = 'details';
  $('mobile-details').innerHTML = html;
  if (window.matchMedia('(max-width: 700px)').matches) {
    $('detail-sheet').classList.add('is-visible');
    if (sidePanel.classList.contains('is-open')) {
      sidePanel.classList.remove('is-open');
      panelToggle.setAttribute('aria-expanded', 'false');
      panelToggle.setAttribute('aria-label', 'Seitenleiste öffnen');
      panelToggle.textContent = '☰';
    }
  }
}
$('close-detail').addEventListener('click', () => $('detail-sheet').classList.remove('is-visible'));

function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function safeUrl(value) { try { const u = new URL(value); return u.protocol === 'https:' ? u.href : '#'; } catch { return '#'; } }

viewer.selectedEntityChanged.addEventListener(entity => { if (entity) showDetails(entity); });
const panelToggle = $('panel-toggle');
const sidePanel = $('side-panel');
panelToggle.addEventListener('click', () => {
  const isOpen = sidePanel.classList.toggle('is-open');
  panelToggle.setAttribute('aria-expanded', String(isOpen));
  panelToggle.setAttribute('aria-label', isOpen ? 'Seitenleiste schließen' : 'Seitenleiste öffnen');
  panelToggle.textContent = isOpen ? '×' : '☰';
  requestAnimationFrame(() => viewer.resize());
});
$('toggle-quakes').addEventListener('change', e => entities.quakes.forEach(entity => entity.show = e.target.checked));
$('toggle-iss').addEventListener('change', e => { if (entities.iss) entities.iss.show = e.target.checked; });
$('home-btn').addEventListener('click', () => viewer.camera.flyTo({ destination: Cesium.Cartesian3.fromDegrees(12, 24, 24500000), duration: 1.2 }));
$('zoom-in').addEventListener('click', () => viewer.camera.zoomIn(viewer.camera.positionCartographic.height * .35));
$('zoom-out').addEventListener('click', () => viewer.camera.zoomOut(viewer.camera.positionCartographic.height * .45));

$('search-form').addEventListener('submit', async event => {
  event.preventDefault();
  const query = $('search-input').value.trim();
  if (!query) return;
  setStatus('Suche Ort …');
  try {
    const url = new URL('https://nominatim.openstreetmap.org/search');
    url.search = new URLSearchParams({ q: query, format: 'jsonv2', limit: '1' });
    const response = await fetch(url, { headers: { 'Accept-Language': 'de' } });
    if (!response.ok) throw new Error('Suchdienst HTTP ' + response.status);
    const [place] = await response.json();
    if (!place) throw new Error('Kein Treffer gefunden');
    viewer.camera.flyTo({ destination: Cesium.Cartesian3.fromDegrees(Number(place.lon), Number(place.lat), 1800000), duration: 1.8 });
    setStatus('Karte zentriert: ' + place.display_name);
  } catch (error) { setStatus('Ortssuche fehlgeschlagen: ' + error.message); }
});

loadQuakes();
loadIss();
setInterval(loadQuakes, 5 * 60 * 1000);
setInterval(loadIss, 15 * 1000);
window.addEventListener('resize', () => viewer.resize());

