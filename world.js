// Version 1.05: countries, headlines and Indonesian language.
(()=>{
const P=window.PLUS;
function countries(){
 let names;try{names=new Intl.DisplayNames([extra.lang==='id'?'id':'en'],{type:'region',fallback:'none'})}catch(e){return[['ID','Indonesia']]}
 const skip=['EU','EZ','UN','XA','XB','ZZ','AC','CP','CQ','DG','EA','IC','TA','BU','CS','DD','FX','NT','SU','TP','YD','YU','ZR','AN','DY','HV','NH','RH','UK','VD','QO'],out=[];
 const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
 for(const a of A)for(const b of A){const c=a+b;if(skip.includes(c))continue;const n=names.of(c);if(n)out.push([c,n])}
 return out.sort((x,y)=>x[1].localeCompare(y[1]));
}
const FEEDS={'detik (Indonesia)':'https://news.detik.com/berita/rss','BBC Indonesia':'https://feeds.bbci.co.uk/indonesia/rss.xml','BBC World (English)':'https://feeds.bbci.co.uk/news/world/rss.xml'};
let feed='detik (Indonesia)',news=null,loading=false;
function read(k){try{return JSON.parse(localStorage.getItem('res_news_'+k))}catch(e){return null}}
async function load(){
 const k=feed;loading=true;
 try{const j=await (await fetch('https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(FEEDS[k]))).json();
  if(j.status!=='ok'||!j.items.length)throw 0;
  const got={at:new Date().toLocaleString(),items:j.items.slice(0,10).map(x=>({title:String(x.title).slice(0,200),link:String(x.link)}))};
  try{localStorage.setItem('res_news_'+k,JSON.stringify(got))}catch(e){}
  if(feed===k)news=got;
 }catch(e){if(feed===k)news={...(read(k)||{items:[]}),failed:true}}
 loading=false;if(route().v==='news')render();
}
P.pages.news=page=>{
 page.append(button('← Home','',()=>go('home')),el('h2','','News headlines'));
 const s=el('select');s.setAttribute('aria-label','News source');for(const k in FEEDS){const o=el('option','',k);o.value=k;s.append(o)}s.value=feed;s.onchange=()=>{feed=s.value;news=null;render()};
 page.append(s,button('Refresh','',()=>{news=null;render()}));
 if(!news){if(!loading)load();page.append(el('p','pace','Loading headlines…'));return}
 if(news.failed)page.append(el('p','pace',news.items.length?`Could not refresh. Showing saved headlines from ${news.at}.`:'Could not load headlines. Check your connection.'));
 for(const n of news.items){const a=el('a','block',n.title);if(/^https:\/\//.test(n.link)){a.href=n.link;a.target='_blank';a.rel='noopener'}a.style.color='inherit';page.append(a)}
};
P.pages.world=page=>{
 page.append(button('← Home','',()=>go('home')),el('h2','','Country and language'));
 const make=(label,options,value,fn)=>{const l=el('label'),s=el('select');s.setAttribute('aria-label',label);for(const [v,t] of options){const o=el('option','',t);o.value=v;s.append(o)}s.value=value;s.onchange=()=>fn(s.value);l.append(el('span','',label),s);page.append(l)};
 const all=countries();
 make('Country for holidays',all,extra.country||'ID',v=>{extra.country=v;changed()});
 make('Language',[['en','English'],['id','Bahasa Indonesia']],extra.lang||'en',async v=>{extra.lang=v;await save();location.reload()});
 page.append(el('p','pace',`${all.length} countries and territories listed. Holidays show on the calendar for those the holiday service covers.`),button('Open the calendar','primary',()=>go('month-'+thisMonth())));
};
P.tools.push(['news','News'],['world','Country and language']);
const ID={'☰ Menu':'☰ Menu','Home':'Beranda','My goals':'Target saya','Calendar':'Kalender','Create a goal':'Buat target','Profiles':'Profil','Start tracking my goals':'Mulai lacak target','Create my own goal':'Buat target sendiri','Open the calendar':'Buka kalender','Pick how you want to begin your year.':'Pilih cara memulai tahunmu.','Prayer reminder':'Pengingat ibadah','Track workout':'Catat olahraga','Count reps':'Hitung repetisi','Water':'Air minum','Tap to add one':'Ketuk untuk tambah','Money saved':'Uang tersimpan','Tap to add a savings goal':'Ketuk untuk buat target tabungan','Customize':'Sesuaikan','To-do list':'Daftar tugas','Habit streaks':'Kebiasaan harian','Journal and mood':'Jurnal dan suasana hati','Focus timer':'Timer fokus','Breathing':'Latihan napas','Countdowns':'Hitung mundur','Decision picker':'Pemilih keputusan','Stats and badges':'Statistik dan lencana','Backup':'Cadangan','Prayer setup':'Atur ibadah','News':'Berita','Country and language':'Negara dan bahasa','← Home':'← Beranda','View':'Lihat','Edit':'Ubah','Delete':'Hapus','+1 done':'+1 selesai','Add goal':'Tambah target','Save changes':'Simpan','Cancel':'Batal','Add your own goal':'Tambah target sendiri','Goal':'Target','Target number':'Jumlah target','Counted in':'Satuan','Submit as done':'Kirim sebagai selesai','Refresh':'Muat ulang','Add money':'Tambah uang','Take out':'Ambil','Savings goals':'Target tabungan'};
function translate(root){
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
 while((n=w.nextNode())){const t=n.nodeValue.trim();if(Object.hasOwn(ID,t)&&ID[t]!==t&&!n.parentElement.closest('textarea,script,style,h2.user'))n.nodeValue=n.nodeValue.replace(t,ID[t])}
}
let watching=false;const apply=P.apply;
P.apply=()=>{apply();if(extra.lang==='id'&&!watching){watching=true;document.documentElement.lang='id';translate(document.body);
 new MutationObserver(m=>{for(const x of m)for(const n of x.addedNodes){const e=n.nodeType===3?n.parentElement:n;if(e&&!e.closest('.goal h2,#list h2'))translate(e)}}).observe(document.body,{childList:true,subtree:true})}};
})();
