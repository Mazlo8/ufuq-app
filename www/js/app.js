import T from './strings.ar.js';
import data from './adhkar.js';
import quran from './quran.js';
import {P,day,next,minutes,month,methodFor,polar} from './times.js';
const app=globalThis.ufuq; // only exists inside the installed app (see ufuq-app/src/native.js)
const $=s=>document.querySelector(s), KEY='azkar-preview';
const el=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(props))k in e?e[k]=v:e.setAttribute(k,v);e.append(...kids.filter(k=>k!=null));return e};
// ?now=2026-06-21T12:00Z lets us test any moment
const fake=new URLSearchParams(location.search).get('now'), shift=fake?new Date(fake)-Date.now():0;
let big=false; // true right after a set is finished
const SEE=260; // short wait so the press effect is visible before a window closes
const now=()=>new Date(Date.now()+shift);
const nf=new Intl.NumberFormat('ar-EG',{useGrouping:false}), num=n=>nf.format(n);
const dayKey=()=>{const d=now();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
const S={place:null,set:{method:'auto',asr:'shafi',high:'twilightangle',adj:{},look:'auto'},counts:{},day:dayKey(),hand:false}; // hand = the visitor picked a city by name
try{const o=JSON.parse(localStorage.getItem(KEY));if(o){S.place=o.place;S.hand=!!o.hand;Object.assign(S.set,o.set);if(o.day===S.day)S.counts=o.counts}}catch{}
// the exact position is only used while the page is open; the saved copy is rounded to about 1 km
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({...S,place:S.place&&{...S.place,lat:+S.place.lat.toFixed(2),lon:+S.place.lon.toFixed(2)}}))}catch{}app?.times(upcoming)};
// the next prayers, for the app's notifications and widget
const upcoming=(days=12)=>S.place?Array.from({length:days},(_,o)=>day(now(),S.place,S.set,o)).flatMap(d=>P.filter(k=>k!=='sunrise').map(k=>({key:k,name:T.prayers[k],at:+d[k],clock:clock(d[k])}))).filter(x=>x.at>now()).sort((a,b)=>a.at-b.at):[];
const buzz=done=>app?app.buzz(done):navigator.vibrate?.(done?[25,60,35]:12);
let geo=''; // '', 'locating' or the reason it failed
document.querySelectorAll('[data-t]').forEach(e=>e.textContent=T[e.dataset.t]);
$('#cats').setAttribute('aria-label',T.categories);
$('#foot').append(T.credits+' ',el('a',{href:'https://tanzil.net',target:'_blank',rel:'noopener',textContent:T.quranCredit}));
const clock=d=>new Intl.DateTimeFormat('ar-EG',{hour:'numeric',minute:'2-digit',timeZone:S.place.tz}).format(d);

