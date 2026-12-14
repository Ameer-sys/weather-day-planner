import { hoursForDay, upcomingHours, assess as assessWeather, bestWindows as rankWindows, bestDays as rankDays, byQuality, compareForecasts, localTime, numeric, completeWindow, ACTIVITY_NAMES } from './weather.js';
import { guidanceForPlan } from './guidance.js';

/* ───────────────────────── Small helpers ───────────────────────── */
const $ = (selector) => document.querySelector(selector);
const ico = (name, size=18) => {
  const shapes = {
    grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    cloud:'<path d="M20 16.2a4 4 0 0 0-3.7-6.1 6 6 0 0 0-11.7 1.7A3.6 3.6 0 0 0 6 19h11a4 4 0 0 0 3-2.8Z"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
    chart:'<path d="M3 3v18h18M7 15l4-4 4 3 5-7"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6 6-2Z"/>',
    bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    settings:'<path d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.3-6.3-1.4 1.4M7.1 16.9l-1.4 1.4m12.6 0-1.4-1.4M7.1 7.1 5.7 5.7"/><circle cx="12" cy="12" r="4"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    refresh:'<path d="M20 11a8 8 0 0 0-14-5L3 9m0-6v6h6M4 13a8 8 0 0 0 14 5l3-3m0 6v-6h-6"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
    pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    locate:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
    wind:'<path d="M3 8h12a3 3 0 1 0-3-3M2 12h18a2 2 0 1 1-2 2M4 16h8a3 3 0 1 1-3 3"/>',
    droplet:'<path d="M12 22a8 8 0 0 0 8-8c0-5-8-12-8-12S4 9 4 14a8 8 0 0 0 8 8Z"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"/>',
    sunrise:'<path d="M12 3v6m-4-3 4-3 4 3M3 18h18M6 18a6 6 0 0 1 12 0M4 14l1.5 1M20 14l-1.5 1"/>',
    thermo:'<path d="M14 14.8V4a2 2 0 0 0-4 0v10.8a4 4 0 1 0 4 0Z"/><path d="M12 17v-6"/>',
    gauge:'<path d="M4 18a8 8 0 1 1 16 0"/><path d="m12 18 4-6"/>',
    eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    leaf:'<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19 14 10"/>',
    shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    brain:'<path d="M12 18V6M9 5a4 4 0 0 0-6 4c-2 3 0 6 2 7a4 4 0 0 0 7 2M15 5a4 4 0 0 1 6 4c2 3 0 6-2 7a4 4 0 0 1-7 2M7 10l3 2m7-2-3 2"/>',
    bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-7l0-8Z"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.5"/>',
    close:'<path d="M5 5l14 14M19 5 5 19"/>',
    check:'<path d="m5 12 5 5L20 7"/>',
    trash:'<path d="M3 6h18m-2 0-1 15H6L5 6m3 0V4h8v2m-6 4v7m4-7v7"/>',
    share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
    star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9L12 3Z"/>',
    history:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 21h16"/>',
    edit:'<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
    alert:'<path d="M12 3 2 21h20L12 3Z"/><path d="M12 9v5m0 4v.5"/>',
    sparkles:'<path d="m12 3 1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6L12 3ZM19 17l.8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8L19 17Z"/>',
    sliders:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.5" fill="#071b3c"/><circle cx="16" cy="17" r="2.5" fill="#071b3c"/>',
    radar:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12 19 5"/>',
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]||shapes.cloud}</svg>`;
};
/* Coloured condition icons drawn from WMO weather codes. */
function wxIcon(code,isDay=1,size=28){
  const kind=wxKind(code),night=isDay===0;
  const sun='<circle cx="12" cy="12" r="5" fill="#ffd166"/><g stroke="#ffd166" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g>';
  const moon='<path d="M16.5 15.5A7 7 0 0 1 9 5.2a7 7 0 1 0 7.5 10.3Z" fill="#cfe1ff"/>';
  const smallSun='<circle cx="16" cy="8" r="4" fill="#ffd166"/>',smallMoon='<path d="M19.5 10.5A4.2 4.2 0 0 1 14.8 4.6a4.2 4.2 0 1 0 4.7 5.9Z" fill="#cfe1ff"/>';
  const cloud=(fill='#a9c8f5')=>`<path d="M7 19h10.5a4 4 0 0 0 .4-8 5.6 5.6 0 0 0-10.7.7A3.7 3.7 0 0 0 7 19Z" fill="${fill}"/>`;
  const drops='<g stroke="#4fb6ff" stroke-width="1.8" stroke-linecap="round"><path d="m8.5 21-1 2M12.5 21l-1 2M16.5 21l-1 2"/></g>';
  const flakes='<g fill="#ffffff"><circle cx="8" cy="22" r="1.1"/><circle cx="12" cy="23" r="1.1"/><circle cx="16" cy="22" r="1.1"/></g>';
  const bolt='<path d="m13 17-3 4h3l-1 3 4-5h-3l1-2Z" fill="#ffd166"/>';
  const fog='<g stroke="#9fb6d8" stroke-width="1.8" stroke-linecap="round"><path d="M4 9h16M6 13h12M4 17h16"/></g>';
  const body={clear:night?moon:sun,mostly:(night?smallMoon:smallSun)+cloud('#d3e4ff'),cloud:cloud(),fog,drizzle:cloud()+drops,rain:cloud('#8fb0e0')+drops,snow:cloud('#c8d8f0')+flakes,storm:cloud('#7f98c4')+bolt}[kind];
  return `<svg class="wx-icon" width="${size}" height="${size}" viewBox="0 -1 24 26" aria-hidden="true">${body}</svg>`;
}
const wxKind=code=>numeric(code)===null?'cloud':code<=1?'clear':code===2?'mostly':code===3?'cloud':code<=48?'fog':code<=57?'drizzle':code<=67?'rain':code<=77?'snow':code<=82?'rain':code<=86?'snow':'storm';
const weatherName=(code,isDay=1)=>numeric(code)===null?'Conditions unavailable':code===0?(isDay===0?'Clear night':'Sunny'):code===1?(isDay===0?'Mostly clear':'Mostly sunny'):code===2?'Partly cloudy':code===3?'Cloudy':code<=48?'Fog':code<=55?'Drizzle':code<=57?'Freezing drizzle':code===61?'Light rain':code===63?'Rain':code===65?'Heavy rain':code<=67?'Freezing rain':code===71?'Light snow':code===73?'Snow':code===75?'Heavy snow':code===77?'Snow grains':code<=82?'Rain showers':code<=86?'Snow showers':code===95?'Thunderstorms':'Thunderstorms with hail';

const E = (value) => String(value??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const storage = (key,fallback) => {try {const v=localStorage.getItem(key);return v===null?fallback:JSON.parse(v);}catch{return fallback;}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
const validLoc=l=>l&&typeof l.name==='string'&&Number.isFinite(l.latitude)&&Number.isFinite(l.longitude);
const validTz=tz=>{try{new Intl.DateTimeFormat('en',{timeZone:tz});return !!tz;}catch{return false;}};
const locationKey=loc=>(Number(loc.latitude??loc.lat).toFixed(3))+','+(Number(loc.longitude??loc.lon).toFixed(3));
const placeName=l=>[l.name,l.admin1&&l.admin1!==l.name?l.admin1:''].filter(Boolean).join(', ');
const flag=cc=>/^[A-Z]{2}$/.test(cc||'')?String.fromCodePoint(...[...cc].map(c=>127397+c.charCodeAt(0))):'';
const isTyping=el=>el&&(/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)||el.isContentEditable);

/* ───────────────────────── Preferences & state ───────────────────────── */
const preset={name:'Hamilton',admin1:'Ontario',country:'Canada',country_code:'CA',latitude:43.2557,longitude:-79.8711,timezone:'America/Toronto'};
const navItems=[['today','grid','Today','Today'],['forecast','chart','Forecast','Forecast'],['planner','compass','Plan an outing','Plan'],['watches','calendar','Saved plans','Saved'],['alerts','bell','Updates','Updates'],['settings','settings','Settings','Settings']];
const imperialDefault=/^en-(US|LR|MM)$/i.test(navigator.language||'');
const legacyUnit=storage('atmos.units',null);
const units=Object.assign({temp:legacyUnit==='F'||(!legacyUnit&&imperialDefault)?'F':'C',wind:imperialDefault?'mph':'kmh',precip:imperialDefault?'in':'mm'},storage('atmos.unitPrefs',{}));
const params=new URLSearchParams(location.search);
const state={
  view:navItems.some(n=>n[0]===params.get('view'))?params.get('view'):'today',
  location:storage('atmos.location',preset),forecast:null,airQuality:null,fetchedAt:null,fromCache:false,
  date:null,start:10,end:14,activity:'Hiking',chartMode:'rain',units,
  loading:true,error:null,demo:params.has('demo'),searchMatches:[],
  aiText:null,aiLabel:null,aiLoading:false,
  notices:storage('atmos.notices',[]),watches:storage('atmos.watches',[]),refreshMinutes:storage('atmos.refreshMinutes',10),
  notify:false,ambient:storage('atmos.ambient',true),favorites:storage('atmos.favorites',[]),recents:storage('atmos.recents',[]),
  welcomed:storage('atmos.welcomed',false),locating:false,resetArmed:false,
};
if(!validLoc(state.location))state.location={...preset};
if(!validTz(state.location.timezone))state.location.timezone=preset.timezone;
state.watches=Array.isArray(state.watches)?state.watches.filter(w=>w&&typeof w.id==='string'&&typeof w.place==='string'&&typeof w.activity==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(w.date)&&Number.isFinite(w.lat)&&Number.isFinite(w.lon)&&Number.isInteger(w.start)&&Number.isInteger(w.end)&&w.start>=0&&w.end<=24&&w.start<w.end).slice(0,30):[];
state.notices=Array.isArray(state.notices)?state.notices.filter(n=>n&&typeof n.message==='string'&&!Number.isNaN(Date.parse(n.at))).slice(0,35):[];
state.favorites=Array.isArray(state.favorites)?state.favorites.filter(validLoc).slice(0,8):[];
state.recents=Array.isArray(state.recents)?state.recents.filter(validLoc).slice(0,5):[];
if(![5,10,30].includes(state.refreshMinutes))state.refreshMinutes=10;
if(!['C','F'].includes(state.units.temp))state.units.temp='C';
if(!['kmh','mph','ms'].includes(state.units.wind))state.units.wind='kmh';
if(!['mm','in'].includes(state.units.precip))state.units.precip='mm';

const tz=()=>state.forecast?.timezone||state.location.timezone||preset.timezone;
const nowLocal=()=>localTime(Date.now()/1000,tz());
const todayISO=()=>nowLocal().slice(0,10);
const addDays=(iso,n)=>{const d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
function defaultPlan(){
  const now=nowLocal(),today=now.slice(0,10),h=Number(now.slice(11,13));
  if(h>=18)return {date:addDays(today,1),start:10,end:14};
  const start=Math.max(h+1,8);return {date:today,start,end:Math.min(start+3,22)};
}
// Restore the last plan, but never open on a date that has already passed.
{
  const plan=storage('atmos.plan',null),fallback=defaultPlan();
  const ok=plan&&/^\d{4}-\d{2}-\d{2}$/.test(plan.date)&&plan.date>=todayISO()&&Number.isInteger(plan.start)&&Number.isInteger(plan.end)&&plan.start>=0&&plan.end<=24&&plan.start<plan.end;
  Object.assign(state,ok?{date:plan.date,start:plan.start,end:plan.end}:fallback);
  if(typeof plan?.activity==='string'&&plan.activity.length<60)state.activity=plan.activity;
}
// A shared link (?lat=…&lon=…&date=…) opens exactly that plan.
{
  const lat=Number(params.get('lat')),lon=Number(params.get('lon'));
  if(params.has('lat')&&Math.abs(lat)<=90&&Math.abs(lon)<=180&&Number.isFinite(lat)&&Number.isFinite(lon)){
    state.location={name:(params.get('place')||'Shared location').slice(0,80),admin1:(params.get('region')||'').slice(0,80),latitude:lat,longitude:lon,timezone:validTz(params.get('tz'))?params.get('tz'):state.location.timezone};
    if(!params.has('view'))state.view='planner';
  }
  if(/^\d{4}-\d{2}-\d{2}$/.test(params.get('date')||'')&&params.get('date')>=todayISO())state.date=params.get('date');
  const from=Number(params.get('from')),to=Number(params.get('to'));
  if(params.has('from')&&Number.isInteger(from)&&Number.isInteger(to)&&from>=0&&to<=24&&from<to){state.start=from;state.end=to;}
  if(params.get('act'))state.activity=params.get('act').slice(0,60);
  if(params.has('lat')||params.has('view'))history.replaceState(null,'',location.pathname+(state.demo?'?demo=1':''));
}
const savePlan=()=>save('atmos.plan',{date:state.date,start:state.start,end:state.end,activity:state.activity});

/* ───────────────────────── Units & formatting ───────────────────────── */
const ctemp=v=>numeric(v)!==null?`${Math.round(state.units.temp==='F'?v*9/5+32:v)}°`:'—';
const tempUnit=()=>state.units.temp==='F'?'°F':'°C';
const windConv=v=>state.units.wind==='mph'?v*0.621371:state.units.wind==='ms'?v/3.6:v;
const windLabel=()=>({kmh:'km/h',mph:'mph',ms:'m/s'})[state.units.wind];
const cwind=v=>numeric(v)!==null?`${Math.round(windConv(v))} ${windLabel()}`:'—';
const precipConv=v=>state.units.precip==='in'?v/25.4:v;
const cprecip=v=>numeric(v)===null?'—':v>0&&v<(state.units.precip==='in'?.127:.05)?(state.units.precip==='in'?'under 0.01 in':'under 0.1 mm'):state.units.precip==='in'?`${precipConv(v).toFixed(2)} in`:`${v.toFixed(1)} mm`;
const fixed=(v,n=0)=>numeric(v)!==null?v.toFixed(n):'—';
const pct=v=>numeric(v)!==null?`${Math.round(v)}%`:'—';
const compass=d=>numeric(d)===null?'':['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'][Math.round(d/22.5)%16];
const windArrow=d=>numeric(d)===null?'':`<span class="wind-arrow" style="--dir:${Math.round(d)}deg" title="From the ${compass(d)}">${ico('arrow',13)}</span>`;
const uvLabel=v=>numeric(v)===null?'':v<3?'Low':v<6?'Moderate':v<8?'High':v<11?'Very high':'Extreme';
const aqiLabel=v=>numeric(v)===null?'':v<=50?'Good':v<=100?'Moderate':v<=150?'Unhealthy for sensitive groups':v<=200?'Unhealthy':v<=300?'Very unhealthy':'Hazardous';
const niceTime=h=>h===24?'Midnight':`${h%12||12} ${h%24<12?'AM':'PM'}`;
const clockTime=h=>`${h%12||12}${h%24<12?'a':'p'}`;
const fmtHour=dt=>niceTime(Number(dt.slice(11,13)));
const fmtClock=dt=>{if(!dt)return '—';const h=Number(dt.slice(11,13)),m=dt.slice(14,16);return `${h%12||12}:${m} ${h<12?'AM':'PM'}`;};
const dateLabel=(date,opts={weekday:'short',month:'short',day:'numeric'})=>new Date(`${date}T12:00:00`).toLocaleDateString('en-CA',opts);
const relDay=(date,long=false)=>date===todayISO()?'Today':date===addDays(todayISO(),1)?'Tomorrow':dateLabel(date,long?{weekday:'long',month:'short',day:'numeric'}:{weekday:'short',day:'numeric'});
const minutesBetween=(a,b)=>a&&b?(Date.parse(b+':00Z')-Date.parse(a+':00Z'))/60000:null;
const ago=iso=>{const m=Math.round((Date.now()-Date.parse(iso))/60000);return m<1?'just now':m<60?`${m} min ago`:m<1440?`${Math.round(m/60)} h ago`:`${Math.round(m/1440)} d ago`;};
const statusName=s=>s==='go'?'GOOD TO GO':s==='caution'?'USE CAUTION':s==='no-go'?'POSTPONE':'NOT READY';
const statusTag=s=>s==='caution'?'caution':s==='no-go'?'no-go':s==='go'?'':'neutral';

/* ───────────────────────── Forecast selectors ───────────────────────── */
const readRange=()=>({start:Math.min(state.start,state.end-1),end:Math.max(state.end,state.start+1)});
const getDates=()=>state.forecast?.daily?.time||[];
const getHours=(day=state.date)=>hoursForDay(state.forecast,day);
const getDay=(day=state.date)=>{const i=getDates().indexOf(day),d=state.forecast?.daily;if(i<0||!d)return null;return {max:d.temperature_2m_max[i],min:d.temperature_2m_min[i],maxRain:d.precipitation_probability_max[i],rainSum:d.precipitation_sum[i],sunrise:d.sunrise?.[i],sunset:d.sunset?.[i],wind:d.wind_speed_10m_max[i],gust:d.wind_gusts_10m_max?.[i],uv:d.uv_index_max?.[i],code:d.weather_code[i]};};
const assess=(hours,activity=state.activity)=>assessWeather(hours,activity);
const chosenHours=()=>{const{start,end}=readRange();return completeWindow(getHours(),start,end);};
const isStale=()=>!state.demo&&(!!state.error||!!state.fetchedAt&&Date.now()-Date.parse(state.fetchedAt)>30*60*1000);
const ready=()=>!!state.forecast&&!isStale()&&!(state.loading&&state.fromCache);
const currentAssessment=()=>assess(ready()?chosenHours():[]);
const bestWindows=(hours=getHours(),n=3)=>ready()?rankWindows(hours,state.activity,n,6,22):[];
const currentHour=()=>state.forecast?upcomingHours(state.forecast,nowLocal(),1)[0]||null:null;
function rainWindows(hours=getHours()){
  const out=[];let active=null;
  for(const h of hours){if(numeric(h.rain)===null||numeric(h.amount)===null){if(active)out.push(active);active=null;continue;}if(active&&h.hour!==active.end){out.push(active);active=null;}const wet=h.rain>=40||h.amount>=.2;
    if(wet){if(!active)active={start:h.hour,end:h.hour+1,maxRain:h.rain,amount:h.amount};else{active.end=h.hour+1;active.maxRain=Math.max(active.maxRain,h.rain);active.amount+=h.amount;}}
    else if(active){out.push(active);active=null;}}
  if(active)out.push(active);return out;
}
const watchIsPast=w=>w.date<localTime(Date.now()/1000,validTz(w.timezone)?w.timezone:'UTC').slice(0,10);
const isFav=loc=>state.favorites.some(f=>locationKey(f)===locationKey(loc));

/* ───────────────────────── Data loading ───────────────────────── */
const snapshots=new Map(),watchErrors=new Map();
function maybeCompare(oldData,newData,loc=state.location){
  if(state.demo||!oldData)return;
  const watches=state.watches.filter(w=>locationKey(w)===locationKey(loc)&&!watchIsPast(w));
  if(locationKey(loc)===locationKey(state.location))watches.push({date:state.date,start:state.start,end:state.end,place:state.location.name});
  const unique=new Map(watches.map(w=>[w.date+'-'+w.start+'-'+w.end,w]));
  for(const w of unique.values()){
    const change=compareForecasts(oldData,newData,w);
    if(change)addNotice(`${w.place}, ${dateLabel(w.date,{weekday:'short',month:'short',day:'numeric'})} ${niceTime(w.start)}–${niceTime(w.end)}: chance of rain or snow ${change.newPeak>change.oldPeak?'rose':'fell'} from ${change.oldPeak}% to ${change.newPeak}%.`,change.newPeak>change.oldPeak?'caution':'go');
  }
}
async function fetchForecast(loc,signal){
  const response=await fetch('/api/forecast?lat='+encodeURIComponent(loc.latitude??loc.lat)+'&lon='+encodeURIComponent(loc.longitude??loc.lon),{cache:'no-store',signal});
  let data;try{data=await response.json();}catch{throw Error('The weather service sent an unreadable reply.');}
  if(!response.ok||!data.forecast?.hourly?.time?.length)throw Error(data.error||'Unable to read weather data.');
  return data;
}
let monitoring=false;
async function monitorWatches(){
  if(monitoring||state.demo)return;monitoring=true;
  try{
    const locations=new Map(state.watches.filter(w=>!watchIsPast(w)).map(w=>[locationKey(w),w]));
    for(const [key,w] of locations){
      if(key===locationKey(state.location)||state.demo)continue;
      try{const data=await fetchForecast(w,AbortSignal.timeout(18000));if(state.demo)break;maybeCompare(snapshots.get(key)?.forecast,data.forecast,w);snapshots.set(key,data);watchErrors.delete(key);}
      catch{watchErrors.set(key,'Refresh failed');}
    }
  }finally{monitoring=false;render();}
}
function addNotice(message,type='info'){
  const item={id:Date.now()+'-'+Math.random(),message,type,at:new Date().toISOString()};state.notices.unshift(item);state.notices=state.notices.slice(0,35);save('atmos.notices',state.notices);
  if(state.notify&&'Notification' in window&&Notification.permission==='granted')new Notification('ATMOS forecast update',{body:message,icon:'/icon-192.png'});
}
let toastTimeout;
function toast(message){let node=$('.notifier');if(node)node.remove();node=document.createElement('div');node.className='notifier';node.setAttribute('role','status');node.textContent=message;document.body.appendChild(node);clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>node.remove(),4300);}

// Demo weather is fictional, labelled everywhere, and never used as a silent fallback.
function makeDemo(){
  const start=todayISO(),hourly={time:[],temperature_2m:[],apparent_temperature:[],precipitation_probability:[],precipitation:[],weather_code:[],wind_speed_10m:[],wind_direction_10m:[],wind_gusts_10m:[],relative_humidity_2m:[],cloud_cover:[],visibility:[],uv_index:[],is_day:[]};
  const daily={time:[],temperature_2m_max:[],temperature_2m_min:[],precipitation_probability_max:[],precipitation_sum:[],sunrise:[],sunset:[],weather_code:[],wind_speed_10m_max:[],wind_gusts_10m_max:[],uv_index_max:[]};
  for(let d=0;d<16;d++){
    const day=addDays(start,d);let probs=[],temps=[],amounts=[];
    for(let h=0;h<24;h++){
      const rain=Math.min(95,Math.max(2,Math.round(14+(d*17)%41+14*Math.sin(h*.57+d)-9*Math.cos(h*.33))));
      const temp=11+6*Math.sin((h-9)/24*2*Math.PI)+Math.sin(d*.9)*2,amount=rain>=45?Math.round((rain-34)*.022*10)/10:0;
      const code=rain>=60?61:rain>=43?3:rain>=25?2:1,day_=h>=7&&h<18?1:0;
      hourly.time.push(`${day}T${String(h).padStart(2,'0')}:00`);hourly.temperature_2m.push(Math.round(temp*10)/10);hourly.apparent_temperature.push(Math.round((temp-1.5)*10)/10);hourly.precipitation_probability.push(rain);hourly.precipitation.push(amount);hourly.weather_code.push(code);hourly.wind_speed_10m.push(12+(h+d)%12);hourly.wind_direction_10m.push((200+h*7+d*20)%360);hourly.wind_gusts_10m.push(20+(h*2+d)%13);hourly.relative_humidity_2m.push(70);hourly.cloud_cover.push(Math.min(100,rain+8));hourly.visibility.push(12000);hourly.uv_index.push(day_?Math.round(4*Math.sin((h-7)/11*Math.PI)*10)/10:0);hourly.is_day.push(day_);probs.push(rain);temps.push(temp);amounts.push(amount);
    }
    daily.time.push(day);daily.temperature_2m_max.push(Math.round(Math.max(...temps)));daily.temperature_2m_min.push(Math.round(Math.min(...temps)));daily.precipitation_probability_max.push(Math.max(...probs));daily.precipitation_sum.push(Math.round(amounts.reduce((s,n)=>s+n,0)*10)/10);daily.sunrise.push(`${day}T07:12`);daily.sunset.push(`${day}T17:58`);daily.weather_code.push(Math.max(...probs)>60?61:2);daily.wind_speed_10m_max.push(23);daily.wind_gusts_10m_max.push(32);daily.uv_index_max.push(3.9);
  }
  return{latitude:state.location.latitude,longitude:state.location.longitude,timezone:tz(),current:{time:nowLocal().slice(0,14)+'00',temperature_2m:16.8,apparent_temperature:15.7,weather_code:2,relative_humidity_2m:68,wind_speed_10m:18,wind_direction_10m:240,wind_gusts_10m:29,pressure_msl:1014,precipitation:0,cloud_cover:43,is_day:1},hourly,daily};
}
// The last good forecast is kept so the app opens instantly; it is always labelled until refreshed.
function restoreCachedForecast(){
  const cached=storage('atmos.lastForecast',null);
  if(state.demo||!cached?.forecast?.hourly?.time?.length||cached.key!==locationKey(state.location)||Date.now()-Date.parse(cached.fetchedAt)>3*86400000)return;
  Object.assign(state,{forecast:cached.forecast,airQuality:cached.airQuality||null,fetchedAt:cached.fetchedAt,fromCache:true});
}
let forecastRequest=0,forecastController;
async function loadForecast({quiet=false}={}){
  const request=++forecastRequest;forecastController?.abort();forecastController=new AbortController();
  state.aiText=null;state.aiLabel=null;
  if(state.demo){Object.assign(state,{forecast:makeDemo(),airQuality:{usAqi:31},fetchedAt:new Date().toISOString(),loading:false,error:null,fromCache:false});render();return;}
  if(!quiet){state.loading=true;state.error=null;render();}
  const loc={...state.location},key=locationKey(loc);
  try{
    const data=await fetchForecast(loc,AbortSignal.any([forecastController.signal,AbortSignal.timeout(18000)]));
    if(request!==forecastRequest)return;
    maybeCompare(snapshots.get(key)?.forecast,data.forecast,loc);
    snapshots.set(key,data);watchErrors.delete(key);
    Object.assign(state,{forecast:data.forecast,airQuality:data.airQuality||null,fetchedAt:data.fetchedAt,error:null,fromCache:false});
    state.location.timezone=data.forecast.timezone;save('atmos.location',state.location);
    save('atmos.lastForecast',{key,forecast:data.forecast,airQuality:data.airQuality||null,fetchedAt:data.fetchedAt});
    // A plan date that is now in the past moves to today.
    if(state.date<todayISO()){Object.assign(state,defaultPlan());savePlan();}
  }catch(error){if(request!==forecastRequest)return;watchErrors.set(key,'Refresh failed');state.error=error.name==='TimeoutError'?'The weather request timed out.':error.message||'Weather service unavailable';}
  finally{if(request===forecastRequest){state.loading=false;render();void monitorWatches();}}
}
function setLocation(loc,{remember=true}={}){
  state.location={name:loc.name,admin1:loc.admin1||'',country:loc.country||'',country_code:loc.country_code||'',latitude:Number(loc.latitude),longitude:Number(loc.longitude),timezone:validTz(loc.timezone)?loc.timezone:state.location.timezone};
  Object.assign(state,{aiText:null,demo:false,forecast:null,airQuality:null,fetchedAt:null,fromCache:false});
  history.replaceState(null,'',location.pathname);save('atmos.location',state.location);
  if(remember){state.recents=[state.location,...state.recents.filter(r=>locationKey(r)!==locationKey(state.location))].slice(0,5);save('atmos.recents',state.recents);}
  restoreCachedForecast();return loadForecast();
}
function useMyLocation(){
  if(!('geolocation' in navigator)){toast('Location is not available in this browser. Search for a city instead.');return;}
  state.locating=true;render();
  navigator.geolocation.getCurrentPosition(pos=>{
    state.locating=false;
    const loc={name:'Your location',latitude:Math.round(pos.coords.latitude*1e4)/1e4,longitude:Math.round(pos.coords.longitude*1e4)/1e4,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone};
    setLocation(loc,{remember:false});toast('Showing the weather where you are.');
  },err=>{state.locating=false;render();toast(err.code===1?'Location permission was not given. Search for a city instead.':'We could not find your location. Search for a city instead.');},{timeout:12000,maximumAge:600000,enableHighAccuracy:false});
}

/* ───────────────────────── Shell ───────────────────────── */
function navLink(id,name,label,short){return `<button class="nav-link ${state.view===id?'active':''}" data-action="nav" data-value="${id}" title="${label}" aria-label="${label}" aria-current="${state.view===id?'page':'false'}">${ico(name)}<span class="nav-full">${E(label)}</span><span class="nav-short" aria-hidden="true">${short}</span>${id==='alerts'&&state.notices.length?`<i class="nav-count">${state.notices.length>9?'9+':state.notices.length}</i>`:''}</button>`;}
function renderSidebar(){
  const upcoming=state.watches.filter(w=>!watchIsPast(w)).length;
  return `<aside class="sidebar"><div class="brand"><div class="brand-mark">${ico('cloud',23)}</div><div><div class="brand-name">ATMOS</div><div class="brand-sub">WEATHER &amp; OUTING PLANNER</div></div></div><nav aria-label="Main"><div class="side-section">WEATHER</div>${navItems.slice(0,2).map(n=>navLink(...n)).join('')}<div class="side-section">PLANS</div>${navItems.slice(2,4).map(n=>navLink(...n)).join('')}<div class="side-section">MORE</div>${navItems.slice(4).map(n=>navLink(...n)).join('')}</nav><div class="side-spacer"></div><div class="side-bottom"><div class="small-logo">${ico('compass',17)}</div><strong>${upcoming?`${upcoming} upcoming plan${upcoming===1?'':'s'}`:'Planning something?'}</strong><p>${upcoming?'ATMOS keeps checking their forecasts while this tab is open.':'Tell ATMOS what you want to do and it finds the best time.'}</p><button data-action="nav" data-value="${upcoming?'watches':'planner'}">${upcoming?'SEE SAVED PLANS':'PLAN AN OUTING'} →</button></div><div class="sidebar-footer"><i class="online-dot"></i><span>ATMOS v3 · ${state.demo?'DEMO':'LIVE'}</span></div></aside>`;
}
function renderTopbar(){
  return `<header class="topbar"><div class="topbar-place"><span class="topbar-flag">${flag(state.location.country_code)||ico('pin',15)}</span><strong>${E(state.location.name)}</strong></div><div class="top-spacer"></div><div class="searchbox" role="search">${ico('search')}<input id="searchInput" type="search" role="combobox" aria-autocomplete="list" autocomplete="off" placeholder="Search a city or town…" aria-label="Search city" aria-controls="searchResults" aria-expanded="false" /><kbd class="search-kbd" aria-hidden="true">/</kbd><div id="searchResults" class="search-pop hide" role="listbox" aria-label="Places"></div></div><button class="round-btn" data-action="locate" title="Use my location" aria-label="Use my location" ${state.locating?'aria-busy="true"':''}>${ico('locate')}</button><span class="top-time" id="liveClock">--:--</span><button class="round-btn ambient-control ${state.ambient?'on':''}" data-action="ambient-toggle" aria-label="Weather animations" aria-pressed="${state.ambient}" title="Weather animations on/off">${ico('sparkles')}</button><button class="round-btn" data-action="refresh" title="Refresh weather" aria-label="Refresh weather">${ico('refresh')}</button><button class="round-btn" data-action="nav" data-value="alerts" title="Forecast updates" aria-label="Forecast updates">${ico('bell')}${state.notices.length?'<i class="notif-pip"></i>':''}</button></header>`;
}
function statusChip(){
  const label=state.demo?'DEMO DATA':state.loading&&!state.forecast?'CONNECTING':state.loading?'UPDATING…':isStale()?(state.forecast?'OUT OF DATE':'OFFLINE'):state.forecast?`LIVE · ${ago(state.fetchedAt).toUpperCase()}`:'OFFLINE';
  const warn=state.demo||isStale()||(state.loading&&state.fromCache);
  return `<span class="status-chip ${warn?'demo':''}" title="${state.fetchedAt?'Forecast fetched '+E(new Date(state.fetchedAt).toLocaleString()):''}"><i class="online-dot" style="background:${warn?'#ffb56e':'#1ce1ac'}"></i>${label}</span>`;
}
function head(title,desc,actions='',eyebrow='ATMOS'){return `<div class="page-head"><div><div class="eyebrow">${E(eyebrow)}</div><h1 tabindex="-1">${title}</h1><p>${desc}</p></div><div class="head-actions">${actions}${statusChip()}</div></div>`;}
function errorBanner(){
  if(state.demo)return `<div class="error-banner info-banner" role="status"><span>${ico('info',16)} This is a demo with made-up weather. Do not use it to plan an outing.</span><div class="head-actions"><button data-action="live">Show real weather</button></div></div>`;
  if(state.loading&&state.fromCache)return `<div class="error-banner info-banner" role="status"><span>${ico('clock',16)} Showing the forecast saved ${E(ago(state.fetchedAt))} while ATMOS gets the latest one…</span></div>`;
  if(state.error||isStale())return `<div class="error-banner" role="alert"><span>${ico('alert',16)} ${state.forecast?`We could not update the weather, so this forecast is from ${E(ago(state.fetchedAt))}. Refresh before you decide.`:'We could not load the weather. Check your connection and try again.'}</span><div class="head-actions"><button data-action="refresh">Try again</button>${state.forecast?'':'<button data-action="demo">See a demo</button>'}</div></div>`;
  if(state.forecast&&!getDates().includes(state.date))return `<div class="error-banner" role="status"><span>${ico('calendar',16)} Forecasts reach ${E(dateLabel(getDates().at(-1),{month:'long',day:'numeric'}))}. ${E(dateLabel(state.date,{month:'long',day:'numeric'}))} is too far ahead, so pick a closer date.</span><div class="head-actions"><button data-action="date" data-value="${E(todayISO())}">Use today</button></div></div>`;
  return '';
}
function welcomeCard(){
  if(state.welcomed||state.view!=='today')return '';
  return `<section class="welcome" aria-labelledby="welcome-title"><div class="welcome-copy"><h2 id="welcome-title">Welcome to ATMOS</h2><p>See the weather, then let ATMOS find the best time for your next outing.</p></div><ol class="welcome-steps"><li><span>1</span><div><strong>Choose a place</strong><small>Search above or <button class="link-btn" data-action="locate">use my location</button>.</small></div></li><li><span>2</span><div><strong>Tell us your plan</strong><small>Pick an activity, a day and the hours.</small></div></li><li><span>3</span><div><strong>Save it</strong><small>ATMOS keeps checking the forecast for you.</small></div></li></ol><div class="welcome-actions"><button class="primary-btn" data-action="nav" data-value="planner">${ico('compass',15)} Plan an outing</button><button class="outline-btn" data-action="dismiss-welcome">Got it</button></div></section>`;
}

/* ───────────────────────── Shared components ───────────────────────── */
function weatherArt(weatherCode){
  const stormy=weatherCode>=95,snowy=weatherCode>=71&&weatherCode<=77||weatherCode>=85&&weatherCode<=86;
  const raining=!snowy&&(weatherCode>=51&&weatherCode<=67||weatherCode>=80&&weatherCode<=82||weatherCode>=95),sunny=weatherCode<=1;
  const kind=stormy?'storm':snowy?'snow':raining?'rain':sunny?'clear':'cloud';
  const stars=Array.from({length:16},(_,i)=>`<i class="atmos-star" style="--x:${(11+i*47)%94}%;--y:${(7+i*29)%86}%;--delay:${(i*0.31).toFixed(2)}s"></i>`).join('');
  const filaments=Array.from({length:11},(_,i)=>{const x=210+i*9,dx=(i-5)*5;return `<path class="plasma-filament" d="M${x} 134 C${x+dx} 154 ${x+dx/2+14} 178 ${x+dx+3} 203 S${x+dx-12} 240 ${x+dx+17} 261" style="--delay:${(i*.18).toFixed(2)}s"/>`;}).join('');
  const droplets=raining?Array.from({length:19},(_,i)=>`<i class="ambient-rain" style="--x:${(i*31)%100}%;--delay:-${((i*0.19)%2.8).toFixed(2)}s;--duration:${(1.1+(i%5)*.25).toFixed(2)}s"></i>`).join(''):snowy?Array.from({length:24},(_,i)=>`<i class="ambient-snow" style="--x:${(i*39)%100}%;--delay:-${((i*.3)%4).toFixed(2)}s;--duration:${(3+(i%6)*.42).toFixed(2)}s"></i>`).join(''):'';
  return `<div class="weather-art atmosphere-${kind}" aria-hidden="true"><div class="atmos-glow"></div><div class="atmos-scan-orbit orbit-one"></div><div class="atmos-scan-orbit orbit-two"></div><div class="atmos-scanner"></div><div class="atmos-haze"></div>
    <svg class="plasma-cloud" viewBox="0 0 440 310" fill="none" xmlns="http://www.w3.org/2000/svg"><defs>
      <radialGradient id="cloudCore" cx="0" cy="0" r="1" gradientTransform="translate(205 87) rotate(88) scale(129 173)" gradientUnits="userSpaceOnUse"><stop stop-color="#A4E7FF" stop-opacity=".9"/><stop offset=".22" stop-color="#719BFF" stop-opacity=".77"/><stop offset=".58" stop-color="#4437C6" stop-opacity=".61"/><stop offset="1" stop-color="#1B1254" stop-opacity="0"/></radialGradient>
      <linearGradient id="cloudShell" x1="125" x2="321" y1="42" y2="157" gradientUnits="userSpaceOnUse"><stop stop-color="#8FF5FF" stop-opacity=".4"/><stop offset=".48" stop-color="#6D73FF" stop-opacity=".54"/><stop offset="1" stop-color="#5B27C3" stop-opacity=".25"/></linearGradient>
      <linearGradient id="filament" x1="205" y1="123" x2="250" y2="265" gradientUnits="userSpaceOnUse"><stop stop-color="#BCEBFF" stop-opacity=".74"/><stop offset=".5" stop-color="#6F78FF" stop-opacity=".68"/><stop offset="1" stop-color="#A64FFF" stop-opacity="0"/></linearGradient>
      <filter id="cloudBlur"><feGaussianBlur stdDeviation="12"/></filter><filter id="coreGlow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3.3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <ellipse cx="231" cy="111" rx="139" ry="108" fill="#3468FF" opacity=".4" filter="url(#cloudBlur)"/>
      <path class="plasma-dome" d="M98 147 C111 73 160 38 229 36 C305 32 351 80 356 152 C322 174 157 176 98 147Z" fill="url(#cloudCore)" stroke="url(#cloudShell)" stroke-width="2"/>
      <path class="plasma-membrane" d="M98 147 C152 114 295 101 356 152 C297 174 151 179 98 147Z" fill="#7F66FF" fill-opacity=".23" stroke="#79D8FF" stroke-opacity=".55"/>
      <path class="plasma-crown" d="M109 139 C174 108 279 112 348 147" stroke="#9BE5FF" stroke-width="2.4" stroke-linecap="round" filter="url(#coreGlow)"/>
      <path class="plasma-crown crown-secondary" d="M139 91 C206 50 282 78 306 104" stroke="#AE9FFF" stroke-opacity=".6" stroke-width="1.4" stroke-linecap="round"/>
      <g stroke="url(#filament)" stroke-width="2" stroke-linecap="round">${filaments}</g>
      <path d="M162 123 C190 145 233 148 286 125" stroke="#D9F7FF" stroke-opacity=".35" stroke-width="1"/>
      <circle class="plasma-seed" cx="196" cy="87" r="24" fill="#BAE5FF" fill-opacity=".25" filter="url(#cloudBlur)"/></svg>
    ${stars}${droplets}<div class="atmos-art-caption"><span class="hud-coordinate">${Math.abs(Number(state.location.latitude||0)).toFixed(2)}°${state.location.latitude<0?'S':'N'} / ${Math.abs(Number(state.location.longitude||0)).toFixed(2)}°${state.location.longitude<0?'W':'E'}</span></div></div>`;
}
function riskGauge(assessment){const score=assessment.score??0;const angle=Math.PI*(1-score/100);const x=74+60*Math.cos(angle),y=78-60*Math.sin(angle);const color=assessment.status==='go'?'#15d9b7':assessment.status==='caution'?'#ffba6b':'#f7809c';return `<div class="gauge" role="img" aria-label="Plan score ${assessment.score===null?'not available':score+' out of 100'}"><svg viewBox="0 0 148 94" aria-hidden="true"><path d="M14 79 A60 60 0 0 1 134 79" fill="none" stroke="#123e6b" stroke-width="13" stroke-linecap="round"/>${assessment.score===null?'':`<path d="M14 79 A60 60 0 0 1 134 79" fill="none" stroke="${color}" stroke-width="13" stroke-linecap="round" stroke-dasharray="${score/100*188.5} 190"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#fff"/>`}</svg><div class="gauge-middle"><strong>${assessment.score===null?'—':score}</strong><span>of 100</span></div></div>`;}
const chartModes={rain:'Chance of rain',amount:'Rain amount',temp:'Temperature',wind:'Wind'};
function chartTabs(){return `<div class="tabs" role="group" aria-label="Chart type">${Object.entries(chartModes).map(([k,v])=>`<button class="tab ${state.chartMode===k?'active':''}" data-action="chart" data-value="${k}" aria-pressed="${state.chartMode===k}">${v}</button>`).join('')}</div>`;}
function renderMainChart(hours){
  if(!hours.length)return `<div class="small-empty">${state.loading?'Loading the hourly forecast…':'No hourly forecast for this day.'}</div>`;
  const mode=state.chartMode,w=680,h=205,left=42,right=13,top=13,bottom=28,chartW=w-left-right,chartH=h-top-bottom;
  const main={rain:x=>x.rain,amount:x=>numeric(x.amount)===null?null:precipConv(x.amount),temp:x=>numeric(x.temp)===null?null:(state.units.temp==='F'?x.temp*9/5+32:x.temp),wind:x=>numeric(x.wind)===null?null:windConv(x.wind)}[mode];
  const second={temp:x=>numeric(x.feels)===null?null:(state.units.temp==='F'?x.feels*9/5+32:x.feels),wind:x=>numeric(x.gust)===null?null:windConv(x.gust)}[mode];
  if(hours.some(x=>main(x)===null))return '<div class="small-empty">Some hourly measurements are missing, so this chart is hidden rather than guessed.</div>';
  const values=[...hours.map(main),...(second?hours.map(second).filter(v=>v!==null):[])];
  let lo=0,hi=100;
  if(mode==='amount')hi=Math.max(state.units.precip==='in'?.04:1,...values);
  if(mode==='wind')hi=Math.max(10,...values)*1.1;
  if(mode==='temp'){lo=Math.floor(Math.min(...values)-2);hi=Math.ceil(Math.max(...values)+2);}
  const Y=v=>top+chartH*(1-(v-lo)/(hi-lo)),X=i=>left+chartW*i/Math.max(hours.length-1,1);
  const pts=hours.map((p,i)=>({x:X(i),y:Y(main(p)),p}));
  const path=pts.map((p,i)=>`${i?'L':'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const area=`${path} L${left+chartW},${top+chartH} L${left},${top+chartH} Z`;
  const path2=second?hours.map((p,i)=>second(p)===null?'':`${i?'L':'M'}${X(i).toFixed(1)},${Y(second(p)).toFixed(1)}`).join(' '):'';
  const tick=v=>mode==='rain'?Math.round(v)+'%':mode==='amount'?v.toFixed(state.units.precip==='in'?2:1):Math.round(v)+(mode==='temp'?'°':'');
  const unit={rain:'percent chance of rain or snow',amount:state.units.precip==='in'?'inches of rain or snow water':'millimetres of rain or snow water',temp:'temperature in '+tempUnit(),wind:'wind in '+windLabel()}[mode];
  const lines=p=>{const out=[`${pct(p.rain)} chance of rain`,`${cprecip(p.amount)} expected`];if(mode==='temp')out.unshift(`${ctemp(p.temp)} · feels like ${ctemp(p.feels)}`);if(mode==='wind')out.unshift(`Wind ${cwind(p.wind)} · gusts ${cwind(p.gust)}`);return out;};
  return `<svg class="main-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Hourly ${unit} for ${E(dateLabel(state.date,{weekday:'long',month:'long',day:'numeric'}))}">
  <defs><linearGradient id="areaGradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="${mode==='temp'?'#ff9f5a':'#168EFF'}" stop-opacity=".5"/><stop offset="65%" stop-color="#107CE8" stop-opacity=".16"/><stop offset="100%" stop-color="#1265ef" stop-opacity=".02"/></linearGradient><linearGradient id="lineGradient" x1="0" x2="1" y1="0" y2="0"><stop stop-color="${mode==='temp'?'#ffd08a':'#8BD8FF'}"/><stop offset=".48" stop-color="${mode==='temp'?'#ff9f5a':'#1B87FF'}"/><stop offset="1" stop-color="${mode==='temp'?'#ffc46b':'#5AE8FF'}"/></linearGradient></defs>
  ${[0,.25,.5,.75,1].map(f=>{const v=lo+(hi-lo)*f,y=Y(v);return `<line class="chart-grid" x1="${left}" x2="${w-right}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"/><text class="chart-axis" x="${left-7}" y="${(y+4).toFixed(1)}" text-anchor="end">${tick(v)}</text>`;}).join('')}
  ${pts.filter(p=>p.p.isDay===0).map(p=>`<rect class="chart-night" x="${(p.x-chartW/Math.max(hours.length-1,1)/2).toFixed(1)}" y="${top}" width="${(chartW/Math.max(hours.length-1,1)).toFixed(1)}" height="${chartH}"/>`).join('')}
  <path class="chart-area" d="${area}"/><path class="chart-glow" d="${path}"/><path class="chart-line" d="${path}" pathLength="1"/>${path2?`<path class="chart-line2" d="${path2}"/>`:''}
  ${pts.map((p,i)=>`<g class="chart-hit" tabindex="0" role="img" aria-label="${fmtHour(p.p.time)}: ${E(lines(p.p).join(', '))}" data-chart-hour="${E(fmtHour(p.p.time)+' '+p.p.offset)}" data-chart-lines="${E(lines(p.p).join('|'))}" data-chart-x="${(p.x/w*100).toFixed(2)}" data-chart-y="${(p.y/h*100).toFixed(2)}"><circle class="chart-target" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="11"/><circle class="chart-point" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${i%3===0?3.2:2}"/></g>`).join('')}
  ${pts.filter(p=>p.p.hour%3===0).map(p=>`<text class="chart-axis" x="${p.x.toFixed(1)}" y="${h-5}" text-anchor="middle">${clockTime(p.p.hour)}</text>`).join('')}
  </svg><div class="chart-floating" id="chartFloating" hidden></div>`;
}
function chartLegend(){
  const m=state.chartMode;
  return `<div class="legend"><span><i></i>${m==='rain'?'Chance of rain or snow':m==='amount'?`Rain or snow (${state.units.precip})`:m==='temp'?'Temperature':'Wind speed'}</span>${m==='temp'?'<span><i class="dash"></i>Feels like</span>':m==='wind'?'<span><i class="dash"></i>Gusts</span>':''}<span><i class="night"></i>Night</span><span>${ico('info',12)} Touch or tab through the chart for each hour</span></div>`;
}
function hourlyTable(hours){return `<details class="hourly-data"><summary>Show every hour as a table</summary><div><table><caption>Times are local to ${E(placeName(state.location))} (${E(tz())}). Rain amounts cover the hour that starts at the time shown.</caption><thead><tr><th scope="col">Hour</th><th scope="col">Weather</th><th scope="col">Temp</th><th scope="col">Feels like</th><th scope="col">Rain chance</th><th scope="col">Amount</th><th scope="col">Wind</th><th scope="col">Gusts</th><th scope="col">UV</th></tr></thead><tbody>${hours.map(h=>`<tr><td>${fmtHour(h.time)} <small>${E(h.offset)}</small></td><td>${E(weatherName(h.weather,h.isDay))}</td><td>${ctemp(h.temp)}</td><td>${ctemp(h.feels)}</td><td>${pct(h.rain)}</td><td>${cprecip(h.amount)}</td><td>${cwind(h.wind)} ${compass(h.dir)}</td><td>${cwind(h.gust)}</td><td>${fixed(h.uv)}</td></tr>`).join('')}</tbody></table></div></details>`;}
function hourStrip(hours,{label='Next 24 hours'}={}){
  if(!hours.length)return `<div class="small-empty">${state.loading?'Loading…':'No hourly forecast available.'}</div>`;
  return `<div class="hour-strip" role="list" tabindex="0" aria-label="${E(label)}">${hours.map((h,i)=>`<div class="hour-cell ${h.hour===0&&i?'new-day':''}" role="listitem" aria-label="${E(`${i===0&&label.startsWith('Next')?'Now':fmtHour(h.time)}: ${weatherName(h.weather,h.isDay)}, ${ctemp(h.temp)}, ${pct(h.rain)} chance of rain, wind ${cwind(h.wind)}`)}"><small>${i===0&&label.startsWith('Next')?'Now':h.hour===0?E(dateLabel(h.time.slice(0,10),{weekday:'short'})):clockTime(h.hour)}</small>${wxIcon(h.weather,h.isDay,30)}<strong>${ctemp(h.temp)}</strong><span class="hour-rain ${h.rain>=50?'wet':h.rain>=20?'damp':''}">${ico('droplet',11)}${pct(h.rain)}</span><span class="hour-wind">${windArrow(h.dir)}${numeric(h.wind)!==null?Math.round(windConv(h.wind)):'—'}</span></div>`).join('')}</div>`;
}
function dailyList(limit=10){
  const dates=getDates().slice(0,limit),d=state.forecast?.daily;
  if(!dates.length||!d)return `<div class="small-empty">${state.loading?'Loading the forecast…':'Daily forecast unavailable.'}</div>`;
  const idx=dates.map(x=>getDates().indexOf(x)),lows=idx.map(i=>d.temperature_2m_min[i]).filter(v=>numeric(v)!==null),highs=idx.map(i=>d.temperature_2m_max[i]).filter(v=>numeric(v)!==null);
  const lo=Math.min(...lows),hi=Math.max(...highs),span=Math.max(1,hi-lo);
  return `<div class="day-list">${dates.map((date,k)=>{const i=idx[k],min=d.temperature_2m_min[i],max=d.temperature_2m_max[i],rain=d.precipitation_probability_max[i];
    const ok=numeric(min)!==null&&numeric(max)!==null;
    return `<button class="day-row ${date===state.date?'active':''}" data-action="pick-day" data-value="${date}"><span class="day-name">${E(relDay(date))}</span><span class="sr-only">${E(`: ${weatherName(d.weather_code[i])}, high ${ctemp(max)}, low ${ctemp(min)}, ${pct(rain)} chance of rain`)}</span>${wxIcon(d.weather_code[i],1,26)}<span class="day-rain ${rain>=50?'wet':''}" aria-hidden="true">${rain>=20?pct(rain):''}</span><span class="day-lo" aria-hidden="true">${ctemp(min)}</span><span class="day-bar" aria-hidden="true"><i style="left:${ok?((min-lo)/span*100).toFixed(1):0}%;right:${ok?(100-(max-lo)/span*100).toFixed(1):100}%"></i></span><span class="day-hi" aria-hidden="true">${ctemp(max)}</span></button>`;}).join('')}</div>`;
}
function planGuidance(){return guidanceForPlan({assessment:currentAssessment(),best:bestWindows()[0],activity:state.activity,hours:chosenHours(),stale:!ready()});}
function guidanceDetails(g){return '<p class="guidance-reason">'+E(g.reason)+'</p><div class="guidance-time">'+ico('clock',17)+'<div><span>Best 3 hours on '+E(relDay(state.date))+'</span><strong>'+E(g.time||'Try another day')+'</strong><small>'+E(g.timeNote)+'</small></div></div>'+(g.precautions.length?'<ul class="guidance-precautions">'+g.precautions.map(p=>'<li>'+ico('info',15)+'<span>'+E(p)+'</span></li>').join('')+'</ul>':'');}
const planLine=()=>`${E(state.activity)} · ${E(relDay(state.date,true))} · ${niceTime(readRange().start)}–${niceTime(readRange().end)}`;
const aiPossible=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
function planPanel(){
  const a=currentAssessment(),g=planGuidance();
  return `<section class="panel pad plan-panel" aria-labelledby="plan-title"><div class="panel-head"><div><h2 class="panel-label" id="plan-title">Your plan</h2><div class="panel-sub">${planLine()}</div></div><button class="text-button" data-action="nav" data-value="planner">${ico('edit',14)} Change</button></div>
  <div class="plan-body"><div class="plan-score">${riskGauge(a)}<span class="tag ${statusTag(a.status)}">${statusName(a.status)}</span></div><div class="advisor-box"><h3 class="guidance-summary ${g.status}">${E(g.summary)}</h3>${guidanceDetails(g)}</div></div>
  ${state.aiText&&ready()?'<div class="guidance-extra"><h3>More about your plan</h3><p>'+E(state.aiText)+'</p></div>':''}
  <div class="plan-actions"><button class="primary-btn" data-action="save-watch">${ico('plus',14)} Save this plan</button><button class="outline-btn" data-action="share">${ico('share',14)} Share</button>${aiPossible?`<button class="outline-btn" data-action="ai" ${g.status==='unknown'||state.aiLoading?'disabled':''} aria-busy="${state.aiLoading}">${ico('brain',14)} ${state.aiLoading?'Thinking…':'Explain more'}</button>`:''}</div><p class="guidance-feedback" role="status">${E(state.aiLabel||'')}</p><p class="advisor-disclaimer">Weather can change. Check again before you go, and follow official warnings.</p></section>`;
}
function detailTile(icon,label,value,sub=''){return `<div class="detail-tile"><span class="detail-label">${ico(icon,14)}${E(label)}</span><strong>${value}</strong><small>${sub}</small></div>`;}

/* ───────────────────────── Pages ───────────────────────── */
function todayPage(){
  const c=state.forecast?.current,now=currentHour(),day=getDay(todayISO()),next=state.forecast?upcomingHours(state.forecast,nowLocal(),25):[];
  const sunrise=day?.sunrise,sunset=day?.sunset,daylight=minutesBetween(sunrise,sunset),aq=state.airQuality?.usAqi??null;
  const fav=isFav(state.location);
  const actions=`<button class="outline-btn icon-only ${fav?'on':''}" data-action="favorite" aria-pressed="${fav}" title="${fav?'Remove from favourites':'Add to favourites'}" aria-label="${fav?'Remove from favourites':'Add to favourites'}">${ico('star',15)}</button><button class="outline-btn" data-action="share">${ico('share',15)} Share</button><button class="primary-btn" data-action="refresh">${ico('refresh',15)} Refresh</button>`;
  return `${head(E(state.location.name),`${E([state.location.admin1,state.location.country].filter(Boolean).join(', ')||'Local forecast')} · ${E(dateLabel(todayISO(),{weekday:'long',month:'long',day:'numeric'}))}`,actions,'Weather today')}${errorBanner()}
  <div class="today-top"><section class="panel weather-hero"><div class="hero-copy"><p class="hero-kicker"><span class="hero-frequency"></span> ${state.demo?'DEMO WEATHER':isStale()?'LAST KNOWN WEATHER':'RIGHT NOW'} <span class="hero-kicker-line"></span></p><div class="hero-city">${c?weatherName(c.weather_code,c.is_day):'Loading…'}</div><div class="hero-condition">${E(state.location.name)}${c?.time?' · '+E(fmtClock(c.time)):''}</div><div class="hero-temp">${c?ctemp(c.temperature_2m):'--°'}</div><div class="hero-feels">Feels like ${c?ctemp(c.apparent_temperature):'—'} <span class="hero-separator">/</span> H ${day?ctemp(day.max):'—'} · L ${day?ctemp(day.min):'—'}</div><span class="hero-tag"><i></i>${state.demo?'DEMO · NOT REAL WEATHER':isStale()?'OUT OF DATE · REFRESH':state.forecast?'LIVE FORECAST':'LOADING'}</span></div>${weatherArt(c?.weather_code??3)}</section>
  <section class="panel pad details-panel" aria-labelledby="details-title"><div class="panel-head"><div><h2 class="panel-label" id="details-title">Conditions</h2><div class="panel-sub">Right now${c?' · '+E(fmtClock(c.time)):''}</div></div>${ico('radar',16)}</div><div class="detail-grid">
    ${detailTile('wind','Wind',c?`${windArrow(c.wind_direction_10m)} ${cwind(c.wind_speed_10m)}`:'—',c?`${compass(c.wind_direction_10m)?'From the '+compass(c.wind_direction_10m)+' · ':''}gusts ${cwind(c.wind_gusts_10m??now?.gust)}`:'')}
    ${detailTile('droplet','Humidity',c?pct(c.relative_humidity_2m):'—',`${pct(day?.maxRain)} chance of rain today`)}
    ${detailTile('sun','UV index',now?fixed(now.uv):'—',now?`${uvLabel(now.uv)} now · max ${fixed(day?.uv)} today`:'')}
    ${detailTile('leaf','Air quality',aq!==null?String(Math.round(aq)):'—',aq!==null?`${aqiLabel(aq)} (US AQI)`:'Not available here')}
    ${detailTile('sunrise','Sunrise / sunset',`${fmtClock(sunrise)}`,`Sunset ${fmtClock(sunset)}${daylight?` · ${Math.floor(daylight/60)} h ${Math.round(daylight%60)} min of daylight`:''}`)}
    ${detailTile('gauge','Pressure',c&&numeric(c.pressure_msl)!==null?(state.units.precip==='in'?`${(c.pressure_msl*0.02953).toFixed(2)} inHg`:`${Math.round(c.pressure_msl)} hPa`):'—',now&&numeric(now.visibility)!==null?`Visibility ${state.units.precip==='in'?(now.visibility/1609).toFixed(1)+' mi':(now.visibility/1000).toFixed(now.visibility<10000?1:0)+' km'}`:'')}
  </div></section></div>${welcomeCard()}
  <section class="panel pad strip-panel" aria-labelledby="strip-title"><div class="panel-head"><div><h2 class="panel-label" id="strip-title">Next 24 hours</h2><div class="panel-sub">Temperature, chance of rain and wind (${windLabel()})</div></div><button class="text-button" data-action="nav" data-value="forecast">Hourly charts →</button></div>${hourStrip(next)}</section>
  <div class="today-bottom">${planPanel()}<section class="panel pad days-panel" aria-labelledby="days-title"><div class="panel-head"><div><h2 class="panel-label" id="days-title">10-day forecast</h2><div class="panel-sub">Pick a day to plan around it</div></div><button class="text-button" data-action="nav" data-value="forecast">All 16 days →</button></div>${dailyList(10)}</section></div>
  <section class="panel pad watch-panel"><div class="panel-head"><div><h2 class="panel-label">Saved plans</h2><div class="panel-sub">Your upcoming outings</div></div><button class="text-button" data-action="nav" data-value="watches">Manage →</button></div>${watchTable()}</section>
  ${footer()}`;
}
function footer(){return `<div class="footer-row"><span>ATMOS · Weather data by <a href="https://open-meteo.com/" class="tiny-link" target="_blank" rel="noopener">Open-Meteo</a> · Forecasts are estimates, not guarantees</span><span>${state.demo?'Demo · not real weather':state.fetchedAt?'Updated '+new Date(state.fetchedAt).toLocaleTimeString('en-CA',{timeZone:tz(),hour:'numeric',minute:'2-digit',timeZoneName:'short'}):'Waiting for weather data'} · Times are local to ${E(state.location.name)}</span></div>`;}
function watchStatus(w){
  if(watchIsPast(w))return {status:'past'};
  const snapshot=snapshots.get(locationKey(w)),forecast=state.demo?null:snapshot?.forecast;
  const available=forecast&&!watchErrors.has(locationKey(w))&&Date.now()-Date.parse(snapshot.fetchedAt)<1800000;
  const selected=available?completeWindow(hoursForDay(forecast,w.date),w.start,w.end):[];
  if(available&&!selected.length&&!forecast.daily.time.includes(w.date))return {status:'far'};
  return selected.length?assess(selected,w.activity):{status:'neutral'};
}
const watchLabel=r=>r.status==='past'?'PAST':r.status==='far'?'TOO FAR AHEAD':r.status==='neutral'?'CHECKING…':statusName(r.status);
function watchTable(){
  const list=state.watches.filter(w=>!watchIsPast(w)).sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start);
  if(!list.length)return `<div class="small-empty">No upcoming plans yet. <button class="link-btn" data-action="nav" data-value="planner">Plan an outing</button> and save it so ATMOS can keep an eye on the forecast.</div>`;
  return `<div style="overflow-x:auto"><table class="watch-table"><thead><tr><th>PLACE / ACTIVITY</th><th>DATE</th><th>TIME</th><th>FORECAST</th></tr></thead><tbody>${list.slice(0,5).map(w=>{const r=watchStatus(w);return `<tr><td><button class="loc-name link-row" data-action="open-watch" data-value="${E(w.id)}"><span class="loc-icon">${ico('pin',13)}</span><span>${E(w.place)}<br><small class="muted">${E(w.activity)}</small></span></button></td><td>${E(relDay(w.date))}</td><td>${niceTime(w.start)}–${niceTime(w.end)}</td><td><span class="tag ${statusTag(r.status)}">${watchLabel(r)}${r.score!=null?` · ${r.score}`:''}</span></td></tr>`;}).join('')}</tbody></table></div>`;
}
function dateStrip(){return `<div class="date-strip">${getDates().map(d=>{const i=getDates().indexOf(d),day=state.forecast.daily;return `<button class="date-pill ${d===state.date?'active':''}" data-action="date" data-value="${d}" aria-pressed="${d===state.date}"><small>${E(relDay(d))}</small>${wxIcon(day.weather_code[i],1,26)}<strong>${ctemp(day.temperature_2m_max[i])} <em>${ctemp(day.temperature_2m_min[i])}</em></strong><small>${pct(day.precipitation_probability_max[i])} rain</small></button>`;}).join('')}</div>`;}
function forecastPage(){
  const hours=getHours(),wet=rainWindows(),day=getDay(),daylight=minutesBetween(day?.sunrise,day?.sunset);
  const facts=[['High / low',day?`${ctemp(day.max)} / ${ctemp(day.min)}`:'—'],['Chance of rain',day?pct(day.maxRain):'—'],['Rain or snow total',day?cprecip(day.rainSum):'—'],['Strongest wind',day?`${cwind(day.wind)} · gusts ${cwind(day.gust)}`:'—'],['Highest UV',day&&numeric(day.uv)!==null?`${fixed(day.uv)} · ${uvLabel(day.uv)}`:'—'],['Sunrise',fmtClock(day?.sunrise)],['Sunset',fmtClock(day?.sunset)],['Daylight',daylight?`${Math.floor(daylight/60)} h ${Math.round(daylight%60)} min`:'—']];
  return `${head('16-day forecast','Pick a day, then look at the weather hour by hour.',`<button class="primary-btn" data-action="refresh">${ico('refresh',14)} Refresh</button>`,E(placeName(state.location)))}${errorBanner()}
  <section class="panel wide-panel"><div class="panel-head"><div><h2 class="panel-label">Choose a day</h2><div class="panel-sub">Daily high, low and chance of rain</div></div>${ico('calendar')}</div>${state.forecast?dateStrip():`<p class="small-empty">${state.loading?'Loading…':'No forecast loaded.'}</p>`}</section>
  <div class="grid-middle" style="margin-top:13px"><section class="panel chart-panel"><div class="panel-head"><div><h2 class="panel-label">${E(relDay(state.date,true))}, hour by hour</h2><div class="panel-sub">${state.demo?'Demo data':'Open-Meteo forecast'} · local time</div></div>${chartTabs()}</div><div class="chart-wrap">${renderMainChart(hours)}</div>${chartLegend()}${hourlyTable(hours)}</section>
  <section class="panel timeline-panel"><div class="panel-head"><div><h2 class="panel-label">Day summary</h2><div class="panel-sub">${E(day?weatherName(day.code):'')}</div></div>${day?wxIcon(day.code,1,30):ico('sun')}</div><div class="quick-facts">${facts.map(([k,v])=>`<div class="quick-fact"><small>${E(k)}</small><strong>${v}</strong></div>`).join('')}</div><button class="primary-btn full" data-action="plan-day" data-value="${E(state.date)}">${ico('compass',14)} Plan an outing on this day</button></section></div>
  <section class="panel wide-panel"><div class="panel-head"><div><h2 class="panel-label">When it might rain</h2><div class="panel-sub">Hours with at least a 40% chance, or at least ${state.units.precip==='in'?'0.01 in':'0.2 mm'} expected</div></div>${ico('droplet')}</div>${!hours.length?'<p class="small-empty">No hourly forecast for this day.</p>':wet.length?`<div class="ranked-slots">${wet.map(w=>`<div class="slot"><span class="tag caution">${ico('droplet',11)} WET SPELL</span><strong>${niceTime(w.start)} – ${niceTime(w.end)}</strong><small>Up to ${w.maxRain}% chance · about ${cprecip(w.amount)}</small></div>`).join('')}</div>`:'<p class="small-empty">No wet spells expected on this day.</p>'}</section>${footer()}`;
}
function hourOptions(from,to,selected){return Array.from({length:to-from+1},(_,i)=>i+from).map(x=>`<option value="${x}" ${x===selected?'selected':''}>${niceTime(x)}</option>`).join('');}
function plannerPage(){
  const a=currentAssessment(),best=bestWindows(),g=planGuidance(),{start,end}=readRange(),days=ready()?rankDays(state.forecast,state.activity,start,end):[];
  const topDay=days.filter(d=>d.status!=='unknown').sort(byQuality)[0];
  const today=todayISO(),dow=new Date(today+'T12:00:00Z').getUTCDay(),sat=addDays(today,(6-dow+7)%7),sun=addDays(sat,1);
  const quick=[['Today',today],['Tomorrow',addDays(today,1)],[dow===6?'Today (Sat)':'Saturday',sat],['Sunday',sun]].filter((x,i,arr)=>arr.findIndex(y=>y[1]===x[1])===i);
  const activities=[...new Set([...ACTIVITY_NAMES,state.activity])];
  const planHours=chosenHours();
  return `${head('Plan an outing','Tell ATMOS what you want to do. It checks every hour and finds the best time.',`<button class="outline-btn" data-action="share">${ico('share',14)} Share</button><button class="outline-btn" data-action="ics-current">${ico('download',14)} Add to calendar</button><button class="primary-btn" data-action="save-watch">${ico('plus',14)} Save plan</button>`,E(placeName(state.location)))}${errorBanner()}
  <section class="panel wide-panel"><div class="panel-head"><div><h2 class="panel-label">Your plan</h2><div class="panel-sub">Times are local to ${E(state.location.name)} (${E(tz())})</div></div>${ico('sliders')}</div>
  <div class="form-row"><div class="field"><label for="plan-place">Place</label><button id="plan-place" class="field-btn" data-action="focus-search">${ico('pin',14)} ${E(placeName(state.location))} <span>Change</span></button></div>
  <div class="field"><label for="plan-activity">Activity</label><select id="plan-activity" data-change="activity">${activities.map(x=>`<option ${x===state.activity?'selected':''}>${E(x)}</option>`).join('')}</select></div>
  <div class="field"><label for="plan-date">Date</label><input id="plan-date" type="date" data-change="date" value="${E(state.date)}" min="${E(today)}" ${getDates().length?`max="${E(getDates().at(-1))}"`:''}/></div>
  <div class="field"><label for="plan-start">From</label><select id="plan-start" data-change="start">${hourOptions(0,23,start)}</select></div>
  <div class="field"><label for="plan-end">Until</label><select id="plan-end" data-change="end">${hourOptions(1,24,end)}</select></div></div>
  <div class="chip-row" role="group" aria-label="Quick dates">${quick.map(([l,d])=>`<button class="chip ${d===state.date?'active':''}" data-action="date" data-value="${d}" aria-pressed="${d===state.date}">${E(l)}</button>`).join('')}</div></section>
  <div style="height:13px"></div>
  <div class="recommendation-large"><div><span class="tag ${statusTag(a.status)}">${statusName(a.status)}</span><h2>${E(g.summary)}</h2>${guidanceDetails(g)}</div><div class="gauge" style="flex-shrink:0">${riskGauge(a)}</div></div>
  <div style="height:13px"></div>
  <section class="panel wide-panel"><div class="panel-head"><div><h2 class="panel-label">Hour by hour during your plan</h2><div class="panel-sub">${planLine()}</div></div>${ico('clock')}</div>${planHours.length?hourStrip(planHours,{label:'Plan hours'}):`<p class="small-empty">${state.loading?'Loading…':'No complete forecast for these hours yet.'}</p>`}</section>
  <div class="grid-middle" style="margin-top:13px"><section class="panel wide-panel"><div class="panel-head"><div><h2 class="panel-label">Best days for ${E(state.activity.toLowerCase())}</h2><div class="panel-sub">Same hours (${niceTime(start)}–${niceTime(end)}) on every forecast day</div></div>${ico('calendar')}</div>${days.length?`<div class="best-days">${days.map(d=>`<button class="best-day ${d.date===state.date?'active':''} ${topDay&&d.date===topDay.date?'top':''}" data-action="date" data-value="${d.date}" aria-pressed="${d.date===state.date}"><small>${E(relDay(d.date))}</small><strong class="${d.status}">${d.score??'—'}</strong><span>${d.status==='unknown'?'No data':d.status==='go'?'Good':d.status==='caution'?'Caution':'Poor'}</span>${topDay&&d.date===topDay.date?'<em>BEST</em>':''}</button>`).join('')}</div><p class="micro-note">Scores are out of 100. Higher is better. Days further ahead are less certain.</p>`:`<p class="small-empty">${state.loading?'Loading…':'Load a live forecast to compare days.'}</p>`}</section>
  <section class="panel wide-panel"><div class="panel-head"><div><h2 class="panel-label">Best times on ${E(relDay(state.date))}</h2><div class="panel-sub">Top three-hour windows between 6 AM and 10 PM</div></div>${ico('compass')}</div>${best.length?`<div class="ranked-slots stack">${best.slice(0,3).map((b,i)=>`<button class="slot slot-btn" data-action="use-window" data-value="${b.start}-${b.end}"><span class="tag ${statusTag(b.status)}">#${i+1} ${statusName(b.status)}</span><strong>${niceTime(b.start)} – ${niceTime(b.end)}</strong><small>Score ${b.score}/100 · up to ${b.maxRain}% rain · ${cprecip(b.total)}</small><span class="slot-use">Use these hours →</span></button>`).join('')}</div>`:`<p class="small-empty">${state.loading?'Loading…':'No forecast for this day.'}</p>`}</section></div>${footer()}`;
}
function watchesPage(){
  const upcoming=state.watches.filter(w=>!watchIsPast(w)).sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start),past=state.watches.filter(watchIsPast);
  const card=w=>{const r=watchStatus(w);return `<div class="setting-row plan-row"><div class="plan-row-main"><span class="tag ${statusTag(r.status)}">${watchLabel(r)}${r.score!=null?` · ${r.score}/100`:''}</span><strong>${E(w.activity)} · ${E(w.place)}</strong><p>${E(dateLabel(w.date,{weekday:'long',month:'long',day:'numeric'}))} · ${niceTime(w.start)}–${niceTime(w.end)}${r.reason&&r.status!=='go'?' · '+E(r.reason):''}</p></div><div class="row-actions">${watchIsPast(w)?'':`<button class="outline-btn" data-action="open-watch" data-value="${E(w.id)}">${ico('arrow',14)} Open</button><button class="outline-btn" data-action="ics" data-value="${E(w.id)}" title="Download a calendar event">${ico('download',14)} Calendar</button>`}<button class="outline-btn" data-action="delete-watch" data-value="${E(w.id)}" aria-label="Remove ${E(w.activity)} on ${E(w.date)}">${ico('trash',14)} Remove</button></div></div>`;};
  return `${head('Saved plans','ATMOS rechecks these while this tab is open and tells you when the forecast changes.',`<button class="primary-btn" data-action="nav" data-value="planner">${ico('plus',14)} New plan</button>`,'Plans')}
  <section class="panel wide-panel"><div class="panel-head"><div><h2 class="panel-label">Upcoming · ${upcoming.length}</h2><div class="panel-sub">Saved in this browser (up to 30)</div></div>${ico('calendar')}</div>${upcoming.length?upcoming.map(card).join(''):`<div class="small-empty">Nothing saved yet. <button class="link-btn" data-action="nav" data-value="planner">Plan an outing</button>, then press “Save plan”.</div>`}</section>
  ${past.length?`<div style="height:13px"></div><section class="panel wide-panel past-plans"><div class="panel-head"><div><h2 class="panel-label">Past · ${past.length}</h2><div class="panel-sub">These dates have passed</div></div><button class="text-button" data-action="clear-past">${ico('trash',14)} Clear past plans</button></div>${past.map(card).join('')}</section>`:''}${footer()}`;
}
function alertsPage(){return `${head('Forecast updates','When the chance of rain for a saved plan changes a lot, it shows up here.',state.notices.length?`<button class="outline-btn" data-action="clear-alerts">${ico('trash',14)} Clear</button>`:'','Updates')}<div class="section-banner"><div><h2 class="banner-title">${state.notices.length?`${state.notices.length} update${state.notices.length===1?'':'s'}`:'No updates yet'}</h2><p>ATMOS checks while this tab is open. It is not an official warning service. For urgent alerts, follow your local weather service.</p></div><button class="outline-btn" data-action="notifications">${ico('bell',14)} ${state.notify?'Notifications on':'Turn on notifications'}</button></div><section class="panel wide-panel"><div class="alert-list">${state.notices.length?state.notices.map(x=>`<div class="alert-card"><div class="alert-icon">${ico(x.type==='caution'?'alert':'info',16)}</div><div><strong>${E(x.message)}</strong><small>${E(new Date(x.at).toLocaleString('en-CA',{dateStyle:'medium',timeStyle:'short'}))}</small></div></div>`).join(''):'<div class="small-empty">Save a plan and keep ATMOS open. If the chance of rain changes by 15 points or more, you will see it here.</div>'}</div></section>${footer()}`;}
function settingsPage(){
  const sel=(id,label,key,opts)=>`<select id="${id}" aria-label="${label}" data-change="${key}">${opts.map(([v,t])=>`<option value="${v}" ${String(key==='refresh-minutes'?state.refreshMinutes:state.units[key.split('-')[1]])===String(v)?'selected':''}>${t}</option>`).join('')}</select>`;
  return `${head('Settings','Make ATMOS work the way you like. Everything is saved in this browser.','','Settings')}
  <section class="panel wide-panel"><div class="panel-head"><div><h2 class="panel-label">Units</h2></div>${ico('thermo')}</div>
  <div class="setting-row"><div><strong>Temperature</strong></div>${sel('setting-unit','Temperature units','unit-temp',[['C','Celsius (°C)'],['F','Fahrenheit (°F)']])}</div>
  <div class="setting-row"><div><strong>Wind speed</strong></div>${sel('setting-wind','Wind units','unit-wind',[['kmh','km/h'],['mph','mph'],['ms','m/s']])}</div>
  <div class="setting-row"><div><strong>Rain amount</strong><p>Also changes pressure and visibility units.</p></div>${sel('setting-precip','Rain units','unit-precip',[['mm','Millimetres (mm)'],['in','Inches (in)']])}</div></section>
  <div style="height:13px"></div>
  <section class="panel wide-panel"><div class="panel-head"><div><h2 class="panel-label">Updates &amp; display</h2></div>${ico('settings')}</div>
  <div class="setting-row"><div><strong>Automatic refresh</strong><p>How often to check for a new forecast while this tab is open.</p></div>${sel('setting-refresh','Automatic refresh','refresh-minutes',[[5,'Every 5 minutes'],[10,'Every 10 minutes'],[30,'Every 30 minutes']])}</div>
  <div class="setting-row"><div><strong>Browser notifications</strong><p>Get a notification when a saved plan’s forecast changes. ATMOS must stay open in a tab.</p></div><button class="outline-btn" data-action="notifications">${ico('bell',14)} ${state.notify?'On':'Turn on'}</button></div>
  <div class="setting-row"><div><strong>Weather animations</strong><p>Your device’s reduced-motion setting is always respected.</p></div><button class="outline-btn" data-action="ambient-toggle" aria-pressed="${state.ambient}">${ico('sparkles',14)} ${state.ambient?'On · turn off':'Off · turn on'}</button></div>
  <div class="setting-row"><div><strong>Demo</strong><p>Try ATMOS with made-up weather. Never plan with demo data.</p></div><button class="outline-btn" data-action="${state.demo?'live':'demo'}">${state.demo?'Show real weather':'Show demo'}</button></div>
  <div class="setting-row"><div><strong>Install ATMOS</strong><p>On a phone, use your browser’s “Add to Home Screen”. On a computer, use the install icon in the address bar.</p></div><span class="page-chip">${matchMedia('(display-mode: standalone)').matches?'Installed':'Available'}</span></div>
  <div class="setting-row kbd-row"><div><strong>Keyboard shortcuts</strong><p><kbd>/</kbd> search · <kbd>1</kbd>–<kbd>6</kbd> switch pages · <kbd>R</kbd> refresh · <kbd>L</kbd> use my location</p></div></div>
  <div class="setting-row"><div><strong>Reset ATMOS</strong><p>Removes saved plans, places, updates and settings from this browser.</p></div><button class="outline-btn danger" data-action="reset">${ico('trash',14)} ${state.resetArmed?'Press again to erase':'Reset'}</button></div></section>
  <div style="height:13px"></div>
  <section class="panel wide-panel how-it-works"><div class="panel-head"><div><h2 class="panel-label">How ATMOS rates a plan</h2></div>${ico('info')}</div><ul class="explain-list">
  <li><strong>Postpone</strong> for thunderstorms, extreme heat or cold, very strong gusts (60+ km/h, or 50+ for cycling), heavy rain, or a 90%+ chance of rain.</li>
  <li><strong>Use caution</strong> for a 55%+ chance of rain (42%+ on hikes), 2+ mm of rain, gusts of 35+ km/h (30+ for cycling), ice or snow, heat for running and dog walks, cool beach days, or hikes after dark.</li>
  <li><strong>Good to go</strong> otherwise. The score out of 100 helps you compare times and days.</li>
  <li>Missing or out-of-date weather never counts as good weather: ATMOS asks you to refresh instead.</li></ul>
  <p class="micro-note">Forecast, air quality and place search by <a class="tiny-link" href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>. The animated artwork is decorative, not radar. Scores cannot promise a safe outing. Check official warnings and trail closures before you leave.</p></section>${footer()}`;
}

