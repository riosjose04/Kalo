let rData=null;
const rKey=d=>'rutina:'+iso(d);
const rLoad=d=>{try{return new Set(JSON.parse(localStorage.getItem(rKey(d))||'[]'))}catch{return new Set()}};
const rSave=(d,s)=>{try{localStorage.setItem(rKey(d),JSON.stringify([...s]))}catch{}};
const rDay=d=>rData?((rData.excepciones&&rData.excepciones[iso(d)])||rData.dias[KEYS[idx(d)]]||null):null;
const rEx=id=>rData.ejercicios[id]||{nombre:id,grupo:''};
const rGrp=g=>(rData.grupos&&rData.grupos[g])||{emoji:'🏷️',color:'#8a8a8a'};
const ids=e=>e.biserie||[e.ejercicio];
const num=n=>String(n).replace('.',',');
const restSec=t=>{const n=(String(t||'').match(/\d+(\.\d+)?/g)||[]).map(Number);if(!n.length)return 0;return Math.max(...n)*(/min/i.test(t)||!/seg|\bs\b/i.test(t)?60:1)};
const wTxt=x=>{
  if(x.lb!=null){const kg=x.kg!=null?x.kg:Math.round(x.lb*4.5359)/10;return`${num(x.lb)} lb <small>${num(kg)} kg</small>`}
  if(x.kg!=null)return`${num(x.kg)} kg <small>${num(Math.round(x.kg*22.0462)/10)} lb</small>`;
  return x.peso?esc(x.peso):'';
};
const repsTxt=r=>/\d/.test(String(r))?`<b>${esc(String(r).replace('-','–'))} reps</b>`:`<b>${esc(r)}</b>`;
const gchip=g=>{const c=rGrp(g);return`<span class="chip g" style="--g:${c.color}">${c.emoji} ${esc(g)}</span>`};
const mediaKind=u=>/\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(u)||/\/video\//i.test(u)?'v':/\.(gif|png|jpe?g|webp|svg|avif)(\?|#|$)/i.test(u)?'i':'l';

/* Secciones especiales: un día puede traer "secciones" (ids del catálogo o bloques en línea).
   Todo se aplana en una lista; el índice (ei) es la clave estable para guardar lo marcado. */
const rSecs=day=>(day.secciones||[]).map(s=>typeof s==='string'?((rData.secciones&&rData.secciones[s])||{nombre:s,ejercicios:[]}):s);
function rFlat(day){
  const out=[];let ei=0;
  (day.ejercicios||[]).forEach(e=>out.push({e,ei:ei++}));
  rSecs(day).forEach((s,sec)=>(s.ejercicios||[]).forEach(e=>out.push({e,ei:ei++,sec})));
  return out;
}

function rStats(d){
  const day=rDay(d),none={day:null,tot:0,done:0,eff:0,exs:0,pct:0};
  if(!day)return none;
  const flat=rFlat(day);if(!flat.length)return none;
  const s=rLoad(d);let tot=0,done=0,eff=0,exs=0;
  flat.forEach(({e,ei})=>{exs+=ids(e).length;e.series.forEach((x,si)=>{tot++;if(x.tipo==='efectiva')eff++;if(s.has(ei+'-'+si))done++})});
  return{day,tot,done,eff,exs,pct:tot?done/tot:0};
}

function tech(x,open){
  let h='';const u=x.video||x.imagen;
  if(u){
    const k=mediaKind(u),a=open?'src':'data-src';
    h+=k==='v'?`<div class="vid"><video ${a}="${esc(u)}${u.includes('#')?'':'#t=0.001'}" muted loop autoplay playsinline webkit-playsinline disablepictureinpicture disableremoteplayback preload="auto" controlslist="nodownload nofullscreen noremoteplayback noplaybackrate" tabindex="-1" aria-label="Demostración: ${esc(x.nombre)}"></video></div>`
      :k==='i'?`<img alt="Demostración: ${esc(x.nombre)}" ${a}="${esc(u)}" onerror="this.style.display='none'">`
      :`<a class="lnk" href="${esc(u)}" target="_blank" rel="noopener">Ver demostración ↗</a>`;
  }
  if(x.musculos&&x.musculos.length)h+=`<p class="mus"><b>Músculos:</b> ${x.musculos.map(esc).join(', ')}</p>`;
  if(x.instrucciones)h+=`<p class="ins">${esc(x.instrucciones)}</p>`;
  return h;
}

function exHead(id,k){
  const x=rEx(id),g=rGrp(x.grupo),open=openEx.has(k);
  return`<div class="xh" style="--g:${g.color}"><span class="ico g">${g.emoji}</span><div><h2>${esc(x.nombre)}</h2>${x.grupo?gchip(x.grupo):''}</div></div>
  <details data-k="${k}" ${open?'open':''}><summary>ℹ️ Ver técnica</summary><div class="tec">${tech(x,open)}</div></details>`;
}