/* sky, times and look */
function lookNow(n,t){
  if(S.set.look!=='auto')return S.set.look;
  const m=S.place?minutes(n,S.place.tz):n.getHours()*60+n.getMinutes();
  const r=t?minutes(t.sunrise,S.place.tz):390, s=t?minutes(t.maghrib,S.place.tz):1110;
  return m>=r-75&&m<r+60?'dawn':m>=r+60&&m<s-60?'noon':m>=s-60&&m<s+60?'sunset':'night';
}
function arc(n,t){
  const svg=$('#arc'), W=svg.clientWidth, H=svg.clientHeight, base=H*.68;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  document.body.style.setProperty('--hz',Math.round(svg.getBoundingClientRect().top+scrollY+base)+'px');
  const noon=t?minutes(t.dhuhr,S.place.tz):720, g=t?polar(n,S.place):{lat:.5,dec:0};
  const alt=m=>Math.sin(g.lat)*Math.sin(g.dec)+Math.cos(g.lat)*Math.cos(g.dec)*Math.cos((m-noon)/1440*2*Math.PI);
  const up=Math.max(.05,alt(noon)), down=Math.max(.05,-alt(noon+720));
  const x=m=>W*(1-m/1440), y=m=>{const a=alt(m);return a>0?base-a/up*(base-26):base-a/down*(H-base-12)};
  let d='';for(let m=0;m<=1440;m+=12)d+=`${m?'L':'M'}${x(m).toFixed(1)} ${y(m).toFixed(1)}`;
  const m=S.place?minutes(n,S.place.tz):n.getHours()*60+n.getMinutes();
  const night=document.documentElement.dataset.look==='night';
  document.body.style.setProperty('--sx',Math.round(x(m))+'px');
  svg.innerHTML=`<defs><linearGradient id="hz"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect class="ground" x="0" y="${base}" width="${W}" height="1"/><path class="path" d="${d}"/>`+
    (t?P.map(k=>{const q=minutes(t[k],S.place.tz);return`<circle class="dot${k==='sunrise'?' minor':''}" cx="${x(q)}" cy="${y(q)}" r="${k==='sunrise'?3:5}"/>`}).join(''):'')+
    `<circle class="sun" cx="${x(m)}" cy="${y(m)}" r="${night?11:15}"/>`;
}
function tick(){
  if(S.day!==dayKey()){S.day=dayKey();S.counts={};save();reader()}
  const n=now(), pl=S.place, t=pl&&day(n,pl,S.set);
  const look=document.documentElement.dataset.look=lookNow(n,t);
  $('meta[name=theme-color]').content={dawn:'#081538',noon:'#083a7d',sunset:'#0a143c',night:'#03071b'}[look];
  $('#placeBtn').textContent=pl?pl.label:T.choosePlace;
  const box=$('#next');
  if(!pl){delete box.dataset.v;box.replaceChildren(...geo==='locating'?[el('h1',{textContent:T.locating})]:[el('h1',{textContent:T.noPlace}),geo?el('p',{textContent:geo}):'',el('button',{className:'main',textContent:T.choosePlace,onclick:()=>openPlace()})]);$('#times').replaceChildren();$('#method').textContent='';$('#notice').hidden=true;arc(n);return}
  const x=next(n,pl,S.set), left=Math.max(0,Math.ceil((x.time-n)/6e4)), h=Math.floor(left/60);
  const html=[T.until(T.prayers[x.key]),`${num(h)}:${num(left%60).padStart(2,'٠')}`,T.at(clock(x.time))].join('|');
  if(box.dataset.v!==html){box.dataset.v=html;const[a,b,c]=html.split('|');box.replaceChildren(el('h1',{},el('span',{textContent:a}),el('b',{textContent:b})),el('p',{textContent:c}))}
  $('#times').replaceChildren(...P.map(k=>el('li',{className:(k===x.key?'on ':'')+(k==='sunrise'?'minor':'')},el('span',{textContent:T.prayers[k]}),el('time',{textContent:clock(k===x.key?x.time:t[k])}))));
  const auto=S.set.method==='auto', m=auto?methodFor(pl.cc):S.set.method, mo=month(n,pl.tz);
  $('#method').replaceChildren(T.methodLine(T.methods[m])+' ',el('button',{className:'link',textContent:T.change,onclick:openSet}));
  const msg=polar(n,pl).none?T.polar:Math.abs(pl.lat)>=48&&(pl.lat>0?mo>=4&&mo<=8:mo>=10||mo<=2)?T.summer:auto&&(pl.cc==='US'||pl.cc==='CA')?T.northAmerica:'';
  $('#notice').hidden=!msg;$('#notice').textContent=msg;
  arc(n,t);
}

