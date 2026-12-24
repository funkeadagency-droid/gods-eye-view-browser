import {json2satrec, propagate, gstime, eciToGeodetic, degreesLong, degreesLat} from 'satellite.js';

const colors={stations:'#73e5fd',weather:'#ffc568',science:'#cb9aff'};
const $=id=>document.getElementById(id);
const collection=features=>({type:'FeatureCollection',features});
function locate(rec,date){
  const state=propagate(rec,date);
  if(!state?.position)return null;
  const g=eciToGeodetic(state.position,gstime(date));
  if(!Number.isFinite(g.height)||g.height<0)return null;
  return {coordinates:[degreesLong(g.longitude),degreesLat(g.latitude)],km:Math.round(g.height)};
}

export function mountOrbits(map,details,escape,t){
  const toggle=$('orbit-toggle'),box=$('orbit-box'),filter=$('orbit-group'),search=$('orbit-search'),time=$('orbit-time');
  let records=[],chosen=null,timer,loading=false,following=false;
  function labels(){
    $('orbit-title').textContent=t('Satelliten & Bahnen','Satellites & orbits','Satélites y órbitas');
    $('orbit-note').textContent=t('Berechnet · CelesTrak · SGP4','Estimated · CelesTrak · SGP4','Estimación · CelesTrak · SGP4');
    const names=[t('Alle','All','Todos'),t('Stationen','Stations','Estaciones'),t('Wetter','Weather','Tiempo'),t('Forschung','Science','Ciencia')];
    Array.from(filter.options).forEach((o,i)=>o.textContent=names[i]);
    search.placeholder=t('Name oder NORAD-ID','Name or NORAD ID','Nombre o ID NORAD');
    $('orbit-now').textContent=t('Jetzt','Now','Ahora');
    $('orbit-key').textContent=t('Gestrichelt · nächste 90 Min.','Dashed · next 90 min','Discontinua · próximos 90 min');
    const frame=draw();
    if(frame?.current)renderOrbit(frame.current,frame.date);
  }
  function draw(){
    if(!toggle.checked||!records.length||!map.getSource('orbital'))return;
    const date=new Date(Date.now()+Number(time.value)*60000);
    $('orbit-clock').textContent=date.toISOString().slice(5,16).replace('T',' ')+' UTC';
    const points=[],lines=[],query=search.value.trim().toUpperCase();
    for(const obj of records){
      const {id,name,group,rec,epoch}=obj;
      if(filter.value&&filter.value!==group)continue;
      if(query&&!name.toUpperCase().includes(query)&&!id.includes(query))continue;
      if(Math.abs(+date-epoch)>7*86400000)continue;
      const pos=locate(rec,date);
      if(!pos)continue;
      points.push({type:'Feature',geometry:{type:'Point',coordinates:pos.coordinates},properties:{id,name,color:colors[group],km:pos.km,r:id===chosen?7:4}});
      if(id===chosen){
        let segment=[];
        const finish=()=>{if(segment.length>1)lines.push({type:'Feature',geometry:{type:'LineString',coordinates:segment},properties:{}});segment=[]};
        for(let i=0;i<=90;i++){
          const xy=locate(rec,new Date(+date+i*60000))?.coordinates;
          if(!xy){finish();continue}
          if(segment.length&&Math.abs(segment.at(-1)[0]-xy[0])>180)finish();
          segment.push(xy);
        }
        finish();
      }
    }
    map.getSource('orbital').setData(collection(points));
    map.getSource('ground-track').setData(collection(lines));
    $('orbit-count').textContent=points.length+' · '+t('berechnet','estimated','estimados');
    const list=$('orbit-list');
    const html=points.map(({properties:p})=>'<button type="button" class="event-item" data-norad="'+p.id+'" aria-pressed="'+(p.id===chosen)+'"><span style="color:'+p.color+'">● '+escape(p.name)+'</span><small>'+p.id+'</small></button>').join('');
    if(list.dataset.last!==html){list.innerHTML=html;list.dataset.last=html}
    const current=points.find(p=>p.properties.id===chosen);
    document.querySelectorAll('[data-orbit-detail]').forEach(el=>{
      el.hidden=!current||el.dataset.orbitDetail!==chosen;
      if(el.hidden)return;
      const value=stamp(current,date),output=el.querySelector('output');
      if(output.textContent!==value)output.textContent=value;
      el.querySelector('input').value=time.value;
    });
    if(chosen&&!current)deselect();
    return {current,date};

  }
  function stamp(point,date){
    const shift=Number(time.value);
    return point.properties.km+' km · '+date.toISOString().slice(5,16).replace('T',' ')+' UTC'+(shift?' ('+(shift>0?'+':'')+shift+' min)':'');
  }
  const sheet=$('detail-sheet');
  function detach(){
    following=false;
    document.querySelectorAll('[data-orbit-follow]').forEach(button=>{
      button.setAttribute('aria-pressed','false');
      button.textContent=t('Folgen','Follow','Seguir');
    });
  }
  function deselect(){
    detach();
    chosen=null;
    if($('mobile-details').querySelector('[data-orbit-detail]'))sheet.classList.remove('is-visible');
    document.querySelectorAll('[data-orbit-detail]').forEach(el=>el.remove());
  }
  function center(point,duration){
    if(!point||!sheet.classList.contains('is-visible'))return;
    // Leave room for the bottom sheet without changing the map's global padding.
    const bounds=map.getContainer().getBoundingClientRect();
    const overlap=Math.max(0,bounds.bottom-sheet.getBoundingClientRect().top);
    const shift=matchMedia('(max-width:700px)').matches
      ? Math.min(overlap*0.47,bounds.height*0.26,bounds.width*0.27):0;
    map.easeTo({center:point.geometry.coordinates,offset:[0,-shift],duration},{orbitMotion:true});
  }
  function focusOrbit(){
    center(draw()?.current,350);
  }
  function follow(){
    if(following){detach();return}
    following=true;
    document.querySelectorAll('[data-orbit-follow]').forEach(button=>{
      button.setAttribute('aria-pressed','true');
      button.textContent=t('Stoppen','Stop','Detener');
    });
    focusOrbit();
  }
  map.on('movestart',event=>{if(following&&!event.orbitMotion)detach()});
  new MutationObserver(()=>{
    if(!chosen)return;
    if(!sheet.classList.contains('is-visible')||!$('mobile-details').querySelector('[data-orbit-detail]')){
      deselect();draw();
    }
  }).observe(sheet,{attributes:true,attributeFilter:['class'],childList:true,subtree:true});
  if('ResizeObserver' in window)new ResizeObserver(()=>{
    if(chosen&&sheet.classList.contains('is-visible')&&$('mobile-details').querySelector('[data-orbit-detail]'))focusOrbit();
  }).observe(sheet);
  for(const panel of [$('details'),$('mobile-details')]){
    panel.addEventListener('input',e=>{
      if(!e.target.matches('[data-orbit-detail] input')||!toggle.checked)return;
      time.value=e.target.value;focusOrbit();
    });
    panel.addEventListener('click',e=>{
      if(!e.target.matches('[data-orbit-detail] button')||!toggle.checked)return;
      if(e.target.matches('[data-orbit-follow]'))return follow();
      time.value=0;focusOrbit();
    });
  }
  function renderOrbit(point,date){
    const obj=records.find(o=>o.id===chosen);
    const epoch=new Date(obj.epoch).toISOString().slice(0,16).replace('T',' ');
    const group=Array.from(filter.options).find(o=>o.value===obj.group).textContent;
    const caption=t('Berechnete Höhe','Estimated altitude','Altitud estimada');
    const button='height:40px;padding:0 12px;border-radius:9px;color:#90e8ff;border:1px solid #2c536b;background:#123044;font-size:13px';
    const html=`<div data-orbit-detail="${chosen}">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <div style="min-width:0"><div class="tag" style="color:${colors[obj.group]}">${escape(group)} · NORAD ${chosen}</div>
        <h3 style="margin:4px 0;overflow-wrap:anywhere">${escape(obj.name)}</h3></div>
        <button type="button" data-orbit-follow aria-pressed="${following}" style="${button}">${following?t('Stoppen','Stop','Detener'):t('Folgen','Follow','Seguir')}</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:3px 8px;align-items:baseline;color:#a6bfd3;font-size:12px">
        <span>${caption}</span><output style="color:#e4f6ff;font-size:13px;font-variant-numeric:tabular-nums">${stamp(point,date)}</output>
      </div>
      <div style="display:flex;align-items:center;gap:12px;margin:6px 0">
        <input aria-label="−90 / +90 min" type="range" min="-90" max="90" value="${time.value}" step="5" style="flex:1;min-width:0;height:40px;accent-color:#69d7f0">
        <button type="button" style="${button}">${$('orbit-now').textContent}</button>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px;color:#abc2d7;font-size:11px">
        <span>${t('Bahndaten','Orbit epoch','Época orbital')} · ${epoch} UTC</span>
        <a href="https://celestrak.org/satcat/records.php?CATNR=${chosen}" target="_blank" rel="noopener">CelesTrak ↗</a>
      </div>
    </div>`;
    details(html);
  }
  function pick(id){
    if(!toggle.checked)return;
    detach();
    chosen=id;
    const frame=draw();
    if(!frame?.current){deselect();return}
    renderOrbit(frame.current,frame.date);
    center(frame.current,650);
  }
  function refresh(){
    if(document.hidden||!toggle.checked)return;
    const frame=draw();
    if(following)center(frame?.current,600);
  }
  async function sync(){
    box.hidden=!toggle.checked;
    clearInterval(timer);
    if(!map.getLayer('iss-point'))return;
    if(!toggle.checked){
      deselect();
      time.value=0;
      for(const id of ['orbital','ground-track'])map.getSource(id)?.setData(collection([]));
      return;
    }
    if(loading)return;
    if(!records.length){
      loading=true;
      $('orbit-count').textContent='CelesTrak …';
      try{
        const res=await fetch(import.meta.env.BASE_URL+'orbits.json');
        if(!res.ok)throw Error();
        const groups=await res.json(),seen=new Set();
        for(const group of Object.keys(colors))for(const row of groups[group].rows){
          const id=String(row.NORAD_CAT_ID),epoch=Date.parse(row.EPOCH.replace(/Z$/,'')+'Z');
          if(!/^\d+$/.test(id)||seen.has(id)||!Number.isFinite(epoch)||id==='25544')continue;
          try{
            const rec=json2satrec(row);
            if(!locate(rec,new Date(epoch)))continue;
            records.push({id,epoch,name:row.OBJECT_NAME,rec,group});seen.add(id);
          }catch{}
        }
        if(!records.length)throw Error();
        records.sort((a,b)=>a.name.localeCompare(b.name));
      }catch{
        $('orbit-count').textContent=t('Bahndaten fehlen','No orbit data','Sin datos orbitales');return;
      }finally{loading=false}
    }
    if(!toggle.checked)return;
    if(!map.getSource('orbital')){
      for(const id of ['ground-track','orbital'])map.addSource(id,{type:'geojson',data:collection([])});
      map.addLayer({id:'ground-track',type:'line',source:'ground-track',paint:{'line-color':'#75e5ff','line-width':2,'line-dasharray':[3,2]}},'iss-point');
      map.addLayer({id:'orbital',type:'circle',source:'orbital',paint:{'circle-radius':['get','r'],'circle-color':['get','color'],'circle-stroke-width':1.2,'circle-stroke-color':'#0a1c30'}},'iss-point');
      map.on('click','orbital',e=>pick(e.features[0].properties.id));
    }
    draw();
    let tick=0;
    timer=setInterval(()=>{if(++tick%10===0||following)refresh()},1500);
  }
  $('orbit-list').onclick=e=>{const b=e.target.closest('[data-norad]');if(b)pick(b.dataset.norad)};
  filter.onchange=search.oninput=()=>{deselect();draw()};
  document.addEventListener('visibilitychange',refresh);
  time.oninput=focusOrbit;
  $('orbit-now').onclick=()=>{time.value=0;focusOrbit()};
  toggle.onchange=sync;
  $('ui-language').addEventListener('change',labels);
  labels();map.on('load',sync);
}
