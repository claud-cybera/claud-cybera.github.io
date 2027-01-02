// Version 1.10: Lantern Knight (turn-based RPG fighter) and Power Tower. Original art, drawn only when something moves.
(()=>{
const P=window.PLUS,rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const FOES=[['Mud Blob','#7a5a3a'],['Moss Imp','#4f8a3c'],['Bone Bat','#c9c3b0'],['Ember Fox','#d9622b'],['Frost Toad','#4b93c9'],['Night Wisp','#7d5bc4']];
const hero=()=>extra.rpg||(extra.rpg={stage:1,gold:0,hp:100,max:100,atk:14,def:3,potions:3,best:1});
let foe=null,turn=0,energy=0,guard=false,busy=false,message='';
function spawn(){
 const h=hero(),s=h.stage,boss=s%5===0,[name,color]=FOES[(s-1)%FOES.length];
 const max=Math.round((45+s*14)*(boss?1.8:1));
 foe={name:(boss?'Giant ':'')+name,color,boss,max,hp:max,atk:Math.round((8+s*2.2)*(boss?1.25:1))};turn=0;energy=0;guard=false;message=`Stage ${s}: ${foe.name} appears!`;
}
function draw(cv,heroX,foeX,hit){
 const x=cv.getContext('2d'),box=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)},dot=(c,a,b,r)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
 box('#182a3f',0,0,320,180);dot('#f4e7a1',268,34,16);box('#2d4a35',0,140,320,40);
 const h=60+heroX;box('#8a2f2f',h-22,88,14,46);box('#9fb4c7',h-14,86,30,40);dot('#f0c9a0',h+1,72,14);box('#6d8296',h-14,58,30,10);box('#3a4a5a',h-12,126,10,16);box('#3a4a5a',h+4,126,10,16);box('#e8eef5',h+20,62,6,44);box('#c9a13b',h+14,104,18,5);dot('#ffb347',h-20,112,7);
 const f=250+foeX,r=foe.boss?40:28,y=140-r;const c=hit==='foe'?'#ffffff':foe.color;dot(c,f,y,r);box(c,f-r,y,r*2,r);dot('#fff',f-r*.35,y-6,6);dot('#fff',f+r*.2,y-6,6);dot('#111',f-r*.4,y-6,3);dot('#111',f+r*.15,y-6,3);box('#111',f-r*.35,y+10,r*.6,4);
 if(hit==='hero'){x.strokeStyle='#ff5a5a';x.lineWidth=5;x.beginPath();x.moveTo(h-20,60);x.lineTo(h+24,130);x.stroke()}
}
function lunge(cv,who,then){
 const start=performance.now();
 const step=now=>{if(!cv.isConnected){busy=false;return}const t=Math.min(1,(now-start)/260),d=Math.sin(t*Math.PI)*130;draw(cv,who==='hero'?d:0,who==='foe'?-d:0,t>.35&&t<.75?(who==='hero'?'foe':'hero'):null);if(t<1)requestAnimationFrame(step);else then()};
 requestAnimationFrame(step);
}
function ui(box){
 const h=hero();box.textContent='';
 const cv=el('canvas');cv.width=320;cv.height=180;cv.style.cssText='width:100%;border-radius:14px';
 const bar=(label,v,max,color)=>{const w=el('div'),b=el('div','bar'),f=el('span');f.style.width=Math.max(0,v/max*100)+'%';f.style.background=color;b.append(f);w.append(el('span','num',`${label} ${Math.max(0,v)}/${max}`),b);return w};
 box.append(el('strong','',`Stage ${h.stage} · Gold ${h.gold} · Best ${h.best}`),cv,bar(foe.name,foe.hp,foe.max,'#c43d22'),bar('Knight',h.hp,h.max,'#2e8b57'),bar('Energy',energy,3,'#d9a21b'),el('p','pace',message));
 draw(cv,0,0,null);
 const act=(kind)=>{
  if(busy)return;if(kind==='skill'&&energy<3)return;if(kind==='potion'&&(!h.potions||h.hp===h.max))return;busy=true;guard=kind==='guard';
  if(kind==='attack'||kind==='skill'){const dmg=Math.round((h.atk+rnd(-2,3))*(kind==='skill'?2.6:1));energy=kind==='skill'?0:Math.min(3,energy+1);foe.hp-=dmg;message=`You deal ${dmg}.`;lunge(cv,'hero',after)}
  else{if(kind==='potion'){h.potions--;const heal=Math.round(h.max*.45);h.hp=Math.min(h.max,h.hp+heal);message='You drink a potion.'}else{energy=Math.min(3,energy+1);message='You raise your guard.'}setTimeout(after,120)}
 };
 const after=()=>{
  if(!cv.isConnected){busy=false;return}
  if(foe.hp<=0){const gold=10+h.stage*4*(foe.boss?3:1);h.gold+=gold;h.stage++;h.best=Math.max(h.best,h.stage);h.hp=Math.min(h.max,h.hp+Math.round(h.max*.3));if(foe.boss)h.potions++;spawn();message=`Victory! +${gold} gold. `+message;busy=false;save();ui(box);return}
  turn++;const heavy=turn%3===0;let dmg=Math.max(1,Math.round(foe.atk*(heavy?1.9:1))+rnd(-2,2)-h.def);if(guard)dmg=Math.ceil(dmg*.3);
  lunge(cv,'foe',()=>{h.hp-=dmg;message=`${foe.name} hits for ${dmg}.`+((turn+1)%3===0?' Heavy attack coming!':'');
   if(h.hp<=0){h.hp=h.max;h.stage=Math.max(1,h.stage-2);h.potions=Math.max(h.potions,2);spawn();message='Defeated · gold and upgrades kept'}
   busy=false;save();ui(box)});
 };
 const row=el('div','duo');row.append(button('Attack','primary',()=>act('attack')),button('Guard','',()=>act('guard')),button(energy<3?'Skill (needs 3 energy)':'Lantern strike!','',()=>act('skill')),button(`Potion (${h.potions})`,'',()=>act('potion')));
 box.append(row,el('strong','','Shop'));
 const shop=el('div','duo'),buy=(label,cost,fn)=>{const b=button(`${label} · ${cost}g`,'',()=>{if(busy||h.gold<cost)return;h.gold-=cost;fn();save();ui(box)});b.disabled=h.gold<cost;shop.append(b)};
 buy('Sharper sword',20+(h.atk-14)*8,()=>h.atk+=3);buy('Thicker armour',20+(h.def-3)*15,()=>h.def+=2);buy('More health',25+(h.max-100),()=>{h.max+=20;h.hp+=20});buy('Potion',30,()=>h.potions++);
 box.append(shop);
}
P.pages.rpg=page=>{page.append(button('← Games','',()=>go('games')),el('h2','','Lantern Knight'));const box=el('div');box.style.cssText='display:flex;flex-direction:column;gap:8px';page.append(box);busy=false;if(!foe||foe.owner!==extra){spawn();foe.owner=extra}ui(box)};

