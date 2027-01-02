// Version 1.07: mini games. Chess bot: Stockfish.js 10 (GPL v3), https://github.com/nmrugg/stockfish.js
(()=>{
const P=window.PLUS;
const ENGINE='https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js';

// ---- chess rules. Board index 0 is a8. Upper case is White.
const FILES='abcdefgh',sq=i=>FILES[i%8]+(8-Math.floor(i/8));
const isW=p=>p!=='.'&&p===p.toUpperCase();
const N=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]],K=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],DIAG=[[1,1],[-1,1],[-1,-1],[1,-1]],LINE=[[1,0],[0,1],[-1,0],[0,-1]];
const at=(i,dx,dy)=>{const x=i%8+dx,y=Math.floor(i/8)+dy;return x<0||x>7||y<0||y>7?-1:y*8+x};
const startState=()=>({b:('rnbqkbnr'+'pppppppp'+'.'.repeat(32)+'PPPPPPPP'+'RNBQKBNR').split(''),w:true,c:'KQkq',ep:-1,half:0,full:1});
function attacked(b,i,byW){
 const is=(j,p)=>j>=0&&b[j]===(byW?p:p.toLowerCase());
 for(const dx of[-1,1])if(is(at(i,dx,byW?1:-1),'P'))return true;
 if(N.some(([x,y])=>is(at(i,x,y),'N'))||K.some(([x,y])=>is(at(i,x,y),'K')))return true;
 for(const [dirs,p] of[[DIAG,'B'],[LINE,'R']])for(const [x,y] of dirs){let j=at(i,x,y);while(j>=0){if(b[j]!=='.'){if(is(j,p)||is(j,'Q'))return true;break}j=at(j,x,y)}}
 return false;
}
const inCheck=(s,w)=>attacked(s.b,s.b.indexOf(w?'K':'k'),!w);
function pseudo(s){
 const out=[],b=s.b,w=s.w,add=(f,t,x)=>out.push({f,t,...x});
 for(let i=0;i<64;i++){const p=b[i];if(p==='.'||isW(p)!==w)continue;const u=p.toUpperCase(),free=j=>j>=0&&(b[j]==='.'||isW(b[j])!==w);
  if(u==='P'){const d=w?-1:1,last=w?0:7,push=(t,x)=>{if(Math.floor(t/8)===last)for(const q of'qrbn')add(i,t,{...x,pr:q});else add(i,t,x)};
   const one=at(i,0,d);if(one>=0&&b[one]==='.'){push(one);const two=at(i,0,2*d);if(Math.floor(i/8)===(w?6:1)&&b[two]==='.')add(i,two,{dbl:true})}
   for(const dx of[-1,1]){const t=at(i,dx,d);if(t<0)continue;if(b[t]!=='.'&&isW(b[t])!==w)push(t);else if(t===s.ep)add(i,t,{ep:true})}
  }else if(u==='N'||u==='K'){for(const [x,y] of u==='N'?N:K){const t=at(i,x,y);if(free(t))add(i,t)}
   if(u==='K'&&i===(w?60:4)&&!attacked(b,i,!w)){const R=w?'R':'r';
    if(s.c.includes(w?'K':'k')&&b[i+1]==='.'&&b[i+2]==='.'&&b[i+3]===R&&!attacked(b,i+1,!w))add(i,i+2,{castle:[i+3,i+1]});
    if(s.c.includes(w?'Q':'q')&&b[i-1]==='.'&&b[i-2]==='.'&&b[i-3]==='.'&&b[i-4]===R&&!attacked(b,i-1,!w))add(i,i-2,{castle:[i-4,i-1]})}
  }else{const dirs=u==='B'?DIAG:u==='R'?LINE:K;for(const [x,y] of dirs){let t=at(i,x,y);while(t>=0){if(free(t))add(i,t);if(b[t]!=='.')break;t=at(t,x,y)}}}
 }
 return out;
}
function play(s,m){
 const b=s.b.slice(),p=b[m.f],capture=b[m.t]!=='.'||m.ep;b[m.t]=m.pr?(s.w?m.pr.toUpperCase():m.pr):p;b[m.f]='.';
 if(m.ep)b[m.t+(s.w?8:-8)]='.';
 if(m.castle){b[m.castle[1]]=b[m.castle[0]];b[m.castle[0]]='.'}
 let c=s.c;for(const [i,flags] of[[60,'KQ'],[4,'kq'],[63,'K'],[56,'Q'],[7,'k'],[0,'q']])if(m.f===i||m.t===i)for(const x of flags)c=c.replace(x,'');
 return{b,w:!s.w,c,ep:m.dbl?(m.f+m.t)/2:-1,half:p.toUpperCase()==='P'||capture?0:s.half+1,full:s.full+(s.w?0:1)};
}
const legal=s=>pseudo(s).filter(m=>!inCheck(play(s,m),s.w));
const boardText=s=>{let out='';for(let r=0;r<8;r++){let n=0;for(let f=0;f<8;f++){const p=s.b[r*8+f];if(p==='.')n++;else{out+=(n||'')+p;n=0}}out+=(n||'')+(r<7?'/':'')}return out};
const position=s=>`${boardText(s)} ${s.w?'w':'b'} ${s.c||'-'} ${s.ep<0?'-':sq(s.ep)}`;
const fen=s=>`${position(s)} ${s.half} ${s.full}`;
const uci=m=>sq(m.f)+sq(m.t)+(m.pr||'');
function result(s,seen){
 if(!legal(s).length)return inCheck(s,s.w)?(s.w?'black':'white'):'draw';
 const rest=s.b.filter(p=>p!=='.'&&p.toUpperCase()!=='K');
 if(s.half>=100||(seen&&seen[position(s)]>=3)||!rest.length||(rest.length===1&&'NB'.includes(rest[0].toUpperCase())))return'draw';
 return null;
}