/* ───────────────────────── Render ───────────────────────── */
function render(){
  const root=$('#app');if(!root)return;
  const focused=document.activeElement,focusId=focused?.id,action=focused?.dataset.action,value=focused?.dataset.value;
  const strip=$('.hour-strip')?.scrollLeft;
  const pages={today:todayPage,forecast:forecastPage,planner:plannerPage,watches:watchesPage,alerts:alertsPage,settings:settingsPage};
  root.innerHTML=`<div class="shell ${state.ambient?'ambient-on':'ambient-off'}">${renderSidebar()}<main class="main">${renderTopbar()}<div class="content content-${state.view}" id="main-content" tabindex="-1">${pages[state.view]()}</div></main></div>`;
  document.title=`${state.location.name} · ${navItems.find(n=>n[0]===state.view)[2]} · ATMOS`;
  updateClock();
  if(strip&&$('.hour-strip'))$('.hour-strip').scrollLeft=strip;
  if(focusId&&focusId!=='searchInput')document.getElementById(focusId)?.focus();else if(action){[...document.querySelectorAll('[data-action]')].find(el=>el.dataset.action===action&&el.dataset.value===value)?.focus();}
}
function updateClock(){const clock=$('#liveClock');if(clock)clock.textContent=new Intl.DateTimeFormat('en-CA',{hour:'numeric',minute:'2-digit',hour12:true,timeZone:tz(),timeZoneName:'short'}).format(new Date());}

