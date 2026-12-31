// Version 1.02: customization and extra tools. Uses helpers from index.html.
(()=>{
const THEMES={
 'Default':null,
 'Midnight':['#0b1020','#161d36','#e8ecff','#98a3c7','#2b3558','#7c9cff','#5fd0a8'],
 'Sakura':['#fff0f4','#ffffff','#46202e','#8a5a69','#f3cdd8','#c2355f','#3f8f6b'],
 'Forest':['#0f1a10','#1a2a1b','#e9f5e6','#9db39a','#2f452f','#e2a83b','#77d17c'],
 'Ocean':['#e8f6fb','#ffffff','#082f49','#4b6b80','#c4e3ef','#0369a1','#0f766e'],
 'Neon':['#0a0a0f','#15151f','#f4f4ff','#9a9ab5','#2d2d42','#ff3df0','#2ee6c5'],
 'Paper':['#f7f3e8','#fffdf7','#2b2620','#6f665a','#ddd3bf','#8a4b12','#46723a']};
const VARS=['--bg','--card','--ink','--mute','--line','--accent','--done'];
const COLOR_NAMES=['Background','Cards','Text','Faded text','Borders','Buttons','Progress'];
const FONTS={'Default':'','Sans':'system-ui,sans-serif','Serif':'Georgia,serif','Mono':'ui-monospace,monospace','Rounded':'"Comic Sans MS","Comic Neue",cursive'};
const HOME=[['prayer','Prayer card'],['duo','Workout and water'],['money','Money card'],['quote','Daily line'],['tools','Tool shortcuts'],['starts','Start buttons']];
const TOOLS=[['custom','Customize'],['todo','To-do list'],['habits','Habit streaks'],['journal','Journal and mood'],['timer','Focus timer'],['breathe','Breathing'],['countdown','Countdowns'],['picker','Decision picker'],['stats','Stats and badges'],['backup','Backup']];
const LINES=['Small steps still count.','Start before you feel ready.','Done today beats perfect someday.','Rest, then return.','One page, one rep, one coin.','You can restart any day.','Show up, even briefly.'];
const style=()=>extra.style||(extra.style={theme:'Default',colors:null,font:'Default',size:16,radius:16,title:'2027',tagline:'',hidden:[]});
const list=k=>extra[k]||(extra[k]=[]);
const day=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const uid=()=>'e'+Date.now().toString(36);
const drafts={};
function input(key,hint,type='text'){const i=el('input');i.type=type;i.placeholder=hint;i.setAttribute('aria-label',hint);i.value=drafts[key]||'';i.dataset.k=key;i.oninput=()=>drafts[key]=i.value;return i}
function block(page,...kids){const b=el('div','block');b.append(...kids);page.append(b);return b}
function head(page,title){page.append(button('← Home','',()=>go('home')),el('h2','',title))}
function choose(label,options,value,fn){const l=el('label'),s=el('select');for(const o of options){const x=el('option','',o);x.value=o;s.append(x)}s.value=value;s.onchange=()=>fn(s.value);l.append(el('span','',label),s);return l}
function slider(label,min,max,value,fn){const l=el('label'),i=el('input');i.type='range';i.min=min;i.max=max;i.value=value;i.onchange=()=>fn(Number(i.value));l.append(el('span','',label),i);return l}
const bgKey=()=>KEY+'bg';

function apply(){
 const s=style(),root=document.documentElement.style,colors=s.colors||THEMES[s.theme];
 VARS.forEach((v,i)=>colors?root.setProperty(v,colors[i]):root.removeProperty(v));
 colors?root.setProperty('--onaccent',light(colors[5])?'#111111':'#ffffff'):root.removeProperty('--onaccent');
 document.body.style.fontFamily=FONTS[s.font]||'';
 document.documentElement.style.fontSize=s.size+'px';document.body.style.fontSize=s.size+'px';
 let css=document.getElementById('plusStyle');if(!css){css=el('style');css.id='plusStyle';document.head.append(css)}
 css.textContent=`.goal,.block,#home .wide,#home .small{border-radius:${Number(s.radius)||0}px}#side{overflow-y:auto}textarea{font:inherit;color:inherit;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px;width:100%}select{color:inherit;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px}input[type=color]{height:44px;padding:4px}`;
 let photo=null;try{photo=localStorage.getItem(bgKey())}catch(e){}
 document.body.style.backgroundImage=photo&&photo.startsWith('data:image/')?`linear-gradient(color-mix(in srgb,var(--bg) 70%,transparent),color-mix(in srgb,var(--bg) 70%,transparent)),url("${photo}")`:'';
 document.body.style.backgroundSize='cover';document.body.style.backgroundAttachment='fixed';
 document.querySelector('header h1').textContent=s.title||'2027';
}
function light(hex){const n=parseInt(hex.slice(1),16);return ((n>>16)*299+((n>>8)&255)*587+(n&255)*114)/1000>140}
function currentColors(){const s=style();if(s.colors)return[...s.colors];if(THEMES[s.theme])return[...THEMES[s.theme]];const c=getComputedStyle(document.documentElement);return VARS.map(v=>c.getPropertyValue(v).trim())}

const pages={
custom(page){
 head(page,'Customize');const s=style(),set=(k,v)=>{s[k]=v;changed()};
 block(page,el('strong','','Look'),choose('Theme',Object.keys(THEMES),s.theme,v=>{s.colors=null;set('theme',v)}),choose('Font',Object.keys(FONTS),s.font,v=>set('font',v)),slider('Text size',13,22,s.size,v=>set('size',v)),slider('Corner roundness',0,32,s.radius,v=>set('radius',v)));
 const colors=currentColors();
 block(page,el('strong','','Your own colours'),...colors.map((c,i)=>{const l=el('label'),x=el('input');x.type='color';x.value=c;x.onchange=()=>{const n=currentColors();n[i]=x.value;set('colors',n)};l.append(el('span','',COLOR_NAMES[i]),x);return l}),button('Reset colours','',()=>set('colors',null)));
 const pick=el('input');pick.type='file';pick.accept='image/*';pick.setAttribute('aria-label','Background photo');
 pick.onchange=async()=>{try{localStorage.setItem(bgKey(),await shrink(pick.files[0],900,.6));render()}catch(e){$('status').textContent='That photo could not be saved. Try a smaller one.'}};
 block(page,el('strong','','Background photo'),pick,button('Remove photo','',()=>{try{localStorage.removeItem(bgKey())}catch(e){}render()}));
 const t=el('input'),g=el('input');t.value=s.title;t.maxLength=14;t.setAttribute('aria-label','Big title');g.value=s.tagline;g.maxLength=60;g.placeholder='Your own motto';g.setAttribute('aria-label','Motto');
 block(page,el('strong','','Words on the home page'),t,g,button('Save words','primary',()=>{s.title=t.value.trim()||'2027';set('tagline',g.value.trim())}));
 block(page,el('strong','','Show on home'),...HOME.map(([id,name])=>{const l=el('label'),c=el('input');c.type='checkbox';c.checked=!s.hidden.includes(id);c.onchange=()=>set('hidden',c.checked?s.hidden.filter(x=>x!==id):[...s.hidden,id]);l.append(el('span','',name),c);return l}));
 block(page,button('Reset the whole look','',()=>{delete extra.style;try{localStorage.removeItem(bgKey())}catch(e){}changed()}));
},
todo(page){
 head(page,'To-do list');const items=list('todos'),i=input('todo','New task');
 block(page,i,button('Add task','primary',()=>{const v=i.value.trim();if(!v)return;items.push({id:uid(),text:v,done:false});delete drafts.todo;changed()}));
 for(const t of items){const l=el('label'),c=el('input');c.type='checkbox';c.checked=t.done;c.onchange=()=>{t.done=c.checked;changed()};l.append(el('span','',t.text),c);block(page,l,button('Remove','link',()=>{extra.todos=items.filter(x=>x!==t);changed()},'Remove '+t.text))}
},
habits(page){
 head(page,'Habit streaks');const items=list('habits'),i=input('habit','New daily habit');
 block(page,i,button('Add habit','primary',()=>{const v=i.value.trim();if(!v)return;items.push({id:uid(),name:v,days:{}});delete drafts.habit;changed()}));
 for(const h of items){const d=new Date();if(!h.days[day(d)])d.setDate(d.getDate()-1);let n=0;while(h.days[day(d)]){n++;d.setDate(d.getDate()-1)}
  const done=h.days[day()];
  block(page,el('strong','',h.name),el('span','num',`${n} day streak`),button(done?'Done today ✓':'Mark today',done?'':'primary',()=>{done?delete h.days[day()]:h.days[day()]=1;changed()}),button('Remove','link',()=>{extra.habits=items.filter(x=>x!==h);changed()},'Remove '+h.name))}
},
journal(page){
 head(page,'Journal and mood');const j=extra.journal||(extra.journal={}),today=j[day()]||{mood:'',text:''};
 const keep=()=>{extra.journal[day()]=today;save()};
 const t=el('textarea');t.rows=6;t.value=today.text;t.placeholder='How was today?';t.setAttribute('aria-label','Journal entry');t.oninput=()=>{today.text=t.value;keep()};
 block(page,choose('Mood',['','Great','Good','Okay','Low','Rough'],today.mood,v=>{today.mood=v;keep()}),t);
 for(const k of Object.keys(j).filter(k=>k!==day()).sort().reverse().slice(0,30))block(page,el('strong','',k+(j[k].mood?' · '+j[k].mood:'')),el('span','',j[k].text));
},
timer(page){
 head(page,'Focus timer');const out=el('p','big',clock());out.id='clock';
 const row=el('div','row');for(const m of [5,15,25,50])row.append(button(m+' min','',()=>startTimer(m)));
 block(page,out,row,button('Stop','',()=>{endsAt=0;clearInterval(tick);render()}),el('p','pace',`Focus minutes finished: ${extra.focus||0}. Keep the app open while it runs.`));
},
breathe(page){
 head(page,'Breathing');const word=el('p','big','Ready');word.id='breath';
 block(page,word,button('Start','primary',()=>{clearInterval(breath);let n=0;const step=()=>{const w=$('breath');if(!w){clearInterval(breath);return}w.textContent=['Breathe in','Hold','Breathe out'][n++%3]};step();breath=setInterval(step,4000)}),button('Stop','',()=>{clearInterval(breath);word.textContent='Ready'}),el('p','pace','Four seconds each. Stop if you feel dizzy.'));
},
countdown(page){
 head(page,'Countdowns');const items=list('events'),n=input('evname','Event name'),d=input('evdate','Date','date');
 block(page,n,d,button('Add countdown','primary',()=>{if(!n.value.trim()||!d.value)return;items.push({id:uid(),name:n.value.trim(),date:d.value});delete drafts.evname;delete drafts.evdate;changed()}));
 for(const e of [...items].sort((a,b)=>a.date.localeCompare(b.date))){const left=Math.round((new Date(e.date+'T00:00')-new Date(day()+'T00:00'))/864e5);
  block(page,el('strong','',e.name),el('span','num',left>0?`${left} days to go`:left===0?'Today!':`${-left} days ago`),button('Remove','link',()=>{extra.events=items.filter(x=>x!==e);changed()},'Remove '+e.name))}
},
picker(page){
 head(page,'Decision picker');const t=el('textarea');t.rows=5;t.placeholder='One choice per line';t.setAttribute('aria-label','Choices');t.value=drafts.pick||'';t.oninput=()=>drafts.pick=t.value;
 const out=el('p','big','?');
 block(page,t,button('Pick one','primary',()=>{let c=t.value.split('\n').map(x=>x.trim()).filter(Boolean);if(!c.length)c=goals.filter(g=>g.count<g.target).map(g=>g.name);out.textContent=c.length?c[Math.floor(Math.random()*c.length)]:'Nothing to pick'}),out,el('p','pace','Leave the box empty to pick one of your unfinished goals.'));
},
stats(page){
 head(page,'Stats and badges');
 for(const g of goals){const bar=el('div','bar'),f=el('span');f.style.width=Math.min(100,g.count/g.target*100)+'%';bar.append(f);block(page,el('span','',`${g.name}: ${Math.round(g.count/g.target*100)}%`),bar)}
 const logged=goals.reduce((n,g)=>n+Object.keys(g.done||{}).length,0),count=goals.reduce((n,g)=>n+g.count,0);
 const badges=[['First step',count>=1],['Ten strong',count>=10],['Century',count>=100],['Finisher',goals.some(g=>g.count>=g.target)],['Honest logger',logged>=7],['Saver',(extra.savings||[]).some(x=>x.saved>0)],['Planner',(extra.todos||[]).length>=5],['Deep focus',(extra.focus||0)>=100]];
 block(page,el('strong','','Badges'),...badges.map(([n,ok])=>el('span','',(ok?'🏅 ':'🔒 ')+n)));
},
backup(page){
 head(page,'Backup');const text=el('textarea');text.rows=5;text.setAttribute('aria-label','Backup text');text.placeholder='Backup text appears here, or paste one to restore';
 const pack=()=>JSON.stringify({goals,extra});
 const file=el('input');file.type='file';file.accept='.json,application/json';file.setAttribute('aria-label','Choose a backup file');file.onchange=async()=>{text.value=await file.files[0].text()};
 let sure=false;const restore=button('Restore from text','',()=>{
  let d;try{d=JSON.parse(text.value);if(!Array.isArray(d.goals)||!d.goals.every(g=>g&&g.id&&g.name&&g.target>0))throw 0}catch(e){$('status').textContent='That is not a valid backup.';return}
  if(!sure){sure=true;restore.textContent='Tap again to replace this profile';return}
  goals=d.goals;extra={...freshExtra(),...d.extra};changed()});
 block(page,button('Download backup file','primary',()=>{const a=el('a');a.href=URL.createObjectURL(new Blob([pack()],{type:'application/json'}));a.download='resolutions-backup.json';a.click()}),button('Show backup text','',()=>{text.value=pack()}),file,text,restore,el('p','pace','Photos are not included.'));
}};

let endsAt=0,minutes=0,tick=null,breath=null;
const clock=()=>{const s=Math.max(0,Math.round((endsAt-Date.now())/1000));return endsAt?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):'0:00'};
function startTimer(m){minutes=m;endsAt=Date.now()+m*60000;clearInterval(tick);tick=setInterval(()=>{const o=$('clock');if(o)o.textContent=clock();if(Date.now()>=endsAt){clearInterval(tick);endsAt=0;extra.focus=(extra.focus||0)+minutes;if(navigator.vibrate)navigator.vibrate([300,150,300]);save();$('status').textContent='Focus time is up. Nice work.';if(o)o.textContent='Done!'}},500);const o=$('clock');if(o)o.textContent=clock()}

function home(h){
 const s=style(),off=id=>s.hidden.includes(id);
 const pick=(sel,id)=>{const n=h.querySelector(sel);if(n)n.hidden=off(id)};
 pick('.wide','prayer');pick('.duo','duo');pick('.duo + .small','money');
 [...h.children].filter(n=>n.matches('p,.primary,button:not(.wide):not(.small):not(.link)')).forEach(n=>n.hidden=off('starts'));
 if(s.tagline)h.prepend(el('h2','',s.tagline));
 if(!off('quote'))h.append(el('p','pace',LINES[new Date().getDate()%LINES.length]));
 if(!off('tools')){const grid=el('div','duo');for(const [id,name] of TOOLS)grid.append(button(name,'',()=>go(id)));h.append(grid)}
}
window.PLUS={pages,apply,home,tools:TOOLS};
})();
