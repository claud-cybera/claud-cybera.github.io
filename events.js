// Version 1.06: special events for 2027-2056.
// Solar eclipses (total, annular, hybrid) from NASA GSFC, predictions by Fred Espenak. The source table ends in 2050.
(()=>{
const P=window.PLUS;
const ECLIPSES='270206A 270802T 280126A 280722T 300601A 301125T 310521A 311114H 320509A 330330T 340320T 340912A 350309A 350902T 370713T 380105A 380702A 381226T 390621A 391215T 410430T 411025A 420420T 421014A 430409T 431003A 440228A 440823T 450216A 450812T 460205A 460802T 480611A 481205T 490531A 491125H 500520H'.split(' ');
const TYPE={A:'Annular solar eclipse',T:'Total solar eclipse',H:'Hybrid solar eclipse'};
const FIXED=[[1,1,'New Year'],[5,1,'Labour Day'],[6,1,'Pancasila Day'],[8,17,'Independence Day'],[12,25,'Christmas']];
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,g=Math.floor((8*b+13)/25),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+19*l)/433),n=Math.floor((h+l-7*m+90)/25),p=(h+l-7*m+33*n+19)%32;return Date.UTC(y,n-1,p)}
function parts(cal,d){const o={};for(const x of new Intl.DateTimeFormat('en-u-ca-'+cal,{timeZone:'UTC',month:'numeric',day:'numeric'}).formatToParts(d))o[x.type]=x.value;return o.month+'/'+o.day}
const ISLAM={'1/1':'Islamic New Year','3/12':'Mawlid','7/27':'Isra Miraj','9/1':'Start of Ramadan','10/1':'Eid al-Fitr','12/10':'Eid al-Adha'};
const cache={};
function events(y){
 if(cache[y])return cache[y];
 const out=[],add=(t,name)=>out.push({t,name});
 for(const [m,d,n] of FIXED)add(Date.UTC(y,m-1,d),n);
 const e=easter(y);add(e-2*864e5,'Good Friday');add(e,'Easter');add(e+39*864e5,'Ascension Day');
 try{for(let t=Date.UTC(y,0,1);t<Date.UTC(y+1,0,1);t+=864e5){const d=new Date(t+432e5),i=ISLAM[parts('islamic-umalqura',d)];if(i)add(t,i+' (estimate)');if(y!==2027&&parts('chinese',d)==='1/1')add(t,'Chinese New Year (estimate)')}}catch(x){}
 if(y===2027)add(Date.UTC(2027,1,6),'Chinese New Year');
 for(const s of ECLIPSES)if(2000+Number(s.slice(0,2))===y)add(Date.UTC(y,Number(s.slice(2,4))-1,Number(s.slice(4,6))),TYPE[s[6]]);
 return cache[y]=out.sort((a,b)=>a.t-b.t);
}
const show=t=>new Date(t).toLocaleDateString(extra.lang==='id'?'id-ID':'en-GB',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'});
const todayUTC=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())};
let year=2027;
P.pages.events=page=>{
 page.append(button('← Home','',()=>go('home')),el('h2','','Special events'));
 const s=el('select');s.setAttribute('aria-label','Event year');for(let y=2027;y<=2056;y++){const o=el('option','',String(y));o.value=y;s.append(o)}s.value=year;s.onchange=()=>{year=Number(s.value);render()};page.append(s);
 for(const e of events(year)){const b=el('div','block');b.append(el('strong','',e.name),el('span','num',show(e.t)));page.append(b)}
 page.append(el('p','pace','Religious dates marked estimate can differ from the official announcement. Eclipses are global, so many are not visible from Indonesia. Eclipse predictions by Fred Espenak, NASA GSFC, up to 2050.'));
};
const home=P.home;
P.home=h=>{home(h);const now=todayUTC(),y=Math.max(2027,new Date().getFullYear()),n=[...events(y),...events(y+1)].find(e=>e.t>=now);
 if(n){const days=Math.round((n.t-now)/864e5);h.append(button(`Next event: ${n.name}, ${days?'in '+days+(days===1?' day':' days'):'today'}`,'',()=>{year=new Date(n.t).getUTCFullYear();go('events')}))}};
P.tools.push(['events','Special events']);
})();