/* ───────────────────────── Search ───────────────────────── */
let debounceTimer,searchSeq=0;
function placeButton(x,i,kind){return `<button class="search-result" role="option" data-action="select-location" data-value="${kind}:${i}"><span><span class="sr-flag">${flag(x.country_code)||ico('pin',13)}</span>${E(x.name)}<br><small>${E([x.admin1,x.country].filter(Boolean).join(', '))}</small></span>${kind==='fav'?ico('star',13):kind==='recent'?ico('history',13):ico('arrow',13)}</button>`;}
function showQuickPlaces(){
  const node=$('#searchResults');if(!node)return;
  node.innerHTML=`<button class="search-result locate-row" data-action="locate"><span>${ico('locate',14)} Use my current location</span></button>${state.favorites.length?`<div class="search-group">Favourites</div>${state.favorites.map((x,i)=>placeButton(x,i,'fav')).join('')}`:''}${state.recents.length?`<div class="search-group">Recent</div>${state.recents.map((x,i)=>placeButton(x,i,'recent')).join('')}`:''}`;
  node.classList.remove('hide');$('#searchInput')?.setAttribute('aria-expanded','true');
}
function hideSearch(){$('#searchResults')?.classList.add('hide');$('#searchInput')?.setAttribute('aria-expanded','false');}
async function citySearch(query){
  const node=$('#searchResults'),seq=++searchSeq;if(!node)return;
  if(query.trim().length<2){showQuickPlaces();return;}
  node.classList.remove('hide');$('#searchInput')?.setAttribute('aria-expanded','true');node.innerHTML='<div class="search-hint">Searching…</div>';
  try{const response=await fetch('/api/search?q='+encodeURIComponent(query));const data=await response.json();if(!response.ok)throw Error(data.error||'Search is unavailable right now.');if(seq!==searchSeq)return;state.searchMatches=data.results||[];
    node.innerHTML=state.searchMatches.length?state.searchMatches.map((x,i)=>placeButton(x,i,'result')).join(''):'<div class="search-hint">No places found. Check the spelling, or try a nearby larger town.</div>';
  }catch(err){if(seq!==searchSeq)return;node.innerHTML=`<div class="search-hint">${E(err.message)}</div>`;}
}

