const KEYS=['lunes','martes','miercoles','jueves','viernes','sabado','domingo'];
const LET=['L','M','M','J','V','S','D'];
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const idx=d=>(d.getDay()+6)%7;
const fmt=n=>Math.round(n).toLocaleString('es-CO');
const today=()=>{const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate())};
const openEx=new Set();
let diet,sel=today(),tab='dieta';
try{if(localStorage.getItem('kalo:tab')==='rutina')tab='rutina'}catch{}

/* ---------- Dieta ---------- */
const load=d=>{try{return new Set(JSON.parse(localStorage.getItem('dieta:'+iso(d))||'[]'))}catch{return new Set()}};
const save=(d,s)=>{try{localStorage.setItem('dieta:'+iso(d),JSON.stringify([...s]))}catch{}};
const dayOf=d=>(diet.excepciones&&diet.excepciones[iso(d)])||diet.semana[KEYS[idx(d)]];

function stats(d){
  if(!diet)return{day:null,tot:0,done:0,kcal:0,pct:0};
  const day=dayOf(d),s=load(d);let tot=0,done=0,kcal=0;
  day.comidas.forEach((m,mi)=>{
    const n=m.items.length,c=m.items.filter((_,i)=>s.has(mi+'-'+i)).length;
    tot+=n;done+=c;if(n&&m.kcal)kcal+=m.kcal*c/n;
  });
  return{day,tot,done,kcal,pct:tot?done/tot:0};
}

function dietaHtml(){
  if(!diet)return'<section class="card"><h2>No se pudo cargar la dieta</h2><p class="nota">Revisa que diet.json exista y tenga un formato válido. Si abriste index.html directo desde el disco, publícalo en GitHub Pages o usa un servidor local.</p></section>';
  const st=stats(sel),{day}=st,s=load(sel),pct=Math.round(st.pct*100);
  let h=`<section class="card sum"><div class="big">${fmt(st.kcal)} <small>/ ${fmt(day.kcal)} kcal</small></div>
  <div class="track ${pct===100?'full':''}"><div style="width:${pct}%"></div></div>
  <div class="row"><span>${st.done} de ${st.tot} alimentos</span><span>${pct}%</span></div></section>`;
  day.comidas.forEach((m,mi)=>{
    const n=m.items.length,c=m.items.filter((_,i)=>s.has(mi+'-'+i)).length;
    const sub=!n?'Sin comida':m.max?`Máx. ${fmt(m.kcal)} kcal`:m.kcal?`${m.aprox?'≈ ':''}${fmt(m.kcal)} kcal`:'Libre';
    const state=c===n&&n?'on':c?'half':'';
    h+=`<section class="card meal ${n?'':'off'}"><div class="mh"><span class="ico">${m.icono||'🍽️'}</span><div><h2>${esc(m.nombre)}</h2><p>${sub}</p></div>
    ${n?`<button class="chk ${state}" data-all="${mi}" aria-label="Marcar ${esc(m.nombre)}"></button>`:''}</div>
    ${n?`<ul>${m.items.map((t,i)=>{const on=s.has(mi+'-'+i);return`<li><button class="it ${on?'done':''}" data-m="${mi}" data-i="${i}" aria-pressed="${on}"><span>${esc(t)}</span><span class="chk ${on?'on':''}"></span></button></li>`}).join('')}</ul>`:''}
    ${m.nota?`<p class="nota">${esc(m.nota)}</p>`:''}</section>`;
  });
  if(day.nota||diet.nota)h+=`<p class="foot">${esc(day.nota||diet.nota)}</p>`;
  if(st.done)h+=`<button class="reset" data-reset>Reiniciar el día</button>`;
  return h;
}

function dietaClick(b){
  const s=load(sel);
  if(b.dataset.reset!==undefined){if(confirm('¿Borrar lo marcado de este día?')){save(sel,new Set());render()}return}
  if(b.dataset.all!==undefined){
    const mi=+b.dataset.all,keys=dayOf(sel).comidas[mi].items.map((_,i)=>mi+'-'+i);
    keys.every(k=>s.has(k))?keys.forEach(k=>s.delete(k)):keys.forEach(k=>s.add(k));
  }else if(b.dataset.m!==undefined){
    const k=b.dataset.m+'-'+b.dataset.i;s.has(k)?s.delete(k):s.add(k);
  }else return;
  save(sel,s);keepScroll();
}

