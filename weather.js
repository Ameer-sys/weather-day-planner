// Shared, side-effect-free forecast interpretation. No browser or network dependencies.
export const numeric = value => typeof value === 'number' && Number.isFinite(value) ? value : null;
const formatters = new Map();
export function localTime(seconds, timezone='UTC') {
  if (!Number.isFinite(seconds)) return null;
  if (!formatters.has(timezone)) formatters.set(timezone,new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}));
  const p=Object.fromEntries(formatters.get(timezone).formatToParts(new Date(seconds*1000)).map(x=>[x.type,x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
export function normalizeForecast(raw) {
  if (!raw?.hourly?.time?.length || !raw.timezone || !raw.daily?.time?.length) throw new Error('Weather provider returned an incomplete forecast.');
  const length=raw.hourly.time.length;
  if(['precipitation_probability','precipitation','temperature_2m','wind_speed_10m','wind_gusts_10m','weather_code'].some(k=>!Array.isArray(raw.hourly[k])||raw.hourly[k].length!==length))throw new Error('Weather provider returned incomplete hourly measurements.');
  new Intl.DateTimeFormat('en',{timeZone:raw.timezone});
  if (typeof raw.hourly.time[0] !== 'number') return raw; // Explicit legacy demo uses interval-start local labels.
  const f=structuredClone(raw), h=f.hourly, epochs=[...h.time];
  h.epoch=epochs;
  h.time=epochs.map(t=>localTime(t,f.timezone));
  h.offset=epochs.map(t=>new Intl.DateTimeFormat('en',{timeZone:f.timezone,timeZoneName:'shortOffset',hour:'numeric'}).formatToParts(t*1000).find(p=>p.type==='timeZoneName').value);
  // Open-Meteo precipitation and gusts describe the preceding hour. Label by interval START.
  for (const key of ['precipitation_probability','precipitation','wind_gusts_10m']) h[key]=epochs.map((_,i)=>numeric(raw.hourly[key]?.[i+1]));
  if(f.current) f.current.time=localTime(f.current.time,f.timezone);
  // Provider daily buckets use a fixed offset. Recompute aggregates by actual local date.
  const dates=[...new Set(h.time.map(t=>t.slice(0,10)))];
  const daily={time:dates};
  for(const key of ['temperature_2m_max','temperature_2m_min','precipitation_probability_max','precipitation_sum','weather_code','wind_speed_10m_max','wind_gusts_10m_max','uv_index_max']) daily[key]=[];
  daily.sunrise=dates.map(d=>raw.daily.sunrise?.map(t=>localTime(t,f.timezone)).find(t=>t?.startsWith(d))??null);
  daily.sunset=dates.map(d=>raw.daily.sunset?.map(t=>localTime(t,f.timezone)).find(t=>t?.startsWith(d))??null);
  for(const d of dates){
    const rows=hoursForDay(f,d);
    const aggregate=(key,fn)=>rows.length&&rows.every(r=>numeric(r[key])!==null)?fn(rows.map(r=>r[key])):null;
    daily.temperature_2m_max.push(aggregate('temp',v=>Math.max(...v)));
    daily.temperature_2m_min.push(aggregate('temp',v=>Math.min(...v)));
    daily.precipitation_probability_max.push(aggregate('rain',v=>Math.max(...v)));
    daily.precipitation_sum.push(aggregate('amount',v=>v.reduce((a,b)=>a+b,0)));
    daily.weather_code.push(aggregate('weather',v=>Math.max(...v)));
    daily.wind_speed_10m_max.push(aggregate('wind',v=>Math.max(...v)));
    daily.wind_gusts_10m_max.push(aggregate('gust',v=>Math.max(...v)));
    daily.uv_index_max.push(rows.some(r=>r.uv!==null)?Math.max(...rows.filter(r=>r.uv!==null).map(r=>r.uv)):null);
  }
  f.daily=daily;
  f.intervalConvention='Hourly precipitation and gusts cover the hour starting at the displayed time; temperature and weather code are instantaneous.';
  return f;
}
export function hourRow(forecast,i){
  const h=forecast.hourly,t=h.time[i];
  return {time:t,epoch:h.epoch?.[i],offset:h.offset?.[i]||'',hour:Number(t.slice(11,13)),rain:numeric(h.precipitation_probability?.[i]),amount:numeric(h.precipitation?.[i]),temp:numeric(h.temperature_2m?.[i]),wind:numeric(h.wind_speed_10m?.[i]),gust:numeric(h.wind_gusts_10m?.[i]),weather:numeric(h.weather_code?.[i]),feels:numeric(h.apparent_temperature?.[i]),uv:numeric(h.uv_index?.[i]),dir:numeric(h.wind_direction_10m?.[i]),isDay:numeric(h.is_day?.[i]),humidity:numeric(h.relative_humidity_2m?.[i]),cloud:numeric(h.cloud_cover?.[i]),visibility:numeric(h.visibility?.[i])};
}
export function hoursForDay(forecast,day){
  const times=forecast?.hourly?.time||[];
  return times.flatMap((t,i)=>t.startsWith(day)?[hourRow(forecast,i)]:[]);
}
// The next `count` hours starting with the hour that contains `nowLocal` (YYYY-MM-DDTHH:MM, location time).
export function upcomingHours(forecast,nowLocal,count=24){
  const times=forecast?.hourly?.time||[],key=nowLocal.slice(0,13);
  let start=times.findIndex(t=>t.slice(0,13)>=key);if(start<0)return [];
  return times.slice(start,start+count).map((_,k)=>hourRow(forecast,start+k));
}
export const selectHours=(hours,start,end)=>hours.filter(h=>h.hour>=start&&h.hour<end);
export function completeWindow(hours,start,end){
  const selected=selectHours(hours,start,end);
  if(!selected.length)return [];
  // UTC continuity also permits repeated local hours at fall-back and skipped spring hours.
  if(selected.every(h=>Number.isFinite(h.epoch))){
    if(selected[0].hour!==start||selected.at(-1).hour!==end-1||selected.some((h,i)=>i&&h.epoch-selected[i-1].epoch!==3600))return [];
  }else if(selected.length!==end-start||selected.some((h,i)=>h.hour!==start+i))return [];
  return selected;
}
// Activity profiles tune the shared rules. Unknown activities fall back to the general rules.
export const ACTIVITIES={
  'Waterfall hike & picnic':{hike:true},
  'Hiking':{hike:true},
  'Picnic':{},
  'Cycling':{windCaution:30,windNoGo:50},
  'Running':{heatCaution:27},
  'Dog walk':{heatCaution:27},
  'Photography':{},
  'Beach day':{coolCaution:20,sun:true},
  'Golf':{windCaution:40},
  'Gardening':{},
  'Outdoor event':{},
};
export const ACTIVITY_NAMES=Object.keys(ACTIVITIES);
export const profileFor=activity=>ACTIVITIES[activity]||(/hik(e|ing)|waterfall|trail/i.test(activity)?{hike:true}:{});
export function assess(hours,activity='Picnic'){
  const unknown={status:'unknown',score:null,maxRain:null,avgRain:null,total:null,maxWind:null,thunder:false,factor:null,reason:'Complete forecast data is unavailable for this window.'};
  if(!hours.length||hours.some(x=>['rain','amount','temp','wind','gust','weather'].some(k=>numeric(x[k])===null)))return unknown;
  const p=profileFor(activity),windCaution=p.windCaution??35,windNoGo=p.windNoGo??60,heatCaution=p.heatCaution??32;
  const feels=x=>numeric(x.feels)??x.temp;
  const maxRain=Math.max(...hours.map(x=>x.rain)),avgRain=hours.reduce((s,x)=>s+x.rain,0)/hours.length,total=hours.reduce((s,x)=>s+x.amount,0),maxWind=Math.max(...hours.map(x=>Math.max(x.gust,x.wind))),thunder=hours.some(x=>x.weather>=95),isHike=!!p.hike,freezing=hours.some(x=>x.temp<=0),snow=hours.some(x=>(x.weather>=71&&x.weather<=77)||(x.weather>=85&&x.weather<=86)),extreme=hours.some(x=>x.temp>=35||x.temp<=-15);
  const maxFeels=Math.max(...hours.map(feels)),maxTemp=Math.max(...hours.map(x=>x.temp));
  const heat=!extreme&&maxFeels>=heatCaution,cool=!!p.coolCaution&&maxTemp<p.coolCaution;
  const darkHours=hours.filter(x=>x.isDay===0).length,dark=darkHours>0&&isHike;
  const uvMax=hours.some(x=>numeric(x.uv)!==null)?Math.max(...hours.filter(x=>numeric(x.uv)!==null).map(x=>x.uv)):null;
  const score=Math.round(Math.max(4,Math.min(100,100-avgRain*.5-maxRain*.17-total*6-Math.max(0,maxWind-(windCaution-15))*.8-(isHike?8:0)-(thunder?45:0)-(freezing||snow?20:0)-(extreme?30:0)-(heat?12:0)-(cool?15:0)-(dark?10:0))));
  let status='go';if(thunder||maxWind>=windNoGo||total>=7||maxRain>=90||(isHike&&total>=4)||extreme)status='no-go';else if(maxRain>=55||total>=2||maxWind>=windCaution||(isHike&&maxRain>=42)||freezing||snow||heat||cool||dark)status='caution';
  const factor=thunder?'thunder':extreme?'extreme':maxWind>=windNoGo?'wind':freezing||snow?'ice':maxRain>=55?'rain':total>=2?'amount':maxWind>=windCaution?'wind':heat?'heat':cool?'cool':dark?'dark':isHike&&maxRain>=42?'wet-trail':'fair';
  const reason={thunder:'Thunderstorms are forecast. Avoid exposed trails.',extreme:'Extreme temperatures make this plan unsuitable.',wind:`Wind gusts may reach ${Math.round(maxWind)} km/h.`,ice:'Freezing or snowy conditions may make surfaces slippery.',rain:`Precipitation probability reaches ${maxRain}% during the selected window.`,amount:`${total.toFixed(1)} mm of precipitation forecast during your selected hours.`,heat:`It may feel like ${Math.round(maxFeels)}°C.`,cool:`Highs near ${Math.round(maxTemp)}°C are cool for this activity.`,dark:'Part of this plan is after dark.','wet-trail':'A wet trail could be slippery near waterfalls.',fair:'Relatively favourable conditions in the selected window.'}[factor];
  return {status,score,maxRain,avgRain,total,maxWind,thunder,factor,reason,maxFeels,maxTemp,uvMax,darkHours};
}
// Rank by status first, so a 'go' window always beats a 'caution' one, then by score.
const statusRank={go:0,caution:1,'no-go':2,unknown:3};
export const byQuality=(a,b)=>statusRank[a.status]-statusRank[b.status]||(b.score??-1)-(a.score??-1)||(a.start??0)-(b.start??0);
export function bestWindows(hours,activity,n=3,from=8,to=20){
  const out=[];
  for(let start=from;start<=to-n;start++){
    const slice=selectHours(hours,start,start+n);
    if(slice.length!==n||slice.some((h,i)=>h.hour!==start+i||(i&&h.epoch&&h.epoch-slice[i-1].epoch!==3600)))continue;
    const a=assess(slice,activity);if(a.status!=='unknown')out.push({...a,start,end:start+n});
  }
  return out.sort(byQuality);
}
// Rank every forecast day for the same activity and hours ("When should I go?").
export function bestDays(forecast,activity,start,end){
  return (forecast?.daily?.time||[]).map(date=>{
    const hours=completeWindow(hoursForDay(forecast,date),start,end);
    return {date,...(hours.length?assess(hours,activity):assess([],activity))};
  });
}
export function compareForecasts(oldData,newData,watch){
  const a=completeWindow(hoursForDay(oldData,watch.date),watch.start,watch.end),b=completeWindow(hoursForDay(newData,watch.date),watch.start,watch.end);
  if(!a.length||a.length!==b.length||a.some((x,i)=>x.time!==b[i].time||x.epoch!==b[i].epoch||numeric(x.rain)===null||numeric(b[i].rain)===null))return null;
  const oldPeak=Math.max(...a.map(x=>x.rain)),newPeak=Math.max(...b.map(x=>x.rain));
  return Math.abs(newPeak-oldPeak)>=15?{oldPeak,newPeak}:null;
}