/* ───────────────────────── Actions ───────────────────────── */
async function askAI(){if(currentAssessment().status==='unknown'||state.aiLoading)return;state.aiLoading=true;state.aiLabel=null;render();const context=JSON.stringify([state.location,state.date,state.start,state.end,state.activity,state.demo,state.fetchedAt]);const a=currentAssessment();try{
  const response=await fetch('/api/advice',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({place:state.location.name,date:state.date,activity:state.activity,timeWindow:`${niceTime(state.start)}–${niceTime(state.end)}`,verdict:statusName(a.status),metrics:{rainProbabilityPeak:a.maxRain,averageRainProbability:Math.round(a.avgRain),expectedRainMm:Number(a.total.toFixed(2)),maximumWindGustKmh:Math.round(a.maxWind),thunderstormForecast:a.thunder}})});
  const data=await response.json();if(!response.ok)throw Error(data.error||'unavailable');if(context!==JSON.stringify([state.location,state.date,state.start,state.end,state.activity,state.demo,state.fetchedAt]))return;state.aiText=data.advice;state.aiLabel='Here is a little more detail.';
 }catch{if(context!==JSON.stringify([state.location,state.date,state.start,state.end,state.activity,state.demo,state.fetchedAt]))return;state.aiText=null;state.aiLabel='Your forecast guidance is ready above.';}finally{state.aiLoading=false;render();}}
