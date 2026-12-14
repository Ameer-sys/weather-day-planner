// Deterministic, offline stand-in for Open-Meteo used by the browser checks (never by the app).
const TZ={'America/Toronto':-5,'Europe/London':0,'Asia/Tokyo':9};
export function fakeFetch(url){
  const u=new URL(url);
  if(u.hostname.startsWith('geocoding')){
    const q=(u.searchParams.get('name')||'').toLowerCase();
    const all=[{id:1,name:'Hamilton',admin1:'Ontario',country:'Canada',country_code:'CA',latitude:43.2557,longitude:-79.8711,timezone:'America/Toronto'},{id:2,name:'Waterloo',admin1:'Ontario',country:'Canada',country_code:'CA',latitude:43.4668,longitude:-80.5164,timezone:'America/Toronto'},{id:3,name:'London',admin1:'England',country:'United Kingdom',country_code:'GB',latitude:51.5085,longitude:-0.1257,timezone:'Europe/London'},{id:4,name:'Tokyo',admin1:'Tokyo',country:'Japan',country_code:'JP',latitude:35.6895,longitude:139.6917,timezone:'Asia/Tokyo'},{id:5,name:'Toronto',admin1:'Ontario',country:'Canada',country_code:'CA',latitude:43.7001,longitude:-79.4163,timezone:'America/Toronto'}];
    return Promise.resolve(Response.json({results:all.filter(x=>x.name.toLowerCase().startsWith(q.slice(0,3)))}));
  }
  const lat=Number(u.searchParams.get('latitude')),lon=Number(u.searchParams.get('longitude'));
  const tz=lon>100?'Asia/Tokyo':Math.abs(lon)<5?'Europe/London':'America/Toronto',off=TZ[tz];
  const days=Number(u.searchParams.get('forecast_days')||16);
  const now=Date.now()/1000, dayStart=Math.floor((now+off*3600)/86400)*86400-off*3600;
  const n=days*24+1, H={time:[]};
  const hk=(u.searchParams.get('hourly')||'').split(',');for(const k of hk)H[k]=[];
  for(let i=0;i<n;i++){const t=dayStart+i*3600,h=i%24,d=Math.floor(i/24);H.time.push(t);
    const rain=Math.max(0,Math.min(100,Math.round(25+35*Math.sin(d*1.3+h/5)+(d===1&&h>13&&h<19?40:0))));
    const temp=+( -2+ 6*Math.sin((h-9)/24*2*Math.PI)+3*Math.sin(d*.7)).toFixed(1);
    const v={temperature_2m:temp,apparent_temperature:+(temp-3).toFixed(1),precipitation_probability:rain,precipitation:rain>55?+((rain-50)/25).toFixed(1):0,weather_code:rain>80&&d===4?95:rain>70?(temp<1?73:63):rain>50?61:rain>30?3:h%5?1:0,wind_speed_10m:+(10+8*Math.sin(h/3+d)).toFixed(1),wind_gusts_10m:+(22+14*Math.abs(Math.sin(h/4+d))).toFixed(1),wind_direction_10m:(h*15+d*40)%360,relative_humidity_2m:60+Math.round(20*Math.sin(h/6)),cloud_cover:Math.min(100,rain+20),visibility:20000,uv_index:h>7&&h<17?+(3*Math.sin((h-7)/10*Math.PI)).toFixed(1):0,is_day:h>=7&&h<17?1:0,dew_point_2m:temp-4};
    for(const k of hk)H[k].push(v[k]??0);}
  const D={time:[]};const dk=(u.searchParams.get('daily')||'').split(',');for(const k of dk)D[k]=[];
  for(let d=0;d<days;d++){const t=dayStart+d*86400;D.time.push(t);for(const k of dk){D[k].push(k==='sunrise'?t+7.6*3600:k==='sunset'?t+16.8*3600:k==='uv_index_max'?2.8:k==='daylight_duration'?33000:0);}}
  const C={time:Math.floor(now/900)*900,interval:900};for(const k of (u.searchParams.get('current')||'').split(','))C[k]=k==='temperature_2m'?1.4:k==='apparent_temperature'?-2.6:k==='weather_code'?3:k==='relative_humidity_2m'?71:k==='wind_speed_10m'?17:k==='wind_direction_10m'?250:k==='wind_gusts_10m'?31:k==='is_day'?1:k==='cloud_cover'?80:k==='pressure_msl'?1016:k==='uv_index'?1.2:0;
  const aq=u.hostname.startsWith('air-quality');
  if(aq)return Promise.resolve(Response.json({timezone:tz,current:{time:C.time,us_aqi:38,european_aqi:22,pm2_5:7.1}}));
  return Promise.resolve(Response.json({latitude:lat,longitude:lon,timezone:tz,utc_offset_seconds:off*3600,current:C,hourly:H,daily:D}));
}
