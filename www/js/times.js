import * as A from './adhan.esm.min.js';
export const P=['fajr','sunrise','dhuhr','asr','maghrib','isha'];
const by={EG:'Egyptian',SA:'UmmAlQura',TR:'Turkey',DE:'Turkey',AT:'Turkey',NL:'Turkey',BE:'Turkey',CH:'Turkey',MY:'Singapore',ID:'Singapore',SG:'Singapore',BN:'Singapore',PK:'Karachi',IN:'Karachi',BD:'Karachi',AF:'Karachi',AE:'Dubai',QA:'Qatar',KW:'Kuwait',GB:'MoonsightingCommittee',IE:'MoonsightingCommittee',US:'NorthAmerica',CA:'NorthAmerica',IR:'Tehran',FR:'France',MA:'Morocco',DZ:'Algeria',TN:'Tunisia'};
const custom={France:[12,12],Morocco:[19,17],Algeria:[18,17],Tunisia:[18,18]};
export const methodFor=cc=>by[cc]||'MuslimWorldLeague';
const parts=(d,tz)=>Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:tz,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(d).map(x=>[x.type,+x.value]));
export const minutes=(d,tz)=>{const p=parts(d,tz);return p.hour*60+p.minute};
export const month=(d,tz)=>parts(d,tz).month;
const ramadan=(d,tz)=>+new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{month:'numeric',timeZone:tz}).format(d).replace(/\D/g,'')===9;
// Times for the calendar day of `now` at the place, shifted by `off` days
export function day(now,place,set,off=0){
  const p=parts(now,place.tz), date=new Date(p.year,p.month-1,p.day+off), m=set.method==='auto'?methodFor(place.cc):set.method;
  let c;
  if(custom[m]){c=A.CalculationMethod.Other();[c.fajrAngle,c.ishaAngle]=custom[m]} else c=A.CalculationMethod[m]();
  c.madhab=set.asr; c.highLatitudeRule=set.high; c.polarCircleResolution=A.PolarCircleResolution.AqrabBalad;
  for(const k of P)c.adjustments[k]=set.adj[k]||0;
  const at=new A.Coordinates(place.lat,place.lon);
  const noon=new Date(now.getTime()+off*864e5);
  if(m==='UmmAlQura'&&ramadan(noon,place.tz))c.adjustments.isha+=30;
  const t=new A.PrayerTimes(at,date,c), o={};
  for(const k of P)o[k]=t[k];
  return o;
}
export function next(now,place,set){
  const all=[];
  for(const o of[-1,0,1]){const d=day(now,place,set,o);for(const k of P)if(k!=='sunrise')all.push({key:k,time:d[k]})}
  return all.filter(x=>x.time>now).sort((a,b)=>a.time-b.time)[0];
}
export function polar(now,place){
  const p=parts(now,place.tz), n=Math.floor((Date.UTC(p.year,p.month-1,p.day)-Date.UTC(p.year,0,0))/864e5), r=Math.PI/180;
  const dec=-23.44*Math.cos(2*Math.PI*(n+10)/365)*r, f=place.lat*r;
  const x=(Math.sin(-.833*r)-Math.sin(f)*Math.sin(dec))/(Math.cos(f)*Math.cos(dec));
  return {none:Math.abs(x)>1,dec,lat:f};
}
