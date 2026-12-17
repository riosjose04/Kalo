const KEYS=['lunes','martes','miercoles','jueves','viernes','sabado','domingo'];
const LET=['L','M','M','J','V','S','D'];
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const idx=d=>(d.getDay()+6)%7;
const fmt=n=>Math.round(n).toLocaleString('es-CO');
const today=()=>{const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate())};
let diet,sel=today();

const load=d=>{try{return new Set(JSON.parse(localStorage.getItem('dieta:'+iso(d))||'[]'))}catch{return new Set()}};
const save=(d,s)=>{try{localStorage.setItem('dieta:'+iso(d),JSON.stringify([...s]))}catch{}};
const dayOf=d=>(diet.excepciones&&diet.excepciones[iso(d)])||diet.semana[KEYS[idx(d)]];

function stats(d){
  const day=dayOf(d),s=load(d);let tot=0,done=0,kcal=0;
  day.comidas.forEach((m,mi)=>{
    const n=m.items.length,c=m.items.filter((_,i)=>s.has(mi+'-'+i)).length;
    tot+=n;done+=c;if(n&&m.kcal)kcal+=m.kcal*c/n;
  });
  return{day,tot,done,kcal,pct:tot?done/tot:0};
}

function renderWeek(){
  const mon=addDays(sel,-idx(sel)),t=iso(today());
  $('#semana').innerHTML=Array.from({length:7},(_,i)=>{
    const d=addDays(mon,i),p=stats(d).pct;
    const cls=[iso(d)===iso(sel)&&'sel',iso(d)===t&&'hoy',p>=1?'f':p>0?'p':''].filter(Boolean).join(' ');
    return`<button class="${cls}" data-d="${iso(d)}" aria-label="${d.toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long'})}"><span>${LET[i]}</span><b>${d.getDate()}</b><i></i></button>`;
  }).join('');
}

function render(){
  const st=stats(sel),{day}=st,s=load(sel),isToday=iso(sel)===iso(today());
  $('#dia').textContent=isToday?'Hoy':sel.toLocaleDateString('es-CO',{weekday:'long'});
  $('#fecha').textContent=sel.toLocaleDateString('es-CO',{day:'numeric',month:'long',year:'numeric'});
  $('#hoy').hidden=isToday;
  renderWeek();
  const pct=Math.round(st.pct*100);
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
  $('#app').innerHTML=h;
}

function go(d,top=true){sel=d;render();if(top)scrollTo({top:0})}

document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const s=load(sel);
  if(b.dataset.d){const [y,m,d]=b.dataset.d.split('-');return go(new Date(y,m-1,d),false)}
  if(b.id==='hoy')return go(today());
  if(b.dataset.reset!==undefined){if(confirm('¿Borrar lo marcado de este día?')){save(sel,new Set());render()}return}
  if(b.dataset.all!==undefined){
    const mi=+b.dataset.all,items=dayOf(sel).comidas[mi].items,keys=items.map((_,i)=>mi+'-'+i);
    keys.every(k=>s.has(k))?keys.forEach(k=>s.delete(k)):keys.forEach(k=>s.add(k));
  }else if(b.dataset.m!==undefined){
    const k=b.dataset.m+'-'+b.dataset.i;s.has(k)?s.delete(k):s.add(k);
  }else return;
  save(sel,s);const y=scrollY;render();scrollTo(0,y);
});

let sx,sy;
document.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
document.addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
  if(Math.abs(dx)>70&&Math.abs(dy)<45)go(addDays(sel,dx<0?1:-1));
},{passive:true});

fetch('diet.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{
  diet=d;if(d.titulo)document.title=d.titulo;render();
}).catch(()=>{$('#app').innerHTML='<section class="card"><h2>No se pudo cargar la dieta</h2><p class="nota">Revisa que diet.json exista y tenga un formato válido. Si abriste index.html directo desde el disco, publícalo en GitHub Pages o usa un servidor local.</p></section>'});
