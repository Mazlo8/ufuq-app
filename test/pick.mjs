// Finds a city where a prayer begins in a few minutes, so the test sees a real scheduled notification.
import {cpSync,mkdtempSync,writeFileSync,appendFileSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL} from 'node:url';
const d=mkdtempSync(join(tmpdir(),'ufuq-'));for(const f of ['times.js','cities.js','adhan.esm.min.js','strings.ar.js'])cpSync(`www/js/${f}`,join(d,f));
writeFileSync(join(d,'package.json'),'{"type":"module"}');
const load=f=>import(pathToFileURL(join(d,f)));
const [{next},{cities,zones},T]=[await load('times.js'),await load('cities.js'),(await load('strings.ar.js')).default];
const now=new Date(process.argv[2]||Date.now()),set={method:'auto',asr:'shafi',high:'twilightangle',adj:{}};let best;
for(const c of cities){if(!c[1]||Math.abs(c[3])>45)continue;const place={cc:c[2],lat:c[3],lon:c[4],tz:zones[c[5]]},n=next(now,place,set),m=(n.time-now)/6e4;
  if(m>=6&&m<=8){best={c,place,n,m};break}}
if(!best)throw new Error('no city found');
const clock=new Intl.DateTimeFormat('ar-EG',{hour:'numeric',minute:'2-digit',timeZone:best.place.tz}).format(best.n.time).split(/\s/)[0]; // digits only: spaces differ between systems
const out=`LOCATION=${best.c[3]},${best.c[4]}\nTEST_RUNNER_PRAYER=${T.prayers[best.n.key]}\nTEST_RUNNER_CLOCK=${clock}\n`;
console.log(best.c[0],'in',best.m.toFixed(1),'min\n'+out);if(process.env.GITHUB_ENV)appendFileSync(process.env.GITHUB_ENV,out);