// ---- engine
let engine=null,engineState='off',waiting=null;
function loadEngine(){
 if(engineState==='ready'||engineState==='loading')return;
 engineState='loading';
 const fail=()=>{if(engineState!=='loading')return;engineState='failed';if(engine)engine.terminate();engine=null;drawChess();think()};
 try{
  engine=new Worker(URL.createObjectURL(new Blob([`importScripts(${JSON.stringify(ENGINE)});`],{type:'text/javascript'})));
  engine.onerror=fail;
  engine.onmessage=e=>{const line=String(e.data);
   if(line==='uciok'){engineState='ready';drawChess();think()}
   else if(line.startsWith('bestmove')&&waiting){const fn=waiting;waiting=null;fn(line.split(' ')[1])}};
  engine.postMessage('uci');setTimeout(fail,20000);
 }catch(e){fail()}
}
// name, Stockfish skill, search depth, nominal rating used for Elo
const LEVELS=[['Beginner',0,1,800],['Easy',3,3,1100],['Medium',8,6,1500],['Hard',14,10,1900],['Maximum',20,15,2400]];
// name, minutes, seconds added per move, rating pool
const TIMES=[['No clock',0,0,'rapid'],['Bullet 1 min',1,0,'bullet'],['Bullet 2+1',2,1,'bullet'],['Blitz 3 min',3,0,'blitz'],['Blitz 3+2',3,2,'blitz'],['Blitz 5 min',5,0,'blitz'],['Rapid 10 min',10,0,'rapid'],['Rapid 15+10',15,10,'rapid'],['Rapid 30 min',30,0,'rapid']];
const newGame=(level,youWhite,tc=6)=>({tc,ms:{w:TIMES[tc][1]*60000,b:TIMES[tc][1]*60000},s:startState(),level,youWhite,seen:{},over:null,unrated:false,last:null});
let game=null,picked=null,promo='q';
const pool=()=>game?TIMES[game.tc??0][3]:'rapid';
const myRating=(k=pool())=>{const key=k==='rapid'?'elo':'elo_'+k;return extra[key]||(extra[key]={r:1200,games:0,w:0,l:0,d:0})};
const timed=()=>game&&!game.over&&TIMES[game.tc??0][1]>0;
const clockText=ms=>{const t=Math.max(0,ms)/1000;return t<20?t.toFixed(1):Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')};
let ticking=null,mark=0,moveTimer=null;
const stopClock=()=>{clearInterval(ticking);ticking=null};
// Take the time used off the side to move. Clocks start after White's first move.
function charge(){
 const now=Date.now(),used=now-mark;mark=now;
 if(!timed()||!game.last||document.hidden)return;
 const side=game.s.w?'w':'b';if(side!==(game.youWhite?'w':'b')&&engineState==='loading')return;
 game.ms[side]-=used;
 if(game.ms[side]<=0){game.ms[side]=0;const other=game.s.b.filter(p=>p!=='.'&&isW(p)!==game.s.w).length;finish(other>1?(game.s.w?'black':'white'):'draw');stopClock();thinking=false;clearTimeout(moveTimer);keepGame();drawChess()}
}
function paintClocks(){for(const side of['w','b']){const n=$('clk'+side);if(n)n.textContent=(side===(game.youWhite?'w':'b')?'You ':'Bot ')+clockText(game.ms[side])}}
function startClock(){stopClock();mark=Date.now();if(timed())ticking=setInterval(()=>{if(!$('chess')){stopClock();return}charge();paintClocks()},200)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(game&&extra.chess)keepGame()}else mark=Date.now()});
// Obvious moves are quick; open positions take longer. Never more than 5 seconds.
function pause(g,m,moves){
 if(moves.length===1)return 0;
 const recapture=g.last&&m.t===g.last[1];
 let t=recapture?300+Math.random()*500:g.s.full<5?300+Math.random()*900:600+Math.random()*Math.min(4400,moves.length*120);
 if(TIMES[g.tc??0][1])t=Math.min(t,g.ms[g.s.w?'w':'b']/30);
 return Math.min(5000,t);
}
const keepGame=()=>{extra.chess=game;save()};
function finish(winner){
 const score=winner==='draw'?.5:(winner==='white')===game.youWhite?1:0,e=myRating();
 game.over=score===1?'You won':score===0?'You lost':'Draw';
 if(game.unrated){game.over+=' (not rated)';return}
 const before=e.r,expect=1/(1+10**((LEVELS[game.level][3]-before)/400));
 e.r=Math.round(before+32*(score-expect));e.games++;e[score===1?'w':score===0?'l':'d']++;
 game.over+=`. Rating ${before} → ${e.r}`;
}
function apply(m){
 charge();if(game.over)return;
 const mover=game.s.w?'w':'b';if(timed()&&game.last)game.ms[mover]+=TIMES[game.tc][2]*1000;
 game.s=play(game.s,m);game.last=[m.f,m.t];const k=position(game.s);game.seen[k]=(game.seen[k]||0)+1;
 const r=result(game.s,game.seen);if(r){finish(r);stopClock()}keepGame();drawChess();
}
let thinking=false;
function think(){
 if(!game||game.over||game.s.w===game.youWhite||thinking||route().v!=='chess')return;
 if(engineState==='off'){loadEngine();return}
 if(engineState==='loading')return;
 thinking=true;const g=game,moves=legal(g.s),began=Date.now();
 const done=m=>{moveTimer=setTimeout(()=>{thinking=false;if(game!==g||g.over||route().v!=='chess')return think();apply(m)},Math.max(0,pause(g,m,moves)-(Date.now()-began)))};
 if(engineState==='failed'){g.unrated=true;const takes=moves.filter(m=>g.s.b[m.t]!=='.'),pool=takes.length?takes:moves;done(pool[Math.floor(Math.random()*pool.length)]);return}
 const [,skill,depth]=LEVELS[g.level];
 waiting=best=>done(moves.find(m=>uci(m)===best)||moves[0]);
 engine.postMessage('setoption name Skill Level value '+skill);
 engine.postMessage('position fen '+fen(g.s));
 engine.postMessage('go depth '+depth+' movetime '+Math.max(50,Math.min(moves.length===1?50:2000,TIMES[g.tc??0][1]?Math.round(g.ms[g.s.w?'w':'b']/40):2000)));
}
const GLYPH={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
function drawChess(){
 const box=$('chess');if(!box||!game)return;box.textContent='';
 const e=myRating(),lv=LEVELS[game.level];
 box.append(el('p','pace',`Your ${pool()} rating ${e.r} (${e.w} won, ${e.l} lost, ${e.d} drawn). Bot: ${lv[0]}, about ${lv[3]}.`));
 const mine=!game.over&&game.s.w===game.youWhite,moves=mine?legal(game.s):[];
 const status=game.over||(mine?(inCheck(game.s,game.s.w)?'Check!':'Your move.'):engineState==='loading'?'Loading engine…':'Thinking…');
 box.append(el('strong','',status));
 if(engineState==='failed')box.append(el('p','pace','Stockfish unavailable · simple bot, unrated'),button('Try Stockfish again','',()=>{engineState='off';think();drawChess()}));
 const board=el('div','chessboard');
 for(let k=0;k<64;k++){
  const i=game.youWhite?k:63-k,p=game.s.b[i],dark=(i%8+Math.floor(i/8))%2;
  const b=button(p==='.'?'':GLYPH[p.toLowerCase()]+'\uFE0E','sqr '+(dark?'dk':'lt')+(p!=='.'?(isW(p)?' pw':' pb'):''),()=>{
   const m=moves.find(x=>x.f===picked&&x.t===i&&(!x.pr||x.pr===promo));
   if(m){picked=null;apply(m);think();return}
   picked=moves.some(x=>x.f===i)?i:null;drawChess();
  },sq(i)+(p==='.'?'':' '+(isW(p)?'white ':'black ')+p.toLowerCase()));
  if(i===picked)b.classList.add('sel');if(game.last&&game.last.includes(i))b.classList.add('last');
  if(moves.some(x=>x.f===picked&&x.t===i))b.classList.add('hint');
  board.append(b);
 }
 if(TIMES[game.tc??0][1]){const row=el('div','row');for(const side of game.youWhite?['b','w']:['w','b']){const n=el('strong','num');n.id='clk'+side;row.append(n)}box.append(row)}
 box.append(board);paintClocks();
}
P.pages.chess=page=>{
 page.append(button('← Games','',()=>go('games')),el('h2','','Chess'));
 if(!game&&extra.chess&&extra.chess.s){game=JSON.parse(JSON.stringify(extra.chess));if(game.tc===undefined){game.tc=0;game.ms={w:0,b:0}}}
 const speed=el('select');TIMES.forEach((t,i)=>{const o=el('option','',t[0]);o.value=i;speed.append(o)});speed.value=game?game.tc:6;speed.setAttribute('aria-label','Time control');
 const level=el('select'),side=el('select'),pr=el('select');
 LEVELS.forEach((l,i)=>{const o=el('option','',`${l[0]} (~${l[3]})`);o.value=i;level.append(o)});level.value=game?game.level:1;level.setAttribute('aria-label','Bot level');
 for(const [v,t] of[['w','Play White'],['b','Play Black']]){const o=el('option','',t);o.value=v;side.append(o)}side.value=game&&!game.youWhite?'b':'w';side.setAttribute('aria-label','Your colour');
 for(const [v,t] of[['q','Promote to queen'],['r','Promote to rook'],['b','Promote to bishop'],['n','Promote to knight']]){const o=el('option','',t);o.value=v;pr.append(o)}pr.value=promo;pr.onchange=()=>promo=pr.value;pr.setAttribute('aria-label','Promotion');
 let sure=false;
 const fresh=button('New game','primary',()=>{
  if(game&&!game.over&&game.last){if(!sure){sure=true;fresh.textContent='Resign? Counts as a loss';return}finish(game.youWhite?'black':'white')}
  thinking=false;waiting=null;clearTimeout(moveTimer);if(engine&&engineState==='ready')engine.postMessage('stop');
  game=newGame(Number(level.value),side.value==='w',Number(speed.value));picked=null;keepGame();sure=false;fresh.textContent='New game';drawChess();startClock();think()});
 const box=el('div');box.id='chess';
 const credit=el('a','pace','Engine: Stockfish.js, GPL v3');credit.href='https://github.com/nmrugg/stockfish.js';credit.target='_blank';credit.rel='noopener';
 page.append(speed,level,side,pr,fresh,box,credit);
 if(!game){game=newGame(1,true);keepGame()}
 drawChess();startClock();think();
};

// ---- other games
let timer=null;
const stop=()=>{clearInterval(timer);timer=null};
addEventListener('hashchange',()=>{stop();picked=null;if(ticking){stopClock();if(game)keepGame()}clearTimeout(moveTimer);thinking=false;waiting=null});
const best=(k,v,low)=>{const b=extra.best||(extra.best={});if(v!==undefined&&(b[k]===undefined||(low?v<b[k]:v>b[k]))){b[k]=v;save()}return b[k]};
function screen(page,title,setup){page.append(button('← Games','',()=>go('games')),el('h2','',title));const info=el('p','pace'),grid=el('div'),again=button('New game','primary',()=>{stop();setup(info,grid)});page.append(info,grid,again);stop();setup(info,grid)}
function cells(grid,n,size,label){grid.className='grid';grid.style.gridTemplateColumns=`repeat(${n},1fr)`;grid.textContent='';return Array.from({length:size},(_,i)=>{const b=button('','cell',()=>{},label+' '+(i+1));grid.append(b);return b})}
function swipe(node,move){let x,y;node.style.touchAction='none';node.onpointerdown=e=>{x=e.clientX;y=e.clientY};node.onpointerup=e=>{const dx=e.clientX-x,dy=e.clientY-y;if(Math.max(Math.abs(dx),Math.abs(dy))>24)move(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))}}
function pad(grid,move){const row=el('div','row');for(const [d,t] of[['left','←'],['up','↑'],['down','↓'],['right','→']])row.append(button(t,'',()=>move(d),d));grid.after(row);return row}