/* adhkar */
function suggested(){
  const n=now();
  if(!S.place){const h=n.getHours();return h>=3&&h<12?'morning':h<20&&h>=12?'evening':'sleep'}
  const t=day(n,S.place,S.set);
  return n<t.fajr?'sleep':n<t.dhuhr?'morning':n<t.asr?'anytime':n<t.isha?'evening':'sleep';
}
let cat=suggested(), i=0;
const items=()=>data.find(c=>c.key===cat).items;
const id=(it,s)=>`${cat}/${it.key}/${s}`, got=(it,s)=>S.counts[id(it,s)]||0;
const doneItem=it=>it.steps.every((s,k)=>s.count&&got(it,k)>=s.count);
function cats(){
  $('#cats').replaceChildren(...data.map(c=>el('button',{textContent:T.cats[c.key],'aria-pressed':String(c.key===cat),onclick:()=>{cat=c.key;i=0;cats();reader()}})));
}
function go(k){i=k;reader();$('#reader h2').focus({preventScroll:true})}
function reader(){
  const list=items(), it=list[i]; let s=it.steps.findIndex((x,k)=>!x.count||got(it,k)<x.count); const all=s<0; if(all)s=it.steps.length-1;
  const st=it.steps[s], c=got(it,s);
  const ring=st.count?Math.min(1,c/st.count):0;
  const btn=el('button',{className:'count'+(all?' full':''),disabled:all,onclick:()=>{S.counts[id(it,s)]=got(it,s)+1;save();
      if(st.count&&got(it,s)>=st.count){buzz(true);big=true}
      reader();($('.count:not(:disabled)')||$('.nextB')||$('.again'))?.focus({preventScroll:true})}},
    el('strong',{textContent:num(c)}),el('span',{textContent:all?T.finished:st.count?T.countOf(num(c),num(st.count)):T.tap}));
  btn.style.setProperty('--p',ring);
  const again=c||it.steps.some((_,k)=>got(it,k));
  $('#reader').replaceChildren(...[
    el('header',{},el('h2',{tabIndex:-1,textContent:it.title}),list.length>1?el('span',{className:'pos',textContent:T.countOf(num(i+1),num(list.length))}):null),
    st.text?el('p',{className:'dhikr'+(st.text.length<40?' short':''),textContent:st.text}):quran[it.key]?el('div',{className:'quran'},...quran[it.key].map(q=>el('section',{},el('h3',{textContent:q.name}),q.basmala?el('p',{className:'basmala',textContent:q.basmala}):null,el('p',{},...q.verses.flatMap(([n,t])=>[t+' ',el('span',{className:'ayah',textContent:`﴿${num(n)}﴾`}),' ']))))):null,
    it.steps.length>1?el('ol',{className:'steps'},...it.steps.map((x,k)=>el('li',{className:k===s&&!all?'on':got(it,k)>=x.count?'ok':''},el('span',{textContent:x.text}),el('span',{textContent:num(got(it,k))+' / '+num(x.count)})))):null,
    el('div',{className:'act'},
      el('button',{className:'side',textContent:T.prev,disabled:i===0,onclick:()=>go(i-1)}),btn,
      el('button',{className:'side nextB'+(doneItem(it)?' ready':''),textContent:T.next,disabled:i===list.length-1,onclick:()=>go(i+1)})),
    el('p',{className:'under'},st.count?null:el('span',{textContent:T.free}),again?el('button',{className:'link again',textContent:T.restart,onclick:()=>{const ids=it.steps.map((_,k)=>id(it,k));setTimeout(()=>{ids.forEach(k=>delete S.counts[k]);save();reader()},SEE)}}):null),
    el('details',{},el('summary',{textContent:T.full}),el('p',{className:'hadith',textContent:it.hadith}),
      el('p',{textContent:`${T.attribution}: ${it.attribution}`}),el('p',{textContent:`${T.grade}: ${it.grade}`}),
      el('a',{href:it.link,target:'_blank',rel:'noopener',textContent:T.source}),quran[it.key]?el('a',{href:'https://tanzil.net',target:'_blank',rel:'noopener',textContent:T.quranCredit}):null),
    el('p',{className:'sr',role:'status',textContent:all?T.finished:''})].filter(Boolean));
}

/* place */
let C; const load=async()=>C||=await import('./cities.js');
const region=new Intl.DisplayNames('ar',{type:'region'});
const flat=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
const label=c=>c[1]||c[0];
function setPlace(c,lat,lon,near){S.place={label:(near?T.near+' ':'')+label(c),cc:c[2],lat:lat??c[3],lon:lon??c[4],tz:C.zones[c[5]]};S.hand=lat==null;save();$('#placeDlg').close();cat=suggested();i=0;tick();cats();reader()}
async function openPlace(){$('#geoMsg').textContent='';$('#q').value='';$('#placeDlg').showModal();await load();search()}
function search(){
  const q=flat($('#q').value.trim()), box=$('#results'); if(!q||!C){box.replaceChildren();return}
  const a=[],b=[];
  for(const c of C.cities){const n=flat(c[1]),e=flat(c[0]);if(n.startsWith(q)||e.startsWith(q)||n.startsWith('ال'+q))a.push(c);else if(b.length<8&&(' '+flat(c[6])).includes(' '+q))b.push(c);if(a.length>=8)break}
  const r=[...a,...b].slice(0,8);
  box.replaceChildren(...(r.length?r.map(c=>el('li',{},el('button',{onclick:()=>setTimeout(()=>setPlace(c),SEE)},el('span',{textContent:label(c)}),el('small',{textContent:c[0]==='Jerusalem'||c[0]==='East Jerusalem'?c[0]:`${region.of(c[2])}${c[1]?'، '+c[0]:''}`})))):[el('li',{className:'small',textContent:T.noCity})]));
}
$('#q').addEventListener('input',search);
$('#placeBtn').onclick=openPlace;
/* location: asked for when the site opens; a quick position first, then the exact one */
const ask=o=>app?app.position(o):new Promise((ok,no)=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>ok(p.coords),no,o):no({code:2}));
function nearest(la,lo){
  // on a border, prefer the country whose time zone the device uses: the calculation method depends on it
  const k=Math.cos(la*Math.PI/180), z=C.zones.indexOf(Intl.DateTimeFormat().resolvedOptions().timeZone);let best,bs=1e9,bd;
  for(const c of C.cities){let dx=Math.abs(c[4]-lo);if(dx>180)dx=360-dx;const d=Math.hypot(c[3]-la,dx*k),s=d+(z>=0&&c[5]!==z?.1:0);if(s<bs){bs=s;bd=d;best=c}}
  return[best,bd>.15];
}
function here({latitude:la,longitude:lo},quiet){
  const[c,near]=nearest(la,lo);
  if(quiet&&S.place){S.place={label:(near?T.near+' ':'')+label(c),cc:c[2],lat:la,lon:lo,tz:C.zones[c[5]]};save();tick()} // keep the dhikr that is open
  else setPlace(c,la,lo,near);
}
let busy=false,last=0;
async function locate(quiet){
  if(busy)return;busy=true;last=Date.now();geo='locating';if(!S.place)tick();
  let found=false,err;
  try{await load();
    try{here(await ask({timeout:10000,maximumAge:600000}),quiet);found=true}catch(e){err=e}
    if(err?.code!==1&&!(quiet&&S.hand))try{const p=await ask({enableHighAccuracy:true,timeout:20000,maximumAge:0});if(!(found&&S.hand)){here(p,quiet||found);found=true}}catch(e){err=e}
  }catch(e){err=e}
  geo=found?'':err?.code===1?T.geoDenied:T.geoFail;busy=false;if(!S.place)tick();
  return geo;
}
$('#geo').onclick=async()=>{const m=$('#geoMsg');m.textContent=T.locating;S.hand=false;m.textContent=await locate(false)||''};
const auto=()=>{if(!S.hand)locate(true)};

