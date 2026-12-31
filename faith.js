// Version 1.03: religion, automatic prayer times, liquid glass and animations.
(()=>{
// name, latitude, longitude, UTC offset (7 WIB, 8 WITA, 9 WIT)
const CITIES=[
['Jakarta',-6.175,106.827,7],['Bogor',-6.595,106.817,7],['Depok',-6.402,106.794,7],['Tangerang',-6.178,106.632,7],['Bekasi',-6.238,106.976,7],['Serang',-6.120,106.150,7],['Bandung',-6.915,107.610,7],['Cirebon',-6.732,108.552,7],['Semarang',-6.967,110.420,7],['Surakarta',-7.575,110.824,7],['Yogyakarta',-7.797,110.370,7],['Surabaya',-7.257,112.752,7],['Malang',-7.967,112.633,7],['Banda Aceh',5.548,95.324,7],['Medan',3.595,98.672,7],['Padang',-0.947,100.417,7],['Pekanbaru',0.507,101.448,7],['Batam',1.083,104.030,7],['Tanjung Pinang',0.918,104.447,7],['Jambi',-1.610,103.613,7],['Bengkulu',-3.800,102.266,7],['Palembang',-2.991,104.757,7],['Pangkal Pinang',-2.129,106.114,7],['Bandar Lampung',-5.429,105.262,7],['Pontianak',-0.026,109.343,7],['Palangka Raya',-2.210,113.913,7],
['Banjarmasin',-3.319,114.590,8],['Balikpapan',-1.265,116.831,8],['Samarinda',-0.502,117.154,8],['Tanjung Selor',2.838,117.365,8],['Denpasar',-8.650,115.217,8],['Mataram',-8.583,116.117,8],['Kupang',-10.178,123.597,8],['Makassar',-5.148,119.432,8],['Mamuju',-2.678,118.889,8],['Palu',-0.899,119.871,8],['Kendari',-3.998,122.513,8],['Gorontalo',0.544,123.057,8],['Manado',1.475,124.842,8],
['Ambon',-3.695,128.181,9],['Ternate',0.790,127.384,9],['Sorong',-0.876,131.256,9],['Manokwari',-0.861,134.062,9],['Nabire',-3.367,135.497,9],['Jayapura',-2.533,140.717,9],['Merauke',-8.499,140.404,9]];
const RELIGIONS={
islam:['Islam','Calculated for your city: Subuh 20°, Isya 18°, plus 2 minutes. Check against your mosque or the official Kemenag schedule.',null],
protestant:['Christianity (Protestant)','There are no fixed prayer times. These are suggestions.',[['Morning devotion','06:00'],['Evening devotion','20:00']]],
catholic:['Catholicism','The traditional Angelus hours.',[['Morning Angelus','06:00'],['Midday Angelus','12:00'],['Evening Angelus','18:00']]],
hindu:['Hinduism','Tri Sandhya, at its usual three times.',[['Morning Tri Sandhya','06:00'],['Midday Tri Sandhya','12:00'],['Evening Tri Sandhya','18:00']]],
buddha:['Buddhism','Times differ between traditions. These are suggestions.',[['Morning puja','06:00'],['Evening puja','18:00']]],
khonghucu:['Confucianism (Khonghucu)','Times differ by household and temple. These are suggestions.',[['Morning prayer','06:00'],['Evening prayer','18:00']]]};
const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI,fix=(x,n)=>((x%n)+n)%n;
function city(){return extra.custom||CITIES.find(c=>c[0]===extra.city)||CITIES[0]}
function times(date,[,lat,lng,tz]){
 const D=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/864e5+2440587.5+.5-lng/360-2451545;
 const g=rad(fix(357.529+.98560028*D,360)),q=fix(280.459+.98564736*D,360),L=rad(q+1.915*Math.sin(g)+.02*Math.sin(2*g)),e=rad(23.439-.00000036*D);
 const ra=fix(deg(Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)))/15,24),dec=Math.asin(Math.sin(e)*Math.sin(L));
 const eqt=fix(q/15-ra+12,24)-12,noon=12+tz-lng/15-eqt;
 const H=alt=>deg(Math.acos(Math.min(1,Math.max(-1,(Math.sin(rad(alt))-Math.sin(rad(lat))*Math.sin(dec))/(Math.cos(rad(lat))*Math.cos(dec))))))/15;
 const asr=deg(Math.atan(1/(1+Math.tan(Math.abs(rad(lat)-dec)))));
 const fmt=h=>{const m=fix(Math.ceil(h*60)+2,1440);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
 return[['Subuh',fmt(noon-H(-20))],['Dzuhur',fmt(noon)],['Ashar',fmt(noon+H(asr))],['Maghrib',fmt(noon+H(-.833))],['Isya',fmt(noon+H(-18))]];
}
const forDate=d=>{const r=RELIGIONS[extra.religion];return r?r[2]||times(d,city()):[]};
function sync(){
 if(!RELIGIONS[extra.religion]||extra.auto===false)return;
 extra.prayers=forDate(new Date()).map(([name,time],i)=>({id:'a'+i,name,time}));
}
const look=()=>extra.fx||(extra.fx={glass:true,motion:true});
function css(){
 let s=document.getElementById('fxStyle');if(!s){s=el('style');s.id='fxStyle';document.head.append(s)}
 const f=look();let out='';
 if(f.glass)out+=`body{background-image:radial-gradient(circle at 10% 12%,color-mix(in srgb,var(--accent) 38%,transparent),transparent 45%),radial-gradient(circle at 90% 40%,color-mix(in srgb,var(--done) 40%,transparent),transparent 48%),radial-gradient(circle at 30% 90%,#7c6cff55,transparent 45%);background-attachment:fixed}
.goal,.block,#home .small,#home .wide,#side,#menu,button:not(.primary):not(.link),input,select,textarea{background:color-mix(in srgb,var(--card) 48%,transparent)!important;backdrop-filter:blur(18px) saturate(170%);-webkit-backdrop-filter:blur(18px) saturate(170%);border:1px solid color-mix(in srgb,#fff 38%,var(--line))!important;box-shadow:inset 0 1px 0 #ffffff66,0 8px 24px #0000001f}
#home .wide{background:color-mix(in srgb,var(--ink) 74%,transparent)!important}.cal button.has{background:var(--done)!important}.cal button.planned{border:2px solid var(--accent)!important}#side button[aria-current]{background:var(--accent)!important}`;
 if(f.motion)out+=`@keyframes rise{from{opacity:0;transform:translateY(16px) scale(.98)}to{opacity:1;transform:none}}
.enter>*{animation:rise .45s cubic-bezier(.2,.8,.2,1) backwards}.enter>*:nth-child(2){animation-delay:.05s}.enter>*:nth-child(3){animation-delay:.1s}.enter>*:nth-child(4){animation-delay:.15s}.enter>*:nth-child(n+5){animation-delay:.2s}
button{transition:transform .18s cubic-bezier(.3,1.6,.5,1),background-color .25s}button:active{transform:scale(.94)}#side{transition:transform .35s cubic-bezier(.2,.8,.2,1),visibility .35s}.bar span{transition:width .6s cubic-bezier(.2,.8,.2,1)}
@media (prefers-reduced-motion:reduce){.enter>*{animation:none}button{transition:none}}`;
 s.textContent=out;
}
function enter(){
 if(!look().motion)return;
 for(const id of['home','list','page','form']){const n=document.getElementById(id);if(!n||n.hidden)continue;n.classList.remove('enter');void n.offsetWidth;n.classList.add('enter');setTimeout(()=>n.classList.remove('enter'),800)}
}
addEventListener('hashchange',()=>setTimeout(enter));
const P=window.PLUS,apply=P.apply,home=P.home,custom=P.pages.custom;
let first=true;
P.apply=()=>{sync();apply();css();if(first){first=false;setTimeout(enter)}};
P.home=h=>{
 home(h);
 if(extra.religion===undefined){const b=el('div','block');b.append(el('strong','','What is your religion?'),el('span','','Used only to fill in your prayer times. Stored with your profile.'),button('Choose','primary',()=>go('faith')));h.prepend(b)}
};
P.pages.custom=page=>{
 custom(page);const f=look(),b=el('div','block');b.append(el('strong','','Effects'));
 for(const [k,name] of[['glass','Liquid glass'],['motion','Smooth animations']]){const l=el('label'),c=el('input');c.type='checkbox';c.checked=f[k];c.onchange=()=>{f[k]=c.checked;changed()};l.append(el('span','',name),c);b.append(l)}
 page.append(b);
};
let look_date='';
P.pages.faith=page=>{
 page.append(button('← Home','',()=>go('home')),el('h2','','Religion and prayer times'));
 const box=(...k)=>{const b=el('div','block');b.append(...k);page.append(b)};
 const pick=(label,options,value,fn)=>{const l=el('label'),s=el('select');s.setAttribute('aria-label',label);for(const [v,t] of options){const o=el('option','',t);o.value=v;s.append(o)}s.value=value;s.onchange=()=>fn(s.value);l.append(el('span','',label),s);return l};
 const rel=extra.religion||'';
 box(pick('Religion',[['','Choose…'],...Object.entries(RELIGIONS).map(([k,v])=>[k,v[0]]),['none','Prefer not to say']],rel,v=>{if(!v)return;extra.religion=v;extra.auto=true;if(!RELIGIONS[v])extra.prayers=[];sync();changed()}));
 if(!RELIGIONS[rel]){box(button('Set my own times','',()=>go('prayer')));return}
 if(rel==='islam'){
  const zone={7:'WIB',8:'WITA',9:'WIT'};
  box(pick('City',CITIES.map(c=>[c[0],`${c[0]} (${zone[c[3]]})`]),extra.city||'Jakarta',v=>{extra.city=v;delete extra.custom;sync();changed()}));
  const cur=extra.custom||[],f=(hint,v)=>{const i=el('input');i.type='number';i.step='any';i.placeholder=hint;i.setAttribute('aria-label',hint);i.value=v??'';return i};
  const lat=f('Latitude',cur[1]),lng=f('Longitude',cur[2]),tz=f('UTC offset (7, 8 or 9)',cur[3]);
  box(el('strong','','Somewhere else?'),lat,lng,tz,button('Use this location','',()=>{const a=+lat.value,o=+lng.value,z=+tz.value;if(!lat.value||!lng.value||!tz.value||Math.abs(a)>48||Math.abs(o)>180||Math.abs(z)>14){$('status').textContent='Fill in a latitude, longitude and UTC offset.';return}extra.custom=['Custom',a,o,z];sync();changed()}));
 }
 const auto=el('label'),c=el('input');c.type='checkbox';c.checked=extra.auto!==false;c.onchange=()=>{extra.auto=c.checked;sync();changed()};auto.append(el('span','','Fill in automatically'),c);
 box(el('p','pace',RELIGIONS[rel][1]),auto,button('Edit times myself','',()=>{extra.auto=false;changed();go('prayer')}));
 const date=el('input');date.type='date';date.setAttribute('aria-label','Date');
 const today=new Date();date.value=look_date||`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
 const out=el('div');const show=()=>{look_date=date.value;out.textContent='';const d=new Date(date.value+'T12:00');if(isNaN(d))return;for(const [n,t] of forDate(d)){const r=el('div','row');r.append(el('span','',n),el('strong','num',t));out.append(r)}};
 date.onchange=show;show();box(el('strong','','Times for any date'),date,out);
};
P.tools.push(['faith','Prayer setup']);
})();