P.pages.tictactoe=page=>screen(page,'Tic-tac-toe',(info,grid)=>{
 const b=Array(9).fill(''),c=cells(grid,3,9,'Square');let over=false;info.textContent='Playing as X';
 const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 const won=()=>{for(const l of lines)if(b[l[0]]&&l.every(i=>b[i]===b[l[0]]))return b[l[0]];return b.every(x=>x)?'draw':null};
 const score=me=>{const w=won();if(w)return w==='O'?1:w==='X'?-1:0;const s=b.map((x,i)=>{if(x)return null;b[i]=me?'O':'X';const v=score(!me);b[i]='';return v}).filter(v=>v!==null);return me?Math.max(...s):Math.min(...s)};
 const end=()=>{const w=won();if(w){over=true;info.textContent=w==='draw'?'Draw.':w==='X'?'You win!':'The bot wins.'}return w};
 c.forEach((btn,i)=>btn.onclick=()=>{if(over||b[i])return;b[i]=btn.textContent='X';if(end())return;
  const open=b.map((x,j)=>x?-1:j).filter(j=>j>=0);let pick=open[Math.floor(Math.random()*open.length)];
  if(Math.random()<.8){let top=-2;for(const j of open){b[j]='O';const v=score(false);b[j]='';if(v>top){top=v;pick=j}}}
  b[pick]=c[pick].textContent='O';end()});
});
P.pages.g2048=page=>{let row;screen(page,'2048',(info,grid)=>{
 if(row)row.remove();let b=Array(16).fill(0),score=0;const c=cells(grid,4,16,'Tile');
 const add=()=>{const f=b.map((v,i)=>v?-1:i).filter(i=>i>=0);if(f.length)b[f[Math.floor(Math.random()*f.length)]]=Math.random()<.9?2:4};
 const draw=()=>{c.forEach((x,i)=>x.textContent=b[i]||'');info.textContent=`Score ${score} · Best ${best('g2048',score)}`};
 const move=d=>{let changed=false;for(let n=0;n<4;n++){const idx=[0,1,2,3].map(k=>d==='left'?n*4+k:d==='right'?n*4+3-k:d==='up'?k*4+n:(3-k)*4+n);
   const v=idx.map(i=>b[i]).filter(x=>x),out=[];for(let k=0;k<v.length;k++){if(v[k]===v[k+1]){out.push(v[k]*2);score+=v[k]*2;k++}else out.push(v[k])}
   idx.forEach((i,k)=>{if(b[i]!==(out[k]||0))changed=true;b[i]=out[k]||0})}
  if(changed){add();draw();const stuck=!b.includes(0)&&!b.some((v,i)=>(i%4<3&&v===b[i+1])||(i<12&&v===b[i+4]));if(stuck)info.textContent=`Game over. Score ${score}.`}};
 add();add();draw();swipe(grid,move);row=pad(grid,move);
})};
P.pages.memory=page=>screen(page,'Memory match',(info,grid)=>{
 const set=['🍎','🚲','⭐','🐟','🌙','🎈','🔑','🌵'],deck=[...set,...set].map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),c=cells(grid,4,16,'Card');
 let open=[],found=0,moves=0,lock=false;const low=best('memory',undefined,true);info.textContent='Find the pairs'+(low?` Best: ${low} moves.`:'');
 c.forEach((btn,i)=>btn.onclick=()=>{if(lock||btn.textContent)return;btn.textContent=deck[i];open.push(i);if(open.length<2)return;moves++;const [a,b]=open;
  if(deck[a]===deck[b]){found++;open=[];info.textContent=found===8?`Done in ${moves} moves!`:`${found} of 8 pairs`;if(found===8)best('memory',moves,true)}
  else{lock=true;setTimeout(()=>{c[a].textContent=c[b].textContent='';open=[];lock=false},700)}});
});
P.pages.snake=page=>{let row;screen(page,'Snake',(info,grid)=>{
 if(row)row.remove();grid.textContent='';const cv=el('canvas');cv.width=cv.height=300;cv.style.cssText='width:100%;border-radius:12px;background:#0b1b14';grid.append(cv);const x=cv.getContext('2d');
 let s=[[7,7]],d=[1,0],next=d,food=[11,7],score=0;
 const turn=k=>{const v={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[k];if(v&&(v[0]!==-d[0]||v[1]!==-d[1]))next=v};
 const draw=()=>{x.clearRect(0,0,300,300);x.fillStyle='#ff7a5c';x.fillRect(food[0]*20+2,food[1]*20+2,16,16);x.fillStyle='#5fd09c';for(const [a,b] of s)x.fillRect(a*20+1,b*20+1,18,18);info.textContent=`Score ${score}. Best ${best('snake',score)}.`};
 swipe(cv,turn);row=pad(grid,turn);draw();
 const begin=button('Start','',()=>{begin.remove();timer=setInterval(()=>{d=next;const h=[s[0][0]+d[0],s[0][1]+d[1]],eat=h[0]===food[0]&&h[1]===food[1];
   if(h[0]<0||h[0]>14||h[1]<0||h[1]>14||s.slice(0,eat?s.length:-1).some(p=>p[0]===h[0]&&p[1]===h[1])){stop();info.textContent=`Game over. Score ${score}.`;return}
   s.unshift(h);if(eat){score++;do food=[Math.floor(Math.random()*15),Math.floor(Math.random()*15)];while(s.some(p=>p[0]===food[0]&&p[1]===food[1]))}else s.pop();draw()},160)});
 row.prepend(begin);
})};
P.pages.mines=page=>{let flagBtn;screen(page,'Minesweeper',(info,grid)=>{
 if(flagBtn)flagBtn.remove();const c=cells(grid,8,64,'Field'),mine=Array(64).fill(false),open=Array(64).fill(false);let placed=false,over=false,flag=false;
 const near=i=>K.map(([x,y])=>at(i,x,y)).filter(j=>j>=0),count=i=>near(i).filter(j=>mine[j]).length;info.textContent='10 mines · first tap is safe';
 flagBtn=button('Flag mode: off','',()=>{flag=!flag;flagBtn.textContent='Flag mode: '+(flag?'on':'off')});grid.after(flagBtn);
 const reveal=i=>{if(open[i]||c[i].textContent==='🚩')return;open[i]=true;const n=count(i);c[i].textContent=n||'';c[i].classList.add('open');if(!n)near(i).forEach(reveal)};
 c.forEach((btn,i)=>btn.onclick=()=>{if(over||open[i])return;if(flag){btn.textContent=btn.textContent?'':'🚩';return}if(btn.textContent)return;
  if(!placed){placed=true;let n=0;while(n<10){const j=Math.floor(Math.random()*64);if(j!==i&&!mine[j]){mine[j]=true;n++}}}
  if(mine[i]){over=true;mine.forEach((m,j)=>{if(m)c[j].textContent='💣'});info.textContent='Boom 💥';return}
  reveal(i);if(open.filter(x=>x).length===54){over=true;info.textContent='Field cleared!'}});
})};
P.pages.simon=page=>screen(page,'Simon',(info,grid)=>{
 const c=cells(grid,2,4,'Pad'),colors=['#d9483b','#2e8b57','#2b6cb0','#d9a21b'],seq=[];let step=0,busy=true;
 c.forEach((b,i)=>{b.style.cssText=`background:${colors[i]}!important;min-height:110px;opacity:.5`;b.textContent=i+1});
 const flash=i=>{c[i].style.opacity=1;setTimeout(()=>c[i].style.opacity=.5,300)};
 const round=()=>{busy=true;step=0;seq.push(Math.floor(Math.random()*4));info.textContent=`Round ${seq.length}. Watch. Best ${best('simon')||0}.`;let k=0;stop();timer=setInterval(()=>{if(k<seq.length)flash(seq[k++]);else{stop();busy=false;info.textContent='Your turn.'}},600)};
 c.forEach((b,i)=>b.onclick=()=>{if(busy)return;flash(i);if(i!==seq[step]){busy=true;info.textContent=`Missed at round ${seq.length}`;return}if(++step===seq.length){best('simon',seq.length);busy=true;setTimeout(()=>{if(c[0].isConnected)round()},700)}});
 setTimeout(()=>{if(c[0].isConnected&&!seq.length)round()},600);
});

const GAMES=[['chess','Chess'],['tictactoe','Tic-tac-toe'],['g2048','2048'],['memory','Memory match'],['snake','Snake'],['mines','Minesweeper'],['simon','Simon']];
P.pages.games=page=>{
 page.append(button('← Home','',()=>go('home')),el('h2','','Mini games'),el('p','pace',`Chess ratings: bullet ${myRating('bullet').r}, blitz ${myRating('blitz').r}, rapid ${myRating('rapid').r}`));
 const g=el('div','duo');for(const [id,name] of GAMES)g.append(button(name,'',()=>go(id)));page.append(g);
};
P.tools.push(['games','Mini games']);
const css=document.createElement('style');css.textContent=`.chessboard{display:grid;grid-template-columns:repeat(8,1fr);margin:8px 0;border-radius:10px;overflow:hidden}
.chessboard button.sqr{aspect-ratio:1;min-height:0;min-width:0;padding:0;border:0!important;border-radius:0!important;font-size:min(9vw,36px);line-height:1;backdrop-filter:none!important;box-shadow:none!important}
.chessboard button.sqr.lt{background:#eed9b6!important}.chessboard button.sqr.dk{background:#a97a55!important}.chessboard button.sqr.pw{color:#fff;text-shadow:0 0 2px #000,0 0 2px #000}.chessboard button.sqr.pb{color:#111}
.chessboard button.sqr.last{background:#d6d468!important}.chessboard button.sqr.sel{background:#6fbf73!important}.chessboard button.sqr.hint{outline:3px solid #1d7a52;outline-offset:-3px}
.grid{display:grid;gap:5px;margin:8px 0}button.cell{aspect-ratio:1;min-width:0;min-height:0;padding:0;font-size:22px;font-weight:600}button.cell.open{opacity:.55}`;
document.head.append(css);
window.CHESS={startState,legal,play,fen};
})();