/* settings */
const opts=(s,o,v)=>{s.replaceChildren(...Object.entries(o).map(([k,t])=>el('option',{value:k,textContent:t})));s.value=v};
function openSet(){
  opts($('#sMethod'),{auto:T.auto(T.methods[methodFor(S.place?.cc)]),...T.methods},S.set.method);
  opts($('#sAsr'),T.asrs,S.set.asr);opts($('#sHigh'),T.highs,S.set.high);opts($('#sLook'),T.looks,S.set.look);
  $('#adj').replaceChildren(...P.map(k=>el('label',{},el('span',{textContent:T.prayers[k]}),el('input',{type:'number',min:-60,max:60,value:S.set.adj[k]||0,oninput:e=>{S.set.adj[k]=Math.max(-60,Math.min(60,Math.round(+e.target.value)||0));save();tick()}}))));
  $('#setDlg').showModal();
}
for(const[s,k]of[['#sMethod','method'],['#sAsr','asr'],['#sHigh','high'],['#sLook','look']])$(s).onchange=e=>{S.set[k]=e.target.value;save();tick()};
$('#setBtn').onclick=openSet;
document.querySelectorAll('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>setTimeout(()=>d.close(),SEE);d.addEventListener('click',e=>{if(e.target===d)d.close()})});

/* press effect: many buttons are redrawn when clicked, so find the new one in the same place */
document.addEventListener('touchstart',()=>{},{passive:true}); // lets iPhones show the pressed state
let waiting; // only the newest press draws the effect
const where=b=>{let p='';for(let e=b;e&&e!==document.body;e=e.parentElement){if(e.id)return`#${e.id}${p}`;p=`>:nth-child(${[...e.parentElement.children].indexOf(e)+1})${p}`}return'body'+p};
addEventListener('click',e=>{
  const b=e.target.closest?.('button');if(!b)return;
  buzz(false);
  const path=where(b),kind=b.className.split(' ')[0];
  clearTimeout(waiting);waiting=setTimeout(()=>{const n=b.isConnected?b:$(path);if(n?.tagName!=='BUTTON'||n.className.split(' ')[0]!==kind)return;n.classList.remove('pressed','big');void n.offsetWidth;n.classList.add('pressed');if(big)n.classList.add('big');clearTimeout(n.t);n.t=setTimeout(()=>n.classList.remove('pressed','big'),big?1320:920);big=false});
},true);

if(!app)navigator.serviceWorker?.register('sw.js').catch(()=>{});
tick();cats();reader();setInterval(tick,5000);addEventListener('resize',tick);document.addEventListener('visibilitychange',()=>{if(document.hidden)return;tick();app?.times(upcoming);if(Date.now()-last>3e5)auto()});
app?.times(upcoming);auto();