function setRow(x,ei,si,on){
  const ap=x.tipo==='aproximada',rc=x.rir==null?'':x.rir<=0?0:x.rir<=2?1:x.rir<=4?2:3;
  return`<li><button class="set ${on?'on':''} ${ap?'ap':''}" data-e="${ei}" data-s="${si}" aria-pressed="${on}">
  <span class="chk ${on?'on':''}">${on?'':si+1}</span>
  <span class="sb"><span class="l1">${repsTxt(x.reps)}<span class="w">${wTxt(x)}</span></span>
  <span class="l2"><span class="chip t ${ap?'ap':'ef'}">${ap?'🌡️ Aproximación':'🔥 Efectiva'}</span>${rc!==''?`<span class="chip rir r${rc}">RIR ${x.rir}</span>`:''}${x.descanso?`<span class="chip rest">⏱ ${esc(x.descanso)}</span>`:''}</span>
  ${x.dropset?`<span class="l3">↘️ Drop set · ${repsTxt(x.dropset.reps)} · ${wTxt(x.dropset)}</span>`:''}</span></button></li>`;
}

function guide(){
  const g=rData.guia;if(!g)return'';
  return`<details class="card guia" data-k="guia" ${openEx.has('guia')?'open':''}><summary>📖 Guía rápida para entender tu rutina</summary>
  <h3>RIR · repeticiones en reserva</h3>${(g.rir||[]).map((r,i)=>`<p><span class="chip rir ${['r0','r1','r2','r3'][i]||'r3'}">${esc(r.rango)}</span> ${esc(r.texto)}</p>`).join('')}
  <h3>Tipo de serie</h3>${(g.tipos||[]).map(t=>`<p><span class="chip t ${/aprox/i.test(t.nombre)?'ap':'ef'}">${/aprox/i.test(t.nombre)?'🌡️':'🔥'} ${esc(t.nombre)}</span> ${esc(t.texto)}</p>`).join('')}
  ${g.especiales?`<h3>Técnicas</h3>${g.especiales.map(t=>`<p><b>${esc(t.nombre)}:</b> ${esc(t.texto)}</p>`).join('')}`:''}</details>`;
}

function rSumInner(d){
  const st=rStats(d),day=st.day,pct=Math.round(st.pct*100);
  const gs=[...new Set(rFlat(day).flatMap(({e})=>ids(e).map(id=>rEx(id).grupo)).filter(Boolean))];
  return`<div class="mh"><span class="ico">${day.emoji||'🏋️'}</span><div><h2 class="dn">${esc(day.nombre)}</h2><p>${st.exs} ejercicios · ${st.tot} series · ${st.eff} efectivas</p></div></div>
  <div class="chips">${gs.map(gchip).join('')}</div>
  <div class="track ${pct===100?'full':''}"><div style="width:${pct}%"></div></div>
  <div class="row"><span>${st.done} de ${st.tot} series</span><span>${pct}%</span></div>`;
}

const secHead=s=>`<div class="sech"><span class="ico">${s.emoji||'⭐'}</span><div><h2>${esc(s.nombre)}</h2><p>Sección especial · ${(s.ejercicios||[]).length} ejercicios · ${(s.ejercicios||[]).reduce((n,e)=>n+e.series.length,0)} series</p></div></div>`;

function rRender(d){
  if(!rData)return`<section class="card"><h2>No se pudo cargar la rutina</h2><p class="nota">Revisa que rutina.json exista y tenga un formato válido.</p></section>`;
  const st=rStats(d),day=st.day;
  if(!day)return`<section class="card empty"><div class="em">😴</div><h2>Sin rutina para este día</h2><p class="nota">Descansa, o agrega este día en rutina.json.</p></section>`+guide();
  const s=rLoad(d),secs=rSecs(day);let last=-1;
  let h=`<section class="card sum" id="rsum">${rSumInner(d)}</section>`;
  rFlat(day).forEach(({e,ei,sec})=>{
    if(sec!==undefined&&sec!==last){last=sec;h+=secHead(secs[sec])}
    const xs=ids(e),done=e.series.filter((_,si)=>s.has(ei+'-'+si)).length;
    h+=`<section class="card ex ${done===e.series.length?'fin':''}">${xs.length>1?`<p class="bi">🔗 Bi-serie · alterna los dos ejercicios y descansa al terminar ambos</p>`:''}
    ${xs.map((id,xi)=>exHead(id,ei+'-'+xi)).join('')}<ul class="sets">${e.series.map((x,si)=>setRow(x,ei,si,s.has(ei+'-'+si))).join('')}</ul></section>`;
  });
  return h+guide()+`<button class="reset" data-rreset ${st.done?'':'hidden'}>Reiniciar el día</button>`;
}

/* Marcar una serie actualiza solo lo necesario (no vuelve a dibujar la página),
   así los videos abiertos siguen reproduciéndose sin reiniciarse. */
function rClick(b){
  if(b.dataset.rreset!==undefined){if(confirm('¿Borrar lo marcado de este día?')){rSave(sel,new Set());render()}return true}
  if(b.dataset.e===undefined)return false;
  const s=rLoad(sel),k=b.dataset.e+'-'+b.dataset.s,on=!s.has(k);
  on?s.add(k):s.delete(k);
  if(on){const sec=restSec(rFlat(rDay(sel))[+b.dataset.e].e.series[+b.dataset.s].descanso);if(sec)startRest(sec)}
  rSave(sel,s);
  b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);
  const c=b.querySelector('.chk');c.classList.toggle('on',on);c.textContent=on?'':(+b.dataset.s+1);
  const card=b.closest('.ex');card.classList.toggle('fin',[...card.querySelectorAll('.set')].every(x=>x.classList.contains('on')));
  $('#rsum').innerHTML=rSumInner(sel);
  $('[data-rreset]').hidden=!rStats(sel).done;
  renderWeek();return true;
}