function saveWatch(){
  if(state.demo){toast('Switch to real weather before saving a plan.');return;}
  if(state.watches.filter(w=>!watchIsPast(w)).length>=30){toast('You can keep 30 plans. Remove one first.');return;}
  const {start,end}=readRange();
  const w={id:'watch-'+Date.now(),place:placeName(state.location),lat:state.location.latitude,lon:state.location.longitude,timezone:tz(),date:state.date,activity:state.activity,start,end};
  if(state.watches.some(x=>x.lat===w.lat&&x.lon===w.lon&&x.date===w.date&&x.start===w.start&&x.end===w.end&&x.activity===w.activity)){toast('This plan is already saved.');return;}
  state.watches=[w,...state.watches].slice(0,40);save('atmos.watches',state.watches);toast('Plan saved. ATMOS will keep checking its forecast.');render();
}
function shareURL(){
  const {start,end}=readRange(),p=new URLSearchParams({place:state.location.name,lat:String(state.location.latitude),lon:String(state.location.longitude),date:state.date,from:String(start),to:String(end),act:state.activity,tz:tz()});
  if(state.location.admin1)p.set('region',state.location.admin1);
  return `${location.origin}/?${p}`;
}
async function sharePlan(){
  const url=shareURL(),text=`${state.activity} in ${state.location.name}, ${dateLabel(state.date,{weekday:'long',month:'long',day:'numeric'})}, ${niceTime(readRange().start)}–${niceTime(readRange().end)}`;
  if(navigator.share){try{await navigator.share({title:'ATMOS plan',text,url});return;}catch(e){if(e.name==='AbortError')return;}}
  try{await navigator.clipboard.writeText(url);toast('Link copied. Anyone with it sees this plan and its forecast.');}catch{toast('Copy this link: '+url);}
}
// Converts a local wall-clock hour in an IANA time zone to UTC, handling daylight-saving shifts.
function zonedToUTC(date,hour,zone){
  const [y,m,d]=date.split('-').map(Number);let guess=Date.UTC(y,m-1,d,hour);
  for(let i=0;i<2;i++){const local=localTime(guess/1000,zone);const asUTC=Date.parse(local+':00Z');guess+=Date.UTC(y,m-1,d,hour)-asUTC;}
  return new Date(guess);
}
function downloadICS(plan){
  const zone=validTz(plan.timezone)?plan.timezone:tz(),stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const esc=s=>String(s).replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n');
  const url=`${location.origin}/?${new URLSearchParams({place:plan.place.split(',')[0],lat:plan.lat,lon:plan.lon,date:plan.date,from:plan.start,to:plan.end,act:plan.activity,tz:zone})}`;
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ATMOS//Weather planner//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',`UID:${plan.id||Date.now()}@atmos`,`DTSTAMP:${stamp(new Date())}`,`DTSTART:${stamp(zonedToUTC(plan.date,plan.start,zone))}`,`DTEND:${stamp(zonedToUTC(plan.date,plan.end,zone))}`,`SUMMARY:${esc(plan.activity+' · '+plan.place)}`,`LOCATION:${esc(plan.place)}`,`GEO:${plan.lat};${plan.lon}`,`DESCRIPTION:${esc('Check the latest forecast before you go: '+url)}`,`URL:${url}`,'BEGIN:VALARM','TRIGGER:-PT12H','ACTION:DISPLAY',`DESCRIPTION:${esc('Check the weather for '+plan.activity)}`,'END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));a.download=`atmos-${plan.activity.toLowerCase().replace(/[^a-z0-9]+/g,'-')}-${plan.date}.ics`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);
  toast('Calendar event downloaded. Open it to add it to your calendar.');
}
function openWatch(w){
  Object.assign(state,{date:w.date,start:w.start,end:w.end,activity:w.activity,view:'planner'});savePlan();
  const [name,...rest]=w.place.split(',');
  if(locationKey(w)===locationKey(state.location)){render();return;}
  setLocation({name:name.trim(),admin1:rest.join(',').trim(),latitude:w.lat,longitude:w.lon,timezone:w.timezone},{remember:false});
}
function go(view){state.view=view;render();window.scrollTo({top:0});document.querySelector('h1')?.focus({preventScroll:true});}
async function handleAction(el){
  const act=el.dataset.action,val=el.dataset.value;
  if(act==='nav')return go(val);
  if(act==='open-watch'){const w=state.watches.find(w=>w.id===val);if(w)openWatch(w);return;}
  if(act==='ambient-toggle'){state.ambient=!state.ambient;save('atmos.ambient',state.ambient);render();toast(state.ambient?'Weather animations on.':'Weather animations off.');return;}
  if(act==='refresh'){if(state.demo)toast('This is the demo. Choose “Show real weather” to get live data.');else await loadForecast();return;}
  if(act==='demo'){state.demo=true;state.aiText=null;await loadForecast();toast('Demo: all weather is made up.');return;}
  if(act==='live'){Object.assign(state,{demo:false,forecast:null,fetchedAt:null});history.replaceState(null,'',location.pathname);restoreCachedForecast();await loadForecast();return;}
  if(act==='date'){state.date=val;state.aiText=null;savePlan();render();return;}
  if(act==='pick-day'){state.date=val;savePlan();return go('forecast');}
  if(act==='plan-day'){state.date=val;savePlan();return go('planner');}
  if(act==='use-window'){const [s,e]=val.split('-').map(Number);state.start=s;state.end=e;savePlan();render();toast(`Plan set to ${niceTime(s)}–${niceTime(e)}.`);return;}
  if(act==='chart'){state.chartMode=val;render();return;}
  if(act==='ai'){await askAI();return;}
  if(act==='save-watch'){saveWatch();return;}
  if(act==='share'){await sharePlan();return;}
  if(act==='ics'){const w=state.watches.find(w=>w.id===val);if(w)downloadICS(w);return;}
  if(act==='ics-current'){const {start,end}=readRange();downloadICS({id:'plan-'+Date.now(),place:placeName(state.location),lat:state.location.latitude,lon:state.location.longitude,timezone:tz(),date:state.date,start,end,activity:state.activity});return;}
  if(act==='delete-watch'){const removed=state.watches.find(w=>w.id===val);state.watches=state.watches.filter(w=>w.id!==val);save('atmos.watches',state.watches);render();if(removed)toast(`Removed ${removed.activity} on ${dateLabel(removed.date)}.`);return;}
  if(act==='clear-past'){state.watches=state.watches.filter(w=>!watchIsPast(w));save('atmos.watches',state.watches);render();toast('Past plans cleared.');return;}
  if(act==='clear-alerts'){state.notices=[];save('atmos.notices',[]);render();return;}
  if(act==='locate'){hideSearch();useMyLocation();return;}
  if(act==='focus-search'){const input=$('#searchInput');input?.focus();showQuickPlaces();return;}
  if(act==='favorite'){const key=locationKey(state.location);if(isFav(state.location)){state.favorites=state.favorites.filter(f=>locationKey(f)!==key);toast('Removed from favourites.');}else{state.favorites=[{...state.location},...state.favorites].slice(0,8);toast('Added to favourites. Find it in the search box.');}save('atmos.favorites',state.favorites);render();return;}
  if(act==='dismiss-welcome'){state.welcomed=true;save('atmos.welcomed',true);render();return;}
  if(act==='select-location'){
    const [kind,i]=val.split(':'),list=kind==='fav'?state.favorites:kind==='recent'?state.recents:state.searchMatches,match=list[Number(i)];if(!match)return;
    hideSearch();const input=$('#searchInput');if(input)input.value='';
    if(!state.welcomed){state.welcomed=true;save('atmos.welcomed',true);}
    await setLocation(match);toast('Now showing '+match.name);return;
  }
  if(act==='notifications'){if(!('Notification' in window)){toast('This browser does not support notifications.');return;}const permission=await Notification.requestPermission();state.notify=permission==='granted';toast(state.notify?'Notifications on while ATMOS is open.':'Notifications were not allowed.');render();return;}
  if(act==='reset'){
    if(!state.resetArmed){state.resetArmed=true;render();setTimeout(()=>{if(state.resetArmed){state.resetArmed=false;render();}},5000);return;}
    try{Object.keys(localStorage).filter(k=>k.startsWith('atmos.')).forEach(k=>localStorage.removeItem(k));}catch{}
    location.href=location.pathname;return;
  }
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-action]');if(el){e.preventDefault();handleAction(el);}else if(!e.target.closest('.searchbox'))hideSearch();});
document.addEventListener('focusin',e=>{if(e.target.id==='searchInput'&&!e.target.value)showQuickPlaces();});
document.addEventListener('input',e=>{if(e.target.id==='searchInput'){clearTimeout(debounceTimer);const q=e.target.value;debounceTimer=setTimeout(()=>citySearch(q),300);}});
document.addEventListener('change',e=>{const element=e.target,which=element.dataset.change,value=element.value;if(!which)return;
  if(which==='date'){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return;state.date=value;}
  if(which==='activity')state.activity=value;
  if(which==='start'){state.start=Number(value);if(state.end<=state.start)state.end=Math.min(24,state.start+3);}
  if(which==='end'){state.end=Number(value);if(state.start>=state.end)state.start=Math.max(0,state.end-3);}
  if(['date','activity','start','end'].includes(which)){state.aiText=null;state.aiLabel=null;savePlan();}
  if(which.startsWith('unit-')){state.units[which.slice(5)]=value;save('atmos.unitPrefs',state.units);try{localStorage.removeItem('atmos.units');}catch{}}
  if(which==='refresh-minutes'){state.refreshMinutes=Number(value);save('atmos.refreshMinutes',state.refreshMinutes);}
  render();});
