// Reuse the filtered datasets already fetched for each layer.
export function mountEvents(map, getData, showDetails, weatherLabel) {
  const $ = id => document.getElementById(id);
  const t = weatherLabel;
  const types = {
    earthquakes: { toggle: 'toggle-quakes', color: '#78ded4', name: ['Erdbeben', 'Earthquakes', 'Terremotos'] },
    wildfires: { toggle: 'toggle-fires', color: '#ffa66b', name: ['Waldbrände', 'Wildfires', 'Incendios'] },
    volcanoes: { toggle: 'toggle-volcanoes', color: '#cfadff', name: ['Vulkane', 'Volcanoes', 'Volcanes'] }
  };
  const host = document.createElement('details');
  host.id = 'nature-feed';
  host.innerHTML = `
    <summary><span id="feed-label"></span><span id="feed-count"></span></summary>
    <div class="feed-body">
      <select id="feed-kind" aria-labelledby="feed-label"></select>
      <p id="feed-caption"></p>
      <div id="feed-results"></div>
      <div class="feed-pages"><button type="button" id="feed-back">←</button>
        <span id="feed-range" aria-live="polite"></span><button type="button" id="feed-next">→</button></div>
    </div>`;
  const css = document.createElement('style');
  css.textContent = `
    #nature-feed{border:1px solid #28465c;border-radius:10px;background:#0c1a29;color:#d9ecf7;margin:5px 0 8px;overflow:hidden;font-size:13px}
    #nature-feed summary{display:flex;align-items:center;gap:8px;padding:0 12px;min-height:44px;cursor:pointer;font-weight:600;list-style:none}
    #nature-feed summary::-webkit-details-marker{display:none}
    #nature-feed summary:after{content:"";width:6px;height:6px;border-right:2px solid #90b1cc;border-bottom:2px solid #90b1cc;transform:rotate(45deg);margin:0 2px 3px}
    #nature-feed[open] summary:after{transform:rotate(225deg);margin-top:5px}
    #feed-count{margin-left:auto;color:#84e4ff;font-variant-numeric:tabular-nums}
    #nature-feed .feed-body{padding:0 10px 8px}
    #feed-kind{width:100%;height:40px;font-size:13px;color:#c7e9fc;background:#10273a;border:1px solid #28465c;border-radius:6px;padding:0 6px}
    #feed-caption,#feed-range{font-size:11px;line-height:1.45;color:#9ebaca;margin:8px 0}
    #feed-results{max-height:min(34dvh,310px);overflow-y:auto;overscroll-behavior:contain}
    #feed-results button{display:block;width:100%;background:transparent;text-align:left;border:0;border-top:1px solid #223747;padding:10px 3px;font:inherit;line-height:1.4;color:#e3effb;cursor:pointer;overflow-wrap:anywhere}
    #feed-results button:hover,#feed-results button:focus-visible{background:#163145}
    #feed-results small{display:block;color:#9bbbd2;font-size:11px;margin-bottom:3px}
    #nature-feed .feed-pages:not([hidden]){display:flex;align-items:center;justify-content:space-between;margin-top:6px}
    #nature-feed .feed-pages button{width:44px;height:40px;background:#163145;color:#86e3ff;font-size:18px;border:0;border-radius:6px;cursor:pointer}
    #nature-feed button:disabled{opacity:.4;cursor:default}
  `;
  document.head.append(css);
  document.querySelector('#side-panel .layer-group-title').before(host);
  const filter = $('feed-kind'), results = $('feed-results');
  const pageSize = 12;
  let page = 0, cached = {}, entries = [];

  function openEvent({kind, feature}) {
    const checkbox = $(types[kind].toggle);
    if (!checkbox.checked) checkbox.click();
    showDetails(feature);
    const sheet = $('detail-sheet');
    const height = map.getContainer().clientHeight;
    const obscured = Math.min(height * 0.6, sheet.offsetHeight);
    map.flyTo({center: feature.geometry.coordinates.slice(0, 2), zoom: 5.3,
      offset: [0, -obscured / 2], duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 950});
    if (!sheet.offsetHeight) $('details').scrollIntoView({block:'nearest'});
  }

  function render() {
    const data = getData();
    const locale = $('ui-language').value;
    $('feed-count').textContent = Object.keys(types).reduce((sum, key) => sum + data[key].length, 0).toLocaleString(locale);
    if (!host.open) return;
    if (Object.keys(types).some(key => cached[key] !== data[key])) {
      entries = [];
      for (const kind of Object.keys(types)) {
        for (const feature of data[kind]) {
          const {time, date} = feature.properties;
          const timestamp = time ?? Date.parse(date);
          if (Number.isFinite(timestamp) && feature.geometry?.coordinates?.slice(0,2).every(Number.isFinite))
            entries.push({kind, feature, timestamp});
        }
      }
      entries.sort((a,b) => b.timestamp - a.timestamp);
      cached = {...data};
    }
    const matches = filter.value ? entries.filter(e => e.kind === filter.value) : entries;
    page = Math.min(page, Math.max(0, Math.ceil(matches.length/pageSize) - 1));
    const start = page * pageSize;
    const fmt = new Intl.DateTimeFormat(locale, {month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
    const rows = matches.slice(start, start+pageSize).map(entry => {
      const {kind,feature,timestamp} = entry;
      const p = feature.properties;
      const button = document.createElement('button');
      button.type = 'button';
      const meta = document.createElement('small');
      meta.style.color = types[kind].color;
      meta.textContent = t(...types[kind].name) + ' · ' + fmt.format(timestamp);
      if (p.eventStatus === 'closed') meta.textContent += ' · ' + t('Beendet','Ended','Finalizado');
      const title = kind === 'earthquakes' ? 'M ' + Number(p.mag).toFixed(1) + ' · ' + p.place : p.title;
      button.append(meta, title || t(...types[kind].name));
      button.onclick = () => openEvent(entry);
      return button;
    });
    results.replaceChildren(...rows);
    if (!rows.length) results.textContent = t('Keine Meldungen geladen','No reports loaded','Sin informes cargados');
    const end = Math.min(start+pageSize,matches.length);
    $('feed-range').textContent = (start+1)+'–'+end+' / '+matches.length;
    $('feed-back').disabled = page===0;
    $('feed-next').disabled = end>=matches.length;
    host.querySelector('.feed-pages').hidden = matches.length<=pageSize;
  }

  function localize() {
    $('feed-label').textContent = t('Ereignisübersicht','Event feed','Resumen de eventos');
    $('feed-caption').textContent = t('Neueste zuerst · Ortszeit deines Geräts · Es gelten die Filter der Ebenen.',
      'Newest first · Device local time · Layer filters apply.',
      'Más recientes primero · Hora del dispositivo · Se aplican los filtros de capa.') + ' USGS · NASA EONET';
    $('feed-back').ariaLabel = t('Zurück','Previous','Anterior');
    $('feed-next').ariaLabel = t('Weiter','Next','Siguiente');
    const previous = filter.value;
    filter.replaceChildren(new Option(t('Alle Kategorien','All categories','Todas las categorías'),''));
    for (const [kind,type] of Object.entries(types)) filter.add(new Option(t(...type.name),kind));
    filter.value = previous;
    render();
  }

  function navigate(to) { page=to; render(); results.scrollTop=0; }
  filter.onchange = () => navigate(0);
  $('feed-back').onclick = () => navigate(page-1);
  $('feed-next').onclick = () => navigate(page+1);
  host.ontoggle = render;
  $('ui-language').addEventListener('change',localize);
  // Existing lists are rewritten by both fetch completion and layer filters.
  const updates = new MutationObserver(() => {
    const data = getData();
    if (Object.keys(types).some(key => cached[key] !== data[key])) render();
  });
  for (const key of ['quake','wildfire','volcano']) updates.observe($(key+'-event-list'),{childList:true});
  localize();
}
