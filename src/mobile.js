const styles = `
#detail-sheet.is-visible{background:#0b1725!important}
#sheet-fold{display:none}
@media(max-width:700px){
  #app{--safe-top:env(safe-area-inset-top,0px);--safe-base:env(safe-area-inset-bottom,0px)}
  .topbar{height:calc(58px + var(--safe-top));padding:var(--safe-top) 10px 0;gap:6px}
  .topbar .brand{gap:7px}
  .topbar .brand small{display:none}
  .topbar .brand strong{font-size:clamp(10px,2.95vw,13px);letter-spacing:1px}
  .topbar .language-control{position:relative;display:grid;gap:0}
  .topbar .language-control label{display:block;position:absolute;top:3px;left:8px;pointer-events:none;color:#91b8cb;font-size:9px;font-weight:600;letter-spacing:.5px}
  .topbar .language-control select{width:clamp(80px,23vw,100px);height:44px;max-width:none;padding:12px 0 0 4px;font-size:12px;color:#e3f5ff;border-color:#26394b;border-radius:8px}
  .topbar .search{top:calc(58px + var(--safe-top));height:44px;padding:0 6px 0 13px;gap:7px}
  .search span{font-size:20px;color:#95b9ce}
  .search input{font-size:16px}
  .search input::placeholder{font-size:13px;color:#98acbe}
  .search:focus-within{border-color:#59c9ee}
  .search button{height:36px;border-radius:7px;font-size:10px}
  .workspace{padding-top:44px;height:calc(100dvh - 86px - var(--safe-top) - var(--safe-base))}
  .statusbar{height:calc(28px + var(--safe-base));padding-bottom:var(--safe-base);font-size:9px;letter-spacing:0;color:#9bb2c7}
  .panel{height:auto;top:44px;bottom:0;background:#09121e;padding:12px 13px 22px}
  .panel-toggle{width:44px;height:44px;border-radius:10px;top:55px;left:10px}
  .panel-toggle:has(+ .panel.is-open){top:48px;left:min(82vw,310px);transform:none}
  .panel .panel-heading{font-size:9px;letter-spacing:1px;align-items:center}
  .panel .layer-group-title{font-size:10px;letter-spacing:1px;color:#8eb8cf;margin-top:8px}
  .panel .layer{min-height:48px}
  .panel .layer b{font-size:12px}
  .panel .layer small{font-size:10px;line-height:1.35}
  #detail-sheet.is-visible{display:flex!important;flex-direction:column;max-height:min(39dvh,340px)!important;
    bottom:calc(var(--safe-base) + 32px)!important;overflow:hidden!important;padding:0!important;
    box-shadow:0 8px 30px #0006!important;border-color:#304b63!important;border-radius:16px!important}
  #side-panel.is-open ~ #detail-sheet.is-visible{display:none!important}
  #detail-sheet .sheet-handle{display:none}
  #detail-sheet .sheet-heading{flex:none;gap:4px;padding:5px 7px 5px 14px;margin:0;
    background:#101f30;border-bottom:1px solid #203448;touch-action:none;user-select:none;cursor:pointer}
  #detail-sheet .sheet-heading span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;letter-spacing:1px;color:#9ebbd0;font-size:10px}
  #detail-sheet .sheet-heading button{display:grid;place-items:center;flex:none;width:40px;height:40px;border:0;border-radius:10px;background:#1a3045;font-size:22px;cursor:pointer}
  #detail-sheet #sheet-fold{color:#75d8f6;background:transparent}
  #sheet-fold[aria-expanded=false] svg{transform:rotate(180deg)}
  #mobile-details{min-height:0;overflow:auto;overscroll-behavior:contain;padding:12px 14px 14px;font-size:12px;line-height:1.45;color:#bfd0df;overflow-wrap:anywhere}
  #mobile-details h3{margin:4px 0;font-size:16px}
  #mobile-details p{margin:6px 0}
  #mobile-details a{font-size:12px}
  #detail-sheet.is-minimized #mobile-details{display:none}
  #detail-sheet.is-minimized .sheet-heading span{letter-spacing:.25px;font-size:13px;color:#dcecff}
  @media(prefers-reduced-motion:reduce){#detail-sheet.is-visible,.panel{animation:none;transition:none}}
}
`;

export function mountMobile(){
  const $=id=>document.getElementById(id);
  const css=document.createElement('style');
  css.textContent=styles;
  document.head.append(css);
  const mobile=matchMedia('(max-width:700px)');
  const sheet=$('detail-sheet'),body=$('mobile-details'),head=sheet.querySelector('.sheet-heading');
  const title=head.querySelector('span'),close=$('close-detail'),language=$('ui-language');
  const fold=document.createElement('button');
  fold.type='button';
  fold.id='sheet-fold';
  fold.setAttribute('aria-controls',body.id);
  fold.innerHTML='<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 7l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  head.insertBefore(fold,close);
  const text=(de,en,es)=>({de,en,es})[language.value]||de;
  const search=$('search-input');
  let fullPlaceholder=search.placeholder;
  function compact(on){
    sheet.classList.toggle('is-minimized',on);
    fold.setAttribute('aria-expanded',String(!on));
    fold.setAttribute('aria-label',on?text('Details anzeigen','Show details','Ver detalles'):text('Details einklappen','Collapse details','Contraer detalles'));
    const name=body.querySelector('h3,h2')?.textContent?.trim();
    title.textContent=(on&&name)||(body.querySelector('[data-orbit-detail]')?text('Satellit','Satellite','Satélite'):text('Details','Details','Detalles'));
  }
  function labels(){
    const ui=document.querySelector('label[for="ui-language"]'),map=document.querySelector('label[for="map-language"]');
    ui.textContent=mobile.matches?'APP':text('OBERFLÄCHE','INTERFACE','INTERFAZ');
    map.textContent=mobile.matches?text('KARTE','MAP','MAPA'):text('KARTENSPRACHE','MAP LANGUAGE','IDIOMA DEL MAPA');
    language.setAttribute('aria-label',text('App-Sprache','App language','Idioma de la aplicación'));
    $('map-language').setAttribute('aria-label',text('Kartensprache','Map language','Idioma del mapa'));
    search.placeholder=mobile.matches?text('Ort, Objekt, Koordinaten','Place, object, coordinates','Lugar, objeto, coordenadas'):fullPlaceholder;
    search.setAttribute('aria-label',fullPlaceholder);
    close.setAttribute('aria-label',text('Details schließen','Close details','Cerrar detalles'));
    compact(mobile.matches&&sheet.classList.contains('is-minimized'));
  }
  language.addEventListener('change',()=>{fullPlaceholder=search.placeholder;labels()});
  mobile.addEventListener('change',labels);
  labels();
  new MutationObserver(()=>{body.scrollTop=0;compact(false)}).observe(body,{childList:true});
  let startY,skipUntil=0;
  head.addEventListener('pointerdown',e=>{
    if(!mobile.matches||close.contains(e.target)||!e.isPrimary)return;
    startY=e.clientY;
    head.setPointerCapture(e.pointerId);
  });
  head.addEventListener('pointercancel',()=>{startY=undefined});
  head.addEventListener('pointerup',e=>{
    if(startY===undefined||!e.isPrimary)return;
    const dy=e.clientY-startY;
    startY=undefined;
    if(Math.abs(dy)<25)return;
    skipUntil=performance.now()+350;
    compact(dy>0);
  });
  head.addEventListener('click',e=>{
    if(!mobile.matches||close.contains(e.target)||performance.now()<skipUntil)return;
    compact(!sheet.classList.contains('is-minimized'));
  });
}
