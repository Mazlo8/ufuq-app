// Runs only inside the installed app: vibration, location, prayer notifications and the widget's data.
import {registerPlugin,Capacitor} from '@capacitor/core';
import {LocalNotifications as N} from '@capacitor/local-notifications';
import {Haptics,ImpactStyle,NotificationType} from '@capacitor/haptics';
import {Geolocation} from '@capacitor/geolocation';
const Widget=registerPlugin('UfuqWidget');
let timer,sent='',running=Promise.resolve();

async function schedule(list){
  await Widget.save({times:JSON.stringify(list)}).catch(e=>console.warn('widget',e));
  let p=await N.checkPermissions();
  if(p.display==='prompt'||p.display==='prompt-with-rationale')p=await N.requestPermissions();
  if(p.display!=='granted')return false;
  if(Capacitor.getPlatform()==='android')await N.createChannel({id:'prayer',name:'مواقيت الصلاة',importance:4,vibration:true});
  // Android may ask once for exact alarms; if refused, use normal ones and never ask again
  let exact=true;
  if(Capacitor.getPlatform()==='android'){exact=(await N.checkExactNotificationSetting()).exact_alarm==='granted'||!localStorage.getItem('exact-asked');localStorage.setItem('exact-asked','1')}
  await N.cancelAll();
  // iPhones keep at most 64 waiting notifications: 12 days of 5 prayers is 60
  const next=list.filter(x=>x.at>Date.now()).slice(0,60);
  if(next.length)await N.schedule({notifications:next.map((x,i)=>({id:i+1,title:x.name,body:`الساعة ${x.clock}`,channelId:'prayer',isExactNotification:exact,schedule:{at:new Date(x.at),allowWhileIdle:true}}))});
  return true;
}
globalThis.ufuq={
  buzz:done=>(done?Haptics.notification({type:NotificationType.Success}):Haptics.impact({style:ImpactStyle.Light})).catch(()=>{}),
  position:async o=>{
    try{
      let p=await Geolocation.checkPermissions();
      if(p.location!=='granted'&&p.location!=='denied')p=await Geolocation.requestPermissions({permissions:['location']});
      if(p.location==='denied'&&p.coarseLocation!=='granted')throw{code:1};
      return(await Geolocation.getCurrentPosition(o)).coords;
    }catch(e){throw e?.code===1?e:{code:2}}
  },
  // called often; only acts when the list really changed
  times:get=>{clearTimeout(timer);timer=setTimeout(()=>{
    const list=get(),key=JSON.stringify(list.map(x=>[x.key,x.at]));
    if(!list.length||key===sent)return;
    sent=key;running=running.then(()=>schedule(list)).then(ok=>{if(!ok)sent=''},e=>{sent='';console.warn('times',e)});
  },800)}
};
