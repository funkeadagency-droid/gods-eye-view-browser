const $=id=>document.getElementById(id);
export function mountAtlas(map,t){
  const area=document.createElement('section');
  area.id='atlas-controls';
  area.innerHTML=`<style>
  #atlas-controls{margin:8px 0 14px;padding:10px;border:1px solid #263d51;border-radius:12px;background:#0c1926}
  #atlas-controls header{display:flex;align-items:center;justify-content:space-between;font-size:12px;color:#c5d6e5}
  #atlas-controls label{display:flex;align-items:center;gap:6px;min-height:32px}
  #atlas-controls input{accent-color:#59dae8;width:16px;height:16px}
  #atlas-controls nav{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:6px 0}
  #atlas-controls button{border:1px solid #34485c;background:#132434;border-radius:8px;color:#c4d2df;padding:0 0 6px;font-size:12px;overflow:hidden;cursor:pointer}
  #atlas-controls button[aria-pressed=true]{border-color:#5ce2ec;color:#85eaf8;background:#123346}
  #atlas-controls button:before{content:'';display:block;height:26px;margin-bottom:5px;background:linear-gradient(145deg,#a8d1ff 30%,#e9dfcf 31% 57%,#c9ddbb 58%)}
  #atlas-controls button:nth-child(2):before{background:linear-gradient(145deg,#061629 30%,#305066 31% 57%,#21384c 58%)}
  #atlas-controls button:nth-child(3):before{background:linear-gradient(145deg,#0d3866 30%,#405e3c 31% 57%,#af9362 58%)}
  #atlas-controls small{font-size:11px;line-height:1.4;color:#a6bfd1}
  </style><header><strong></strong><label><input id="atlas-labels" type="checkbox" checked><span></span></label></header>
  <nav><button data-theme="classic"></button><button data-theme="night"></button><button data-theme="earth"></button></nav><small role="status"></small>`;
  $('side-panel').querySelector('.section-title').before(area);
  const buttons=[...area.querySelectorAll('button')],labels=$('atlas-labels');
  let layers=[],theme='classic',failure=false;
  function caption(){
    area.querySelector('strong').textContent=t('Grundkarte','Basemap','Mapa base');
    area.querySelector('span').textContent=t('Ortsnamen','Labels','Nombres');
    const names=[t('Karte','Map','Mapa'),t('Nacht','Night','Noche'),t('Erde','Earth','Tierra')];
    buttons.forEach((b,i)=>{b.textContent=names[i];b.setAttribute('aria-pressed',String(theme===b.dataset.theme))});
    area.querySelector('small').textContent=theme==='earth'?
      (failure?t('NASA teilweise nicht verfügbar','NASA partially unavailable','NASA parcialmente disponible'):t('NASA Blue Marble · statisches Mosaik, kein Livebild','NASA Blue Marble · static mosaic, not live','NASA Blue Marble · mosaico estático, no en vivo')):'OpenFreeMap · OpenStreetMap';
  }
  function apply(){
    caption();
    if(!layers.length)return;
    const dark=theme==='night',earth=theme==='earth';
    if(earth&&!map.getSource('blue-marble')){
      map.addSource('blue-marble',{type:'raster',tileSize:256,maxzoom:8,tiles:['https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg'],attribution:'NASA Earth Observatory · Blue Marble via GIBS'});
      map.addLayer({id:'blue-marble',source:'blue-marble',type:'raster'},layers.find(l=>l.id==='boundary_3')?.id||'earthquake-points');
    }
    if(map.getLayer('blue-marble'))map.setLayoutProperty('blue-marble','visibility',earth?'visible':'none');
    for(const l of layers){
      const paint=(key,val)=>map.setPaintProperty(l.id,key,val??l.paint?.[key]??null);
      if(l.type==='symbol'){
        map.setLayoutProperty(l.id,'visibility',labels.checked?(l.layout?.visibility||'visible'):'none');
        if(l.layout?.['text-field']){
          paint('text-color',dark||earth?'#e1effb':null);
          paint('text-halo-color',dark||earth?'#071524':null);
          paint('text-halo-width',dark||earth?1.3:null);
        }
      }else if(l.type==='background')paint('background-color',dark?'#20364a':null);
      else if(l.type==='fill')paint('fill-color',dark?(/water/.test(l.id)?'#08182b':/park|wood|grass/.test(l.id)?'#16383e':/ice/.test(l.id)?'#496580':'#24394d'):null);
      else if(l.type==='fill-extrusion')paint('fill-extrusion-color',dark?'#364e63':null);
      else if(l.type==='line')paint('line-color',dark?(/boundary/.test(l.id)?'#53758b':/water/.test(l.id)?'#10273e':'#41556a'):earth&&l.id.startsWith('boundary')?'#c3d6e6':null);
    }
  }
  buttons.forEach(b=>b.onclick=()=>{theme=b.dataset.theme;apply()});
  labels.onchange=apply;
  $('ui-language').addEventListener('change',caption);
  map.on('error',e=>{if(e.sourceId==='blue-marble'){failure=true;caption()}});
  map.on('load',()=>{
    layers=map.getStyle().layers.filter(l=>l.source==='openmaptiles'||l.type==='background');
    if(theme!=='classic'||!labels.checked)apply();
  });
  caption();
  return {
    encode:()=>theme+'/' + Number(labels.checked),
    restore:(value,show)=>{
      if(!['classic','night','earth'].includes(value))value='classic';
      if(value===theme&&labels.checked===(show!=='0'))return;
      theme=value;labels.checked=show!=='0';apply();
    }
  };
}