let floor=1;
P.pages.tower=page=>{
 page.append(button('← Games','',()=>go('games')),el('h2','','Power Tower'));
 const info=el('p','pace'),me=el('p','big'),rooms=el('div','duo'),again=button('Restart','',()=>{floor=1;build()});page.append(info,me,rooms,again);
 function build(){
  let power=10,cur=10;const list=[];for(let i=0;i<Math.min(8,3+floor);i++){const v=rnd(Math.floor(cur*.55),cur-1);list.push(v);cur+=v}
  list.sort(()=>Math.random()-.5);let left=list.length,over=false;
  info.textContent=`Floor ${floor} · Best ${(extra.best||{}).tower||1} · absorb weaker rooms`;me.textContent='You: '+power;rooms.textContent='';
  for(const v of list){const b=button(String(v),'',()=>{if(over||b.disabled)return;
   if(v>=power){over=true;info.textContent=`Too strong · reached floor ${floor}`;return}
   power+=v;b.disabled=true;b.textContent='Cleared';me.textContent='You: '+power;
   if(!--left){over=true;floor++;const best=extra.best||(extra.best={});best.tower=Math.max(best.tower||1,floor);save();setTimeout(()=>{if(rooms.isConnected)build()},600)}});rooms.append(b)}
 }
 build();
};
const games=P.pages.games;
P.pages.games=page=>{games(page);const g=el('div','duo');g.append(button('Lantern Knight (RPG)','primary',()=>go('rpg')),button('Power Tower','',()=>go('tower')));page.append(g)};
})();