/* ---------- Cabecera y navegación ---------- */
function renderWeek(){
  const mon=addDays(sel,-idx(sel)),t=iso(today());
  $('#semana').innerHTML=Array.from({length:7},(_,i)=>{
    const d=addDays(mon,i),p=(tab==='rutina'?rStats(d):stats(d)).pct;
    const cls=[iso(d)===iso(sel)&&'sel',iso(d)===t&&'hoy',p>=1?'f':p>0?'p':''].filter(Boolean).join(' ');
    return`<button class="${cls}" data-d="${iso(d)}" aria-label="${d.toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long'})}"><span>${LET[i]}</span><b>${d.getDate()}</b><i></i></button>`;
  }).join('');
}

function render(){
  const isToday=iso(sel)===iso(today());
  $('#dia').textContent=isToday?'Hoy':sel.toLocaleDateString('es-CO',{weekday:'long'});
  $('#fecha').textContent=sel.toLocaleDateString('es-CO',{day:'numeric',month:'long',year:'numeric'});
  $('#hoy').hidden=isToday;
  renderWeek();
  $('#app').innerHTML=tab==='rutina'?rRender(sel):dietaHtml();
  document.querySelectorAll('#app video[src]').forEach(playVid);
  document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('act',b.dataset.tab===tab));
}
const keepScroll=()=>{const y=scrollY;render();scrollTo(0,y)};
function go(d,top=true){sel=d;openEx.clear();render();if(top)scrollTo({top:0})}

/* ---------- Video de demostración: en bucle, mudo, sin controles ---------- */
function playVid(v){v.muted=true;v.defaultMuted=true;const p=v.play();if(p&&p.catch)p.catch(()=>{})}

/* ---------- Temporizador de descanso ---------- */
let rt=null;
function stopRest(){if(rt){clearInterval(rt.iv);clearTimeout(rt.iv)}rt=null;$('#rest').hidden=true;$('#rest').classList.remove('fin')}
function startRest(sec){
  if(rt)clearInterval(rt.iv);
  rt={end:Date.now()+sec*1000,sec,fin:false};$('#rest').classList.remove('fin');
  rt.iv=setInterval(tickRest,250);tickRest();
}
function tickRest(){
  if(!rt)return;
  const el=$('#rest'),left=Math.ceil((rt.end-Date.now())/1000);el.hidden=false;
  if(left<=0){
    clearInterval(rt.iv);rt.fin=true;el.classList.add('fin');
    el.querySelector('.t').textContent='¡A darle! 💪';el.querySelector('i').style.width='100%';
    if(navigator.vibrate)navigator.vibrate([200,100,200]);
    rt.iv=setTimeout(stopRest,10000);return;
  }
  el.querySelector('.t').textContent=`⏱ ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`;
  el.querySelector('i').style.width=Math.min(100,100*(1-left/rt.sec))+'%';
}
function restBtn(v){
  if(v==='x')return stopRest();
  const n=+v;
  if(!rt||rt.fin){if(n>0)startRest(n);return}
  rt.end+=n*1000;rt.sec=Math.max(10,rt.sec+n);tickRest();
}

/* ---------- Eventos ---------- */
document.addEventListener('click',e=>{
  if(e.target.tagName==='VIDEO'){playVid(e.target);return}
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.tab){tab=b.dataset.tab;try{localStorage.setItem('kalo:tab',tab)}catch{}openEx.clear();render();scrollTo({top:0});return}
  if(b.dataset.rest!==undefined)return restBtn(b.dataset.rest);
  if(b.dataset.d){const [y,m,d]=b.dataset.d.split('-');return go(new Date(y,m-1,d),false)}
  if(b.id==='hoy')return go(today());
  if(tab==='rutina')rClick(b);else dietaClick(b);
});

document.addEventListener('toggle',e=>{
  const d=e.target,k=d.dataset&&d.dataset.k;if(!k)return;
  if(d.open){
    openEx.add(k);
    d.querySelectorAll('[data-src]').forEach(i=>{i.src=i.dataset.src;i.removeAttribute('data-src')});
    d.querySelectorAll('video').forEach(playVid);
  }else{openEx.delete(k);d.querySelectorAll('video').forEach(v=>v.pause())}
},true);
document.addEventListener('error',e=>{
  const v=e.target;if(!v||v.tagName!=='VIDEO')return;
  const w=v.closest('.vid');if(w)w.innerHTML=`<a class="lnk" href="${esc(v.currentSrc||v.src)}" target="_blank" rel="noopener">⚠️ No se pudo reproducir aquí. Abrir el video ↗</a>`;
},true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)document.querySelectorAll('video[src]').forEach(v=>{if(v.closest('details[open]'))playVid(v)})});

let sx,sy;
document.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
document.addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
  if(Math.abs(dx)>70&&Math.abs(dy)<45)go(addDays(sel,dx<0?1:-1));
},{passive:true});

/* ---------- Carga de datos ---------- */
const J=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>null);
Promise.all([J('diet.json'),J('rutina.json')]).then(([d,r])=>{diet=d;rData=r;render()});