function showChartInspector(target){
  const element=target?.closest?.('[data-chart-hour]'),tooltip=$('#chartFloating');
  if(!tooltip||!element)return;
  const [first,...rest]=element.dataset.chartLines.split('|');
  tooltip.hidden=false;tooltip.innerHTML=`<span class="chart-inspector-time">${E(element.dataset.chartHour)}</span><strong>${E(first)}</strong>${rest.map(l=>`<span>${E(l)}</span>`).join('')}`;
  tooltip.style.left=`${Math.max(12,Math.min(80,Number(element.dataset.chartX)))}%`;tooltip.style.top=`${Math.max(5,Number(element.dataset.chartY)-17)}%`;
  document.querySelectorAll('.chart-hit.active').forEach(x=>x.classList.remove('active'));element.classList.add('active');
}
const hideInspector=()=>{const tip=$('#chartFloating');if(tip)tip.hidden=true;document.querySelectorAll('.chart-hit.active').forEach(x=>x.classList.remove('active'));};
document.addEventListener('pointerover',event=>showChartInspector(event.target));
document.addEventListener('focusin',event=>showChartInspector(event.target));
document.addEventListener('pointerout',event=>{if(event.target?.closest?.('.chart-hit'))hideInspector();});
document.addEventListener('focusout',event=>{if(event.target?.closest?.('.chart-hit'))hideInspector();});
document.addEventListener('keydown',e=>{
  const results=[...document.querySelectorAll('#searchResults:not(.hide) .search-result')];
  if(e.key==='Escape'){hideSearch();if(e.target.id==='searchInput')e.target.blur();return;}
  if(e.target.id==='searchInput'){
    if(e.key==='ArrowDown'&&results.length){results[0].focus();e.preventDefault();}
    if(e.key==='Enter'){const first=results.find(r=>r.dataset.action==='select-location'&&r.dataset.value.startsWith('result'));if(first){first.click();e.preventDefault();}}
    return;
  }
  if(e.target.closest?.('#searchResults')&&results.length&&['ArrowDown','ArrowUp'].includes(e.key)){
    const i=results.indexOf(e.target);results[(i+(e.key==='ArrowDown'?1:-1)+results.length)%results.length].focus();e.preventDefault();return;
  }
  if(isTyping(e.target)||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='/'){$('#searchInput')?.focus();e.preventDefault();return;}
  if(/^[1-6]$/.test(e.key)){go(navItems[Number(e.key)-1][0]);return;}
  if(e.key==='r'||e.key==='R'){handleAction({dataset:{action:'refresh'}});return;}
  if(e.key==='l'||e.key==='L'){useMyLocation();}
});
window.addEventListener('online',()=>{if(!state.demo)loadForecast({quiet:true});});
function start(){
  restoreCachedForecast();render();loadForecast();
  setInterval(updateClock,30000);
  setInterval(()=>{if(!state.demo&&document.visibilityState==='visible'&&Date.now()-(new Date(state.fetchedAt||0)).getTime()>=state.refreshMinutes*60*1000)loadForecast({quiet:true});},60000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!state.demo&&state.fetchedAt&&Date.now()-Date.parse(state.fetchedAt)>state.refreshMinutes*60000)loadForecast({quiet:true});});
  if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('/sw.js').catch(()=>{});
}
start();
