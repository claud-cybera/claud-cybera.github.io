// Version 1.18: Camera. Burst capture, tile alignment, ghost-safe merging, HDR tone mapping and saveable looks.
(()=>{
const P=window.PLUS;

// The alignment and merge step, written in C (merge.c) and compiled to WebAssembly.
const MERGE_WASM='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';

// Image engine. It has no page access, so it can run inside a background worker.
function camCore(wasm64){
 'use strict';
 const T=64;
 let W=0,H=0,first=null,refY=null,refPyr=null,acc=null,wsum=null,merged=null,frames=0,sigma=2,blocks=0,moved=0;
 const clamp=(v,a,b)=>v<a?a:v>b?b:v;
 // Fast path in C. If the phone cannot run it, the JavaScript below does the same job.
 let module=null,native=null,input=0;
 try{if(wasm64)module=new WebAssembly.Module(Uint8Array.from(atob(wasm64),c=>c.charCodeAt(0)))}catch(e){}
 function start(w,h){
  W=w;H=h;first=refY=refPyr=acc=wsum=merged=null;frames=blocks=moved=0;sigma=2;native=null;
  if(module)try{const x=new WebAssembly.Instance(module).exports;input=x.init(w,h);if(input)native=x}catch(e){}
 }
 function luma(d){const y=new Uint8Array(W*H);for(let i=0,j=0;i<y.length;i++,j+=4)y[i]=(d[j]*77+d[j+1]*150+d[j+2]*29)>>8;return y}
 function half(l){
  const w=l.w>>1,h=l.h>>1,p=new Uint8Array(w*h),s=l.p;
  for(let y=0;y<h;y++){let a=2*y*l.w,b=a+l.w;for(let x=0;x<w;x++,a+=2,b+=2)p[y*w+x]=(s[a]+s[a+1]+s[b]+s[b+1]+2)>>2}
  return{p,w,h};
 }
 function pyramid(y){const out=[{p:y,w:W,h:H}];while(out.length<4&&Math.min(out[out.length-1].w,out[out.length-1].h)>=128)out.push(half(out[out.length-1]));return out}
 // Noise level, read from the flattest parts of the picture.
 function noise(y){
  const list=[],sx=Math.max(9,W>>6),sy=Math.max(9,H>>6);
  for(let by=0;by+8<=H;by+=sy)for(let bx=0;bx+9<=W;bx+=sx){let s=0;for(let r=by;r<by+8;r++)for(let c=0,i=r*W+bx;c<8;c++,i++)s+=Math.abs(y[i]-y[i+1]);list.push(s/64)}
  list.sort((a,b)=>a-b);return list.length?clamp(list[Math.floor(list.length*.2)]/1.13,.5,12):2;
 }
 function cost(a,b,x0,y0,bw,bh,dx,dy,step){
  const w=a.w,xa=Math.max(x0,-dx),xb=Math.min(x0+bw,w,w-dx),ya=Math.max(y0,-dy),yb=Math.min(y0+bh,a.h,a.h-dy);
  if(xb<=xa||yb<=ya||(xb-xa)*(yb-ya)<bw*bh/3)return 1e9;
  const p=a.p,q=b.p;let s=0,n=0;
  for(let y=ya;y<yb;y+=step){let i=y*w+xa,j=(y+dy)*w+xa+dx;for(let x=xa;x<xb;x+=step,i+=step,j+=step){s+=Math.abs(p[i]-q[j]);n++}}
  return s/n;
 }
 function search(a,b,x0,y0,bw,bh,cx,cy,r,step,pen,gx,gy){
  let best=Infinity,bx=cx,by=cy;
  for(let dy=cy-r;dy<=cy+r;dy++)for(let dx=cx-r;dx<=cx+r;dx++){const c=cost(a,b,x0,y0,bw,bh,dx,dy,step)+pen*(Math.abs(dx-gx)+Math.abs(dy-gy));if(c<best){best=c;bx=dx;by=dy}}
  return[bx,by];
 }
 // Whole-picture hand shake, coarse to fine.
 function globalShift(alt){
  const top=refPyr.length-1;let gx=0,gy=0;
  for(let L=top;L>=0;L--){
   const a=refPyr[L],x0=a.w>>3,y0=a.h>>3,bw=a.w-2*x0,bh=a.h-2*y0;
   if(L<top){gx*=2;gy*=2}
   [gx,gy]=search(a,alt[L],x0,y0,bw,bh,gx,gy,L===top?8:1,Math.max(1,Math.floor(Math.min(bw,bh)/128)),0,0,0);
  }
  return[gx,gy];
 }
 // Each 64px tile then gets its own correction, for rotation and moving things.
 function tileShift(alt,tx,ty,g){
  let L=Math.min(2,refPyr.length-1),s=1<<L,dx=Math.round(g[0]/s),dy=Math.round(g[1]/s),r=3;
  for(;L>=0;L--){
   const a=refPyr[L];s=1<<L;const size=Math.min(L===2?24:T/s,a.w,a.h);
   const x0=clamp(Math.round((tx+T/2)/s-size/2),0,a.w-size),y0=clamp(Math.round((ty+T/2)/s-size/2),0,a.h-size);
   [dx,dy]=search(a,alt[L],x0,y0,size,size,dx,dy,r,L?1:2,L?.35:.25,Math.round(g[0]/s),Math.round(g[1]/s));
   if(L){dx*=2;dy*=2}r=1;
  }
  return[dx,dy];
 }
 // 4x4 blocks that do not match the reference are left out, so moving things do not turn into ghosts.
 function mergeTile(d,y,tx,ty,dx,dy,lut){
  const xe=Math.min(tx+T,W),ye=Math.min(ty+T,H);
  for(let by=ty;by<ye;by+=4)for(let bx=tx;bx<xe;bx+=4){
   const ex=Math.min(bx+4,W),ey=Math.min(by+4,H);let sd=0,ad=0,n=(ex-bx)*(ey-by);
   // Blocks that stay inside the picture after shifting skip the edge checks (much faster).
   const inside=bx+dx>=0&&ex+dx<=W&&by+dy>=0&&ey+dy<=H,off=dy*W+dx;
   for(let r=by;r<ey;r++)for(let c=bx,i=r*W+bx;c<ex;c++,i++){const v=y[inside?i+off:clamp(r+dy,0,H-1)*W+clamp(c+dx,0,W-1)]-refY[i];sd+=v;ad+=v<0?-v:v}
   const mean=(sd<0?-sd:sd)/n,spread=ad/n-1.4*sigma-2,diff=mean>spread?mean:spread,w=lut[diff<255?diff|0:255];
   blocks++;if(w<4)moved++;if(!w)continue;
   for(let r=by;r<ey;r++)for(let c=bx,i=r*W+bx;c<ex;c++,i++){
    const j=(inside?i+off:clamp(r+dy,0,H-1)*W+clamp(c+dx,0,W-1))<<2,k=i*3;
    acc[k]+=w*d[j];acc[k+1]+=w*d[j+1];acc[k+2]+=w*d[j+2];wsum[i]+=w;
   }
  }
 }
 function add(d){
  if(d.length!==W*H*4||frames>=30)return frames;
  if(native){new Uint8Array(native.memory.buffer,input,d.length).set(d);return frames=native.add()}
  if(!frames){first=d;refY=luma(d);refPyr=pyramid(refY);sigma=noise(refY);return frames=1}
  if(!acc){
   acc=new Uint16Array(W*H*3);wsum=new Uint16Array(W*H);
   for(let i=0;i<W*H;i++){acc[i*3]=8*first[i*4];acc[i*3+1]=8*first[i*4+1];acc[i*3+2]=8*first[i*4+2];wsum[i]=8}
  }
  const y=luma(d),alt=pyramid(y),g=globalShift(alt),lut=new Uint8Array(256),lo=2+sigma,hi=8+3*sigma;
  for(let k=0;k<256;k++)lut[k]=k<=lo?8:k>=hi?0:Math.round(8*(hi-k)/(hi-lo));
  for(let ty=0;ty<H;ty+=T)for(let tx=0;tx<W;tx+=T){const[dx,dy]=tileShift(alt,tx,ty,g);mergeTile(d,y,tx,ty,dx,dy,lut)}
  return++frames;
 }
 function box(src,w,h,r){
  if(r<1)return src;
  const tmp=new Float32Array(w*h),out=new Float32Array(w*h),n=2*r+1;
  for(let y=0;y<h;y++){const o=y*w;let s=0;for(let k=-r;k<=r;k++)s+=src[o+clamp(k,0,w-1)];
   for(let x=0;x<w;x++){tmp[o+x]=s/n;s+=src[o+Math.min(w-1,x+r+1)]-src[o+Math.max(0,x-r)]}}
  for(let x=0;x<w;x++){let s=0;for(let k=-r;k<=r;k++)s+=tmp[clamp(k,0,h-1)*w+x];
   for(let y=0;y<h;y++){out[y*w+x]=s/n;s+=tmp[Math.min(h-1,y+r+1)*w+x]-tmp[Math.max(0,y-r)*w+x]}}
  return out;
 }
 function finish(c,ev){
  const N=W*H;
  if(!merged){
   if(native){
    const m=native.memory.buffer;sigma=native.sigma();blocks=native.blocks();moved=native.moved();
    if(frames>1){acc=new Uint16Array(m,native.acc(),N*3);wsum=new Uint16Array(m,native.wsum(),N)}else first=new Uint8Array(m,native.first(),N*4);
   }
   merged=new Uint8Array(N*3);
   for(let i=0;i<N;i++){const k=i*3;
    if(acc){const w=wsum[i],h=w>>1;merged[k]=(acc[k]+h)/w;merged[k+1]=(acc[k+1]+h)/w;merged[k+2]=(acc[k+2]+h)/w}
    else{merged[k]=first[i*4];merged[k+1]=first[i*4+1];merged[k+2]=first[i*4+2]}}
   acc=wsum=first=refY=refPyr=native=null;
  }
  const m=merged,still=blocks?1-moved/blocks:1,sig=sigma/Math.sqrt(1+(frames-1)*still);
  const Y=new Uint8Array(N);for(let i=0;i<N;i++)Y[i]=(m[i*3]*77+m[i*3+1]*150+m[i*3+2]*29)>>8;

  // Dark pictures get extra noise cleanup.
  if(c.scene){let t=0,n=0;for(let i=0;i<N;i+=97){t+=Y[i];n++}if(t/n<50)c={...c,denoise:Math.min(100,c.denoise+35)}}

  // Noise cleanup: average each pixel with the neighbours that look like it.
  let Yd=Y;
  if(c.denoise>0){
   const t=1+c.denoise/100*(2+sig*5),near=[-W-1,-W,-W+1,-1,1,W-1,W,W+1];Yd=new Uint8Array(Y);
   for(let y=1;y<H-1;y++)for(let x=1,i=y*W+1;x<W-1;x++,i++){
    const v=Y[i];let s=v*2,n=2;
    for(let k=0;k<8;k++){const u=Y[i+near[k]];if(u-v<t&&v-u<t){s+=u;n++}}
    Yd[i]=(s+(n>>1))/n;
   }
  }
  // Colour at half size, smoothed to remove coloured speckles.
  const cw=(W+1)>>1,ch=(H+1)>>1;let Cb=new Float32Array(cw*ch),Cr=new Float32Array(cw*ch);
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){
   const a=(2*y*W+2*x)*3,right=2*x+1<W?3:0,down=2*y+1<H?W*3:0;
   const r=(m[a]+m[a+right]+m[a+down]+m[a+down+right])/4,g=(m[a+1]+m[a+right+1]+m[a+down+1]+m[a+down+right+1])/4,b=(m[a+2]+m[a+right+2]+m[a+down+2]+m[a+down+right+2])/4;
   Cb[y*cw+x]=-.1687*r-.3313*g+.5*b;Cr[y*cw+x]=.5*r-.4187*g-.0813*b;
  }
  const blur=Math.round(c.denoise/20);Cb=box(Cb,cw,ch,blur);Cr=box(Cr,cw,ch,blur);

  // White balance and black/white points.
  const hist=new Uint32Array(256),step=Math.max(1,Math.floor(Math.sqrt(N/250000)));let sr=0,sg=0,sb=0,total=0;
  for(let y=0;y<H;y+=step)for(let x=0;x<W;x+=step){const i=y*W+x,v=Yd[i];hist[v]++;total++;if(v>25&&v<235){sr+=m[i*3];sg+=m[i*3+1];sb+=m[i*3+2]}}
  const gain=(a,b)=>c.autoWB&&b?1+(clamp(a/b,.8,1.25)-1)*.6:1,warmR=gain(sg,sr),warmB=gain(sg,sb);let gR=warmR,gB=warmB;
  let lo=0,hi=255;
  if(c.autoLevels){
   for(let v=0,n=0;v<256;v++){n+=hist[v];if(n>total*.004){lo=Math.min(v,24)*.4;break}}
   for(let v=255,n=0;v>=0;v--){n+=hist[v];if(n>total*.006){hi=Math.max(v,180);break}}
  }

  // Scene auto-tune: cut haze, calm washed-out shots, open up dark ones, keep lamps on black.
  let gamma=1,vivid=0;
  if(c.scene&&total){
   const at_=p=>{for(let v=0,n=0;v<256;v++){n+=hist[v];if(n>=total*p)return v}return 255};
   const p1=at_(.01),p50=at_(.5),p99=at_(.99);
   lo=Math.max(lo,Math.min(p1*(p1>30?.95:.8),95));
   const mid=clamp((p50-lo)/Math.max(1,hi-lo),.01,.99);
   let blown=0;for(let v=250;v<256;v++)blown+=hist[v];blown/=total;
   // A lamp on a dark background keeps its own colour and a deep surround.
   if(blown>.06&&p50<120&&p1<=30){gamma=1.5;gR=gB=1}
   else if(p1>30)gamma=clamp(Math.log(.3)/Math.log(mid),1,1.6);
   else if(blown>.02)gamma=1.25;
   else if(mid>.55)gamma=Math.min(1.45,Math.log(.48)/Math.log(mid));
   else if(mid<.3)gamma=Math.max(.6,Math.log(.3)/Math.log(mid));
   vivid=.1;
  }
  const range=1/Math.max(1,hi-lo);
  // Tone curve: exposure, shadow lift, highlight roll-off, contrast.
  const curve=new Float32Array(1025),exposure=Math.pow(2,c.exposure+(ev||0)),shadow=c.shadows/100*(gamma>1?.25:1),knee=1-.45*c.highlights/100,k=c.contrast/100;
  for(let i=0;i<=1024;i++){
   let v=Math.pow(i/1024,gamma)*exposure;
   if(v<1)v*=1+shadow*1.6*Math.pow(1-v,3);
   if(v>knee&&knee<1)v=knee+(1-knee)*Math.tanh((v-knee)/(1-knee));
   v=clamp(v,0,1);
   v+=k>0?k*1.2*(v*v*(3-2*v)-v):k*.5*(v-.5);
   curve[i]=clamp(v,0,1);
  }
  // Edge-aware base layer, so shadows lift without glowing outlines.
  const qw=Math.max(1,W>>2),qh=Math.max(1,H>>2),I=new Float32Array(qw*qh),II=new Float32Array(qw*qh);
  for(let y=0;y<qh;y++)for(let x=0;x<qw;x++){
   let s=0,n=0;for(let r=4*y;r<Math.min(4*y+4,H);r++)for(let q=4*x;q<Math.min(4*x+4,W);q++){s+=Yd[r*W+q];n++}
   const v=clamp((s/n-lo)*range,0,1);I[y*qw+x]=v;II[y*qw+x]=v*v;
  }
  const R=Math.max(2,Math.round(qw/48)),mI=box(I,qw,qh,R),mII=box(II,qw,qh,R),A=new Float32Array(qw*qh),B=new Float32Array(qw*qh);
  for(let i=0;i<A.length;i++){const vr=Math.max(0,mII[i]-mI[i]*mI[i]);A[i]=vr/(vr+.01);B[i]=mI[i]*(1-A[i])}
  const mA=box(A,qw,qh,R),mB=box(B,qw,qh,R);

  const out=new Uint8ClampedArray(N*4),amount=c.sharpness/55*1.6,core=1+sig*1.5,detail=1+c.detail/120;
  const sat=1+c.saturation/100+vivid,warm=c.warmth/250,tint=c.tint/300,vig=c.vignette/100*.6,fade=c.fade/255;
  const table=(size,low,div)=>{const a=new Int32Array(size),b=new Int32Array(size),f=new Float32Array(size);for(let i=0;i<size;i++){const p=clamp((i+.5)/div-.5,0,low-1);a[i]=p|0;b[i]=Math.min(low-1,a[i]+1);f[i]=p-a[i]}return{a,b,f}};
  const qx=table(W,qw,4),qy=table(H,qh,4),hx=table(W,cw,2),hy=table(H,ch,2);
  const at=(p,w,tx,ty,x,y)=>{const r0=ty.a[y]*w,r1=ty.b[y]*w,x0=tx.a[x],x1=tx.b[x],f=tx.f[x],top=p[r0+x0]+(p[r0+x1]-p[r0+x0])*f;return top+(p[r1+x0]+(p[r1+x1]-p[r1+x0])*f-top)*ty.f[y]};
  for(let y=0;y<H;y++){
   const dy=(2*y/H-1),inner=y>0&&y<H-1;
   for(let x=0,i=y*W;x<W;x++,i++){
    let v=Yd[i];
    if(amount&&inner&&x>0&&x<W-1){
     let hp=v-(4*v+2*(Yd[i-1]+Yd[i+1]+Yd[i-W]+Yd[i+W])+Yd[i-W-1]+Yd[i-W+1]+Yd[i+W-1]+Yd[i+W+1])/16;
     const size=hp<0?-hp:hp;if(size<core)hp*=size/core;v+=clamp(hp*amount,-14,14);
    }
    const lv=clamp((v-lo)*range,0,1),base=clamp(at(mA,qw,qx,qy,x,y)*lv+at(mB,qw,qx,qy,x,y),0,1);
    const tb=curve[base*1024|0],g=clamp(tb/Math.max(base,.02),.3,4);
    const light=clamp(tb+(lv-base)*detail*Math.min(g,1.8),0,1)*255;
    let u=0,w=0;
    if(!c.mono){
     u=at(Cb,cw,hx,hy,x,y);w=at(Cr,cw,hx,hy,x,y);
     // Extra colour goes mostly to dull areas, so skin does not turn orange.
     const dull=1-Math.min(1,(Math.abs(u)+Math.abs(w))/120)*.6;
     const q=(sat>1?1+(sat-1)*dull:sat)*clamp(Math.sqrt(g),.8,1.35);u*=q;w*=q;
    }
    let r=(light+1.402*w)*gR*(1+warm),gg=(light-.344*u-.714*w)*(1-tint),b=(light+1.772*u)*gB*(1-warm);
    if(vig){const dx=2*x/W-1,d=(dx*dx+dy*dy)/2,f=1-vig*d*d*2.2;r*=f;gg*=f;b*=f}
    if(fade){r=r*(1-fade)+255*fade;gg=gg*(1-fade)+255*fade;b=b*(1-fade)+255*fade}
    const o=i*4;out[o]=r;out[o+1]=gg;out[o+2]=b;out[o+3]=255;
   }
  }
  return{data:out,w:W,h:H,frames,moving:blocks?moved/blocks:0};
 }
 return{start,add,finish,isNative:()=>!!native};
}
window.CAMCORE=camCore;window.MERGE_WASM=MERGE_WASM;

// Object recognition: Google's MediaPipe with the EfficientDet-Lite0 model (Apache 2.0, 80 everyday things).
// Downloaded the first time it is switched on. Self-contained, so it can run in a background worker.
function detCore(){
 const LIB='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision';
 const MODELS=['https://huggingface.co/litert-community/MediaPipe-ObjectDetector-EfficientDet-Lite0/resolve/main/efficientdet_lite0_int8.tflite','https://storage.googleapis.com/mediapipe-tasks/object_detector/efficientdet_lite0_uint8.tflite'];
 let det=null;
 async function load(){
  let last;
  for(const base of[LIB+'@0.10.14',LIB])for(const model of MODELS)try{
   const m=await import(base+'/vision_bundle.mjs'),files=await m.FilesetResolver.forVisionTasks(base+'/wasm');
   det=await m.ObjectDetector.createFromOptions(files,{baseOptions:{modelAssetPath:model,delegate:'CPU'},runningMode:'IMAGE',scoreThreshold:.4,maxResults:10});
   return;
  }catch(e){last=e}
  throw last;
 }
 const run=img=>det.detect(img).detections.map(d=>{const c=d.categories[0],b=d.boundingBox;return{name:c.categoryName,score:c.score,box:[b.originX,b.originY,b.width,b.height]}});
 return{load,run};
}

// Runs in a worker so the screen stays smooth; falls back to the page if the worker cannot load it.
let detector=null,seeing=false,round=0;
function workerDetector(){
 const src='const core=('+detCore+')();onmessage=async e=>{const m=e.data;try{let r=null;if(m.img){r=core.run(m.img);m.img.close()}else await core.load();postMessage({id:m.id,r})}catch(err){postMessage({id:m.id,error:String(err&&err.message||err)})}}';
 const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'})),w=new Worker(url),wait={};let n=0;
 const fail=why=>{for(const id in wait){wait[id].no(new Error(why));delete wait[id]}};
 w.onmessage=e=>{const p=wait[e.data.id];if(!p)return;delete wait[e.data.id];e.data.error?p.no(new Error(e.data.error)):p.ok(e.data.r)};
 w.onerror=()=>fail('Recognition stopped');
 const ask=(img)=>new Promise((ok,no)=>{const id=++n;wait[id]={ok,no};w.postMessage({id,img},img?[img]:[])});
 return{load:()=>ask(null),run:ask,stop(){w.terminate();fail('Stopped')}};
}
function pageDetector(){const core=detCore();return{load:core.load,run:async img=>{const r=core.run(img);img.close();return r},stop(){}}}
function getDetector(){
 if(!detector){
  const mine=detector={api:workerDetector()};
  mine.ready=mine.api.load().catch(async()=>{mine.api.stop();mine.api=pageDetector();await mine.api.load()}).catch(e=>{if(detector===mine)detector=null;throw e});
 }
 return detector.ready.then(()=>detector.api);
}
function stopDetector(){stopSeeing();if(detector){detector.api.stop();detector=null}}
function stopSeeing(){seeing=false;round++;if(ui.marks){ui.marks.textContent='';ui.found.textContent='';ui.see.setAttribute('aria-pressed','false')}}
const small=bmp=>createImageBitmap(bmp,{resizeWidth:640,resizeHeight:Math.max(1,Math.round(640*bmp.height/bmp.width))});
const tally=list=>{const n={};for(const d of list)n[d.name]=(n[d.name]||0)+1;return Object.entries(n).map(([k,v])=>v>1?`${v} × ${k}`:k).join(', ')};
function mark(list,w,h){
 const NS='http://www.w3.org/2000/svg',svg=ui.marks;svg.textContent='';svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
 for(const d of list){
  let[x,y,bw,bh]=d.box;if(facing==='user')x=w-x-bw;
  const r=document.createElementNS(NS,'rect'),t=document.createElementNS(NS,'text');
  for(const[k,v]of[['x',x],['y',y],['width',bw],['height',bh]])r.setAttribute(k,v);
  t.setAttribute('x',Math.max(4,x+4));t.setAttribute('y',Math.max(20,y+20));t.textContent=`${d.name} ${Math.round(d.score*100)}%`;
  svg.append(r,t);
 }
 ui.found.textContent=list.length?'Spotted: '+tally(list):'No objects spotted';
}
async function see(){
 if(seeing){stopSeeing();return}
 if(!stream){await open();if(!stream)return}
 seeing=true;const mine=++round;ui.see.setAttribute('aria-pressed','true');ui.found.textContent='Loading model… (internet needed once)';
 try{
  const api=await getDetector();
  while(mine===round&&stream){
   if(!busy&&ui.video.videoWidth){
    const full=await grab(),img=await small(full);full.close();const w=img.width,h=img.height,list=await api.run(img);
    if(mine===round&&!busy)mark(list,w,h);
   }else ui.marks.textContent='';
   // A pause between looks keeps slower phones responsive.
   await sleep(500);
  }
 }catch(e){if(mine===round){stopSeeing();ui.found.textContent='Recognition unavailable. Check the connection.'}}
}
// Names what is in a finished photo, if recognition has been switched on.
async function describe(blob){
 if(!detector)return;
 try{const api=await getDetector(),full=await createImageBitmap(blob),img=await small(full);full.close();const list=await api.run(img);
  if(result&&result.blob===blob&&list.length)ui.info.textContent+=' · Found: '+tally(list);
 }catch(e){}
}

const KNOBS=[['exposure','Exposure',-2,2,.1],['contrast','Contrast',-50,50,1],['shadows','Shadow lift',0,100,1],['highlights','Highlight rescue',0,100,1],['saturation','Colour',-100,100,1],['warmth','Warmth',-50,50,1],['tint','Tint (green to pink)',-50,50,1],['sharpness','Sharpness',0,100,1],['detail','Local detail',0,100,1],['denoise','Noise cleanup',0,100,1],['vignette','Dark corners',0,100,1],['fade','Faded blacks',0,50,1]];
const FLAGS=[['mono','Black and white'],['autoWB','Auto white balance'],['autoLevels','Auto levels'],['scene','Scene auto-tune']];
const BASE_LOOK={exposure:0,contrast:15,shadows:35,highlights:45,saturation:12,warmth:0,tint:0,sharpness:45,detail:30,denoise:40,vignette:0,fade:0,mono:0,autoWB:1,autoLevels:1,scene:1};
const PRESETS={
 'Flagship Natural':BASE_LOOK,
 'Flagship Vivid':{...BASE_LOOK,contrast:25,saturation:38,detail:45,sharpness:55},
 'HDR Punch':{...BASE_LOOK,shadows:65,highlights:80,detail:65,saturation:22},
 'Warm Film':{...BASE_LOOK,contrast:8,warmth:16,saturation:2,fade:14,vignette:35,sharpness:28},
 'Cool Crisp':{...BASE_LOOK,warmth:-12,contrast:24,sharpness:65,detail:40},
 'Soft Portrait':{...BASE_LOOK,contrast:4,detail:5,sharpness:18,denoise:70,warmth:6,vignette:22},
 'Mono Drama':{...BASE_LOOK,mono:1,contrast:42,detail:55,vignette:40},
 'Untouched':{exposure:0,contrast:0,shadows:0,highlights:0,saturation:0,warmth:0,tint:0,sharpness:0,detail:0,denoise:0,vignette:0,fade:0,mono:0,autoWB:0,autoLevels:0,scene:0}};
const MODES={night:{label:'Night',frames:16,ev:0,lift:30,clean:20},portrait:{label:'Portrait',frames:4,ev:0,lift:6,clean:10},photo:{label:'Photo',frames:6,ev:0,lift:0,clean:0},video:{label:'Video'},pro:{label:'Pro',frames:1,ev:0,lift:0,clean:0},hdr:{label:'HDR+',frames:10,ev:-1,lift:15,clean:0},max:{label:'High res',frames:1,ev:0,lift:0,clean:0}};
const RES={fast:[1600,1200],high:[2560,1920],max:[4096,3072]};
const RES_NAMES={fast:'Fast (about 2 MP)',high:'High (about 5 MP)',max:'Maximum the camera allows'};

const clean=v=>{const o={...BASE_LOOK};for(const[k,,lo,hi]of KNOBS){const n=v&&v[k];if(typeof n==='number'&&Number.isFinite(n))o[k]=Math.min(hi,Math.max(lo,n))}for(const[k]of FLAGS)if(v&&k in v)o[k]=v[k]?1:0;return o};
const state=()=>{const s=extra.cam||(extra.cam={});if(!MODES[s.mode])s.mode='photo';if(!RES[s.res])s.res='high';if(typeof s.up!=='boolean')s.up=true;if(![0,3,10].includes(s.timer))s.timer=0;if(typeof s.grid!=='boolean')s.grid=true;if(typeof s.stamp!=='boolean')s.stamp=true;if(typeof s.phone!=='string'||!s.phone.trim())s.phone='Infinix Hot 10s';if(!RATIOS.includes(s.ratio))s.ratio='4:3';if(s.unit!=='x')s.unit='mm';if(!(s.main>=10&&s.main<=60))s.main=26;if(!s.values){s.name='Flagship Natural';s.values={...BASE_LOOK}}return s};
const RATIOS=['4:3','16:9','1:1','full'];
const saved=()=>Array.isArray(extra.camConfigs)?extra.camConfigs:(extra.camConfigs=[]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const toBlob=(cv,q)=>new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no(new Error('Could not write the photo')),'image/jpeg',q));

let root=null,ui={},stream=null,track=null,facing='environment',torch=false,zoom=1,nativeZoom=false;
let worker=null,seq=0,waiting={},busy=false,shot=null,result=null,original=null,showOriginal=false,developing=false,again=false,nativeMax=1,nativeMin=1,rec=null,hush=0;

const css=document.createElement('style');
css.textContent=`.vcam{position:fixed;inset:0;z-index:50;background:#000;color:#fff;display:flex;flex-direction:column;font:14px system-ui,sans-serif;touch-action:manipulation;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}
#vcam button,#vcam label.file{background:none!important;border:0!important;box-shadow:none!important;color:#fff!important;margin:0;width:auto;min-width:0;min-height:40px;padding:6px 8px;font:inherit;backdrop-filter:none!important;border-radius:999px!important}#vcam .vcam-sheet .block{background:none!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important}

#vcam button:disabled{opacity:.4}#vcam [hidden]{display:none!important}
.vcam-stage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden}
.vcam-frame{position:relative;overflow:hidden;background:#0b0b0b;touch-action:none}.vcam-frame video{width:100%;height:100%;object-fit:cover;display:block}
.vcam-grid{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,transparent calc(33.33% - 1px),#fff6 33.33%,transparent calc(33.33% + 1px),transparent calc(66.66% - 1px),#fff6 66.66%,transparent calc(66.66% + 1px)),linear-gradient(transparent calc(33.33% - 1px),#fff6 33.33%,transparent calc(33.33% + 1px),transparent calc(66.66% - 1px),#fff6 66.66%,transparent calc(66.66% + 1px))}
.fcam-marks{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.fcam-marks rect{fill:none;stroke:#ffd60a;stroke-width:3}.fcam-marks text{fill:#fff;stroke:#000;stroke-width:4px;paint-order:stroke;font:600 18px system-ui,sans-serif}
.fcam-say{position:absolute;left:0;right:0;bottom:60px;padding:0 14px;text-align:center;text-shadow:0 1px 4px #000;pointer-events:none}.fcam-say.big{bottom:45%;font-size:64px;font-weight:800}
.vcam-note{position:absolute;top:6px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;text-shadow:0 1px 4px #000;pointer-events:none}.vcam-note>*{margin:0;pointer-events:auto}.vcam-note button{background:#000a!important}
.vcam-pro{max-height:26vh;overflow:auto;padding:0 14px}.vcam-pro label{display:flex;flex-direction:row;align-items:center;gap:8px}.vcam-pro span{width:64px;flex:none}.vcam-pro input{flex:1;accent-color:#ffd60a}
.vcam-sheet{position:absolute;left:0;right:0;bottom:0;max-height:82%;overflow:auto;background:#17171a;border-radius:20px 20px 0 0;padding:8px 12px 24px;display:flex;flex-direction:column;gap:10px;z-index:2}.vcam-sheet>*{flex:none}
.vcam-sheet .fcam{display:flex;flex-direction:column;gap:10px}.vcam-sheet .fcam-row{display:flex;gap:8px;flex-wrap:wrap}.vcam-sheet .fcam-row>*{flex:1}#vcam .vcam-sheet button,#vcam .vcam-sheet label.file{border:1px solid #fff3!important}#vcam .vcam-sheet button.primary{background:#ffd60a!important;color:#000!important}
.vcam-sheet label.line{display:flex;flex-direction:row;justify-content:space-between;align-items:center;min-height:40px}.vcam-sheet input[type=checkbox]{width:22px;height:22px;flex:none}.vcam-sheet input[type=range]{padding:0;width:100%}.vcam-sheet select,.vcam-sheet input:not([type=checkbox]):not([type=range]){width:100%;min-width:0;background:#222;color:#fff}.vcam-sheet label.file{display:flex;justify-content:center;align-items:center;cursor:pointer}.vcam-sheet label.file input{position:absolute;opacity:0;width:1px;height:1px}.vcam-sheet img,.vcam-sheet video{width:100%;border-radius:12px;display:block}.vcam-sheet summary{min-height:40px;font-weight:600}.vcam-sheet .block{background:none;border:0;padding:0;margin:0;display:flex;flex-direction:column;gap:8px;color:#fff}
.vcam-sheet .fcam-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}#vcam .fcam-grid button{padding:0;aspect-ratio:1;overflow:hidden;border-radius:8px!important}#vcam .fcam-grid img{height:100%;object-fit:cover;border-radius:0}
#vcam select,#vcam input:not([type=checkbox]):not([type=range]){background:#222!important;color:#fff!important}#vcam input[type=range],#vcam input[type=checkbox]{background:none!important;box-shadow:none!important}
#vcam .vcam-sheet button[aria-pressed=true]{color:#ffd60a!important;border-color:#ffd60a!important}
#vcam{font-family:Roboto,system-ui,sans-serif}
.vcam-top{display:flex;justify-content:space-between;align-items:center;padding:10px 14px 14px}#vcam .vcam-top button{width:40px;height:40px;padding:8px;display:flex;align-items:center;justify-content:center;position:relative;color:#d8d8d8!important}#vcam .vcam-top button[aria-pressed=true]{color:#ffd21f!important}.vcam-top svg{width:24px;height:24px}.vcam-top small{position:absolute;right:0;bottom:2px;font-size:10px;font-weight:700}
.vcam-low{position:absolute;left:0;right:0;bottom:10px;display:flex;flex-direction:column;align-items:center;gap:6px}
.vcam-zoom{display:flex;align-items:center;background:#0006;border-radius:999px;padding:3px 6px}#vcam .vcam-zoom button{min-width:34px;min-height:34px;padding:0 4px;font-size:13px;font-weight:600}#vcam .vcam-zoom button[aria-pressed=true]{background:#0008!important;color:#ffd21f!important;min-width:44px;height:34px}.vcam-zoom i{font-style:normal;letter-spacing:1px;opacity:.55;font-size:10px;padding:0 1px}
.vcam-side{position:absolute;right:12px;bottom:10px;display:flex;flex-direction:column;align-items:center;gap:14px}#vcam .vcam-side button{background:#0006!important;width:40px;min-height:40px;padding:0;font-size:12px;font-weight:700}#vcam .vcam-side .vcam-badge{width:auto;min-height:28px;padding:0 10px;color:#ffd21f!important;letter-spacing:.5px;text-transform:uppercase;font-size:11px}
.vcam-strip{display:flex;overflow-x:auto;scrollbar-width:none;gap:10px;flex:none;padding:10px 45% 6px}#vcam .vcam-strip button{flex:none;white-space:nowrap;padding:4px 10px;font-size:15px;font-weight:600}#vcam .vcam-strip button[aria-pressed=true]{color:#ffd21f!important;font-weight:700}
.vcam-bar{display:grid;grid-template-columns:1fr auto 1fr;justify-items:center;align-items:center;padding:12px 0 0}
#vcam .vcam-last{width:46px;height:46px;min-height:46px;border-radius:8px!important;background:#222!important}
#vcam .vcam-flip{width:48px;height:48px;padding:11px;background:#222!important}.vcam-flip svg{width:26px;height:26px;display:block}
#vcam .shutter{width:78px;height:78px;border:4px solid #fff!important;padding:0;position:relative;background:none!important}#vcam .shutter:before{content:'';position:absolute;inset:4px;border-radius:50%;border:2px solid #ffd21f}#vcam .shutter:after{content:'';position:absolute;inset:10px;border-radius:50%;background:#fff;transition:inset .12s}#vcam .shutter:active:after{inset:16px}#vcam .shutter.video:after{background:#ff3b30}#vcam .shutter.rec:after{inset:23px;border-radius:5px}
#vcam .vcam-more{align-self:center;flex:none;min-height:34px;padding:4px 20px;opacity:.55;margin:4px 0 10px}.vcam-more svg{width:34px;height:14px;display:block}`;
document.head.append(css);

const LINE={close:'M6 6l12 12M18 6L6 18',flash:'M13 3L5 14h6l-1 7 8-11h-6z',timer:'M12 7v6l4 2M12 21a8 8 0 100-16 8 8 0 000 16zM9 2h6',ratio:'M4 5h16v14H4z',grid:'M4 4h16v16H4zM9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16',settings:'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM8 14.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z',flip:'M5 10a7 7 0 0112-4l2 2M19 4v4h-4M19 14a7 7 0 01-12 4l-2-2M5 20v-4h4',up:'M2 10l15-7 15 7'};
const icon=(name,box='0 0 24 24')=>`<svg viewBox="${box}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${LINE[name]}"/></svg>`;
function say(text,big){if(!ui.say)return;ui.say.textContent=text||'';ui.say.classList.toggle('big',!!big);clearTimeout(hush);if(/^(Ready|Photo ready|Saved|Imported|Video saved)/.test(text))hush=setTimeout(()=>ui.say.textContent='',2500)}
function call(msg,transfer){
 if(!worker){
  const src='const core=('+camCore+')("'+MERGE_WASM+'");onmessage=e=>{const m=e.data;try{if(m.t==="finish"){const r=core.finish(m.cfg,m.ev),buf=r.data.buffer;delete r.data;r.buf=buf;postMessage({id:m.id,r},[buf]);return}if(m.t==="start")core.start(m.w,m.h);else core.add(new Uint8ClampedArray(m.buf));postMessage({id:m.id,r:{}})}catch(err){postMessage({id:m.id,error:String(err&&err.message||err)})}}';
  const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));worker=new Worker(url);URL.revokeObjectURL(url);
  worker.onmessage=e=>{const w=waiting[e.data.id];if(!w)return;delete waiting[e.data.id];e.data.error?w.no(new Error(e.data.error)):w.ok(e.data.r)};
  worker.onerror=()=>drop('The photo engine ran out of memory.');
 }
 return new Promise((ok,no)=>{const id=++seq;waiting[id]={ok,no};worker.postMessage({...msg,id},transfer||[])});
}
// Free the working memory. The finished picture stays on screen.
function drop(why){if(worker)worker.terminate();worker=null;shot=null;for(const id in waiting)waiting[id].no(new Error(why||'Stopped'));waiting={}}

function close(){
 stopSeeing();if(rec&&rec.state!=='inactive')rec.stop();
 if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;track=null;torch=false;
 if(ui.video){ui.video.srcObject=null;ui.video.hidden=true;ui.open.textContent='Open camera';ui.torch.hidden=ui.zoomRow.hidden=true;ui.pro.textContent='';ui.slider.hidden=true}
}
const caps=()=>{try{return track&&track.getCapabilities?track.getCapabilities():{}}catch(e){return{}}};
const constrain=async o=>{try{await track.applyConstraints({advanced:[o]});return true}catch(e){return false}};
async function open(){
 close();const[w,h]=RES[state().res];say('Opening camera…');
 let s;try{s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:facing,width:{ideal:w},height:{ideal:h}}})}
 catch(e){say(e&&e.name==='NotAllowedError'?'Camera permission is off (see phone settings)':'Live camera unavailable. Try “Phone camera app” in settings.');return}
 if(route().v!=='camera'||document.hidden||stream){s.getTracks().forEach(t=>t.stop());return}
 stream=s;track=s.getVideoTracks()[0];const v=ui.video;v.hidden=false;v.srcObject=s;try{await v.play()}catch(e){}
 ui.open.textContent='Close camera';const c=caps();
 if(c.focusMode&&c.focusMode.includes('continuous'))constrain({focusMode:'continuous'});
 ui.torch.hidden=!c.torch;ui.torch.setAttribute('aria-pressed','false');
 nativeZoom=!!(c.zoom&&c.zoom.max>c.zoom.min);nativeMin=nativeZoom?c.zoom.min:1;nativeMax=nativeZoom?c.zoom.max:1;zoom=1;
 ui.zoomRow.hidden=false;setZoom(1);fit();proPanel();say(`Ready · ${v.videoWidth}×${v.videoHeight}`);
}
// Zoom is one number. The lens handles what it can and the rest is cropped.
const lens=()=>nativeZoom?Math.min(zoom,nativeMax):1;
const digital=()=>zoom/lens();
const limit=()=>state().mode==='video'?Math.max(1,nativeMax):10;
const label=z=>state().unit==='mm'?`${Math.round(state().main*z)}mm`:`${Math.round(z*10)/10}×`;
function setZoom(z){
 zoom=Math.min(limit(),Math.max(nativeMin,z));if(nativeZoom)constrain({zoom:lens()});
 mirror();zoomBar();
}
function zoomBar(){
 const s=state(),mm=s.unit==='mm';
 const stops=(mm?[35,50,85,135].map(f=>f/s.main):[2,3.5,5,10]).filter(z=>z>1.05&&z<=limit()+.001);
 const all=[...(nativeMin<.95?[nativeMin]:[]),1,...stops];
 let on=0;all.forEach((z,i)=>{if(zoom>=z-.02)on=i});
 ui.pills.textContent='';
 all.forEach((z,i)=>{
  if(i){const dots=el('i','','···');ui.pills.append(dots)}
  const chosen=i===on,text=chosen?label(zoom):mm?String(Math.round(s.main*z)):String(Math.round(z*10)/10);
  const b=button(text,'',()=>{if(chosen&&Math.abs(zoom-z)<.02)ui.slider.hidden=!ui.slider.hidden;else setZoom(z)},'Zoom '+label(chosen?zoom:z));b.setAttribute('aria-pressed',String(chosen));ui.pills.append(b);
 });
 ui.unit.textContent=mm?'mm':'×';
 ui.zoom.min=nativeMin;ui.zoom.max=limit();ui.zoom.value=zoom;
}
// The part of a picture that is inside the frame on screen.
function cropRect(w,h,z){
 const s=state();let a=w/h;
 if(s.ratio!=='full'&&s.mode!=='video'){const[x,y]=s.ratio.split(':').map(Number);a=w>=h?x/y:y/x}
 let cw=Math.min(w,h*a),ch=cw/a;cw=Math.round(cw/z/2)*2;ch=Math.round(ch/z/2)*2;
 return[Math.max(0,(w-cw)>>1),Math.max(0,(h-ch)>>1),Math.min(w,cw),Math.min(h,ch)];
}
function fit(){
 if(!ui.stage||!ui.stage.clientWidth)return;
 const v=ui.video,[,,w,h]=v.videoWidth?cropRect(v.videoWidth,v.videoHeight,1):[0,0,3,4],W=ui.stage.clientWidth,H=ui.stage.clientHeight,width=Math.min(W,H*w/h);
 ui.frame.style.width=width+'px';ui.frame.style.height=width*h/w+'px';
 // Controls sit just inside the bottom edge of the picture.
 const edge=Math.max(0,(H-width*h/w)/2);ui.zoomRow.style.bottom=edge+10+'px';ui.side.style.bottom=edge+64+'px';ui.say.style.bottom=edge+70+'px';
}
function mirror(){const z=digital();ui.video.style.transform=(facing==='user'?'scaleX(-1) ':'')+(z>1.001?`scale(${z})`:'')}
function grab(){const v=ui.video;return createImageBitmap(v,...cropRect(v.videoWidth,v.videoHeight,digital()))}
function nextFrame(){
 const v=ui.video;if(!v.requestVideoFrameCallback)return sleep(70);
 return new Promise(ok=>{const t=setTimeout(ok,250);v.requestVideoFrameCallback(()=>{clearTimeout(t);ok()})});
}
async function still(){
 if(window.ImageCapture)try{
  const ic=new ImageCapture(track),c=await ic.getPhotoCapabilities().catch(()=>null),o={};
  if(c&&c.imageWidth&&c.imageWidth.max)o.imageWidth=Math.min(c.imageWidth.max,4160);
  const full=await createImageBitmap(await ic.takePhoto(o)),part=await createImageBitmap(full,...cropRect(full.width,full.height,digital()));full.close();
  return await shrunk(part,12e6);
 }catch(e){}
 return grab();
}
async function shrunk(bmp,max){
 if(bmp.width*bmp.height<=max)return bmp;
 const k=Math.sqrt(max/(bmp.width*bmp.height)),small=await createImageBitmap(bmp,{resizeWidth:Math.round(bmp.width*k),resizeHeight:Math.round(bmp.height*k),resizeQuality:'high'});
 bmp.close();return small;
}
// How crisp a frame is, measured on its centre.
function crisp(bmp){
 const cv=document.createElement('canvas'),w=cv.width=Math.min(480,bmp.width),h=cv.height=Math.min(360,bmp.height),x=cv.getContext('2d',{willReadFrequently:true});
 x.drawImage(bmp,(bmp.width-w)>>1,(bmp.height-h)>>1,w,h,0,0,w,h);const d=x.getImageData(0,0,w,h).data;let s=0;
 for(let i=0;i<d.length-8;i+=8)s+=Math.abs(d[i+1]-d[i+5]);
 return s;
}
function lock(on){busy=on;for(const b of[ui.shutter,ui.flip,ui.open])b.disabled=on}

async function record(){
 if(rec){rec.stop();return}
 if(!window.MediaRecorder){say('Video is unavailable on this phone');return}
 const parts=[],poster=await createImageBitmap(ui.video);
 const cv=document.createElement('canvas');cv.width=poster.width;cv.height=poster.height;cv.getContext('2d').drawImage(poster,0,0);poster.close();
 const pic=await toBlob(cv,.8);
 let r;try{r=new MediaRecorder(stream,{videoBitsPerSecond:12e6})}catch(e){say('Video could not start');return}
 rec=r;const from=Date.now(),tick=setInterval(()=>{const t=Math.floor((Date.now()-from)/1000);say(`● ${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`)},500);
 r.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
 r.onstop=async()=>{
  clearInterval(tick);rec=null;ui.shutter.classList.remove('rec');ui.flip.disabled=false;
  if(!parts.length)return say('Nothing was recorded');
  const type=(r.mimeType||parts[0].type||'video/webm').split(';')[0],blob=new Blob(parts,{type}),name=`VID_${from}.${type.includes('mp4')?'mp4':'webm'}`;
  await remember('v'+from,blob,name,pic);say('Video saved to the gallery');
 };
 r.start(1000);ui.shutter.classList.add('rec');ui.flip.disabled=true;
}
// Soft background: everything outside an oval around the subject is blurred.
async function bokeh(cv){
 const W=cv.width,H=cv.height;let box=[W*.22,H*.18,W*.56,H*.7];
 if(detector)try{const api=await getDetector(),full=await createImageBitmap(cv),img=await small(full),k=W/img.width;full.close();
  const p=(await api.run(img)).filter(d=>d.name==='person').sort((a,b)=>b.box[2]*b.box[3]-a.box[2]*a.box[3])[0];if(p)box=p.box.map(v=>v*k)}catch(e){}
 const make=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
 const a=make(W/4,H/4),b=make(W/10,H/10),sharp=make(W,H),x=sharp.getContext('2d'),out=cv.getContext('2d');
 a.getContext('2d').drawImage(cv,0,0,a.width,a.height);b.getContext('2d').drawImage(a,0,0,b.width,b.height);a.getContext('2d').drawImage(b,0,0,a.width,a.height);
 x.drawImage(cv,0,0);x.globalCompositeOperation='destination-in';
 x.translate(box[0]+box[2]/2,box[1]+box[3]/2);x.scale(box[2]*.75,box[3]*.75);
 const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#000');g.addColorStop(.68,'#000');g.addColorStop(1,'#0000');
 x.fillStyle=g;x.fillRect(-9,-9,18,18);
 out.imageSmoothingQuality='high';out.drawImage(a,0,0,W,H);out.drawImage(sharp,0,0);sharp.width=sharp.height=0;
}
// Manual sliders, only for the controls this phone actually hands over.
function proPanel(){
 ui.pro.textContent='';if(!stream||state().mode!=='pro')return;
 const c=caps(),now=track.getSettings?track.getSettings():{};
 const list=[['exposureCompensation','EV'],['iso','ISO','exposureMode'],['exposureTime','Shutter','exposureMode'],['colorTemperature','WB','whiteBalanceMode'],['focusDistance','Focus','focusMode']].filter(([k])=>c[k]&&c[k].max>c[k].min);
 for(const[k,name,mode]of list){
  const l=el('label'),i=el('input');i.type='range';i.min=c[k].min;i.max=c[k].max;i.step=c[k].step||(c[k].max-c[k].min)/100;i.value=now[k]??c[k].min;
  i.oninput=()=>constrain(mode?{[mode]:'manual',[k]:Number(i.value)}:{[k]:Number(i.value)});l.append(el('span','',name),i);ui.pro.append(l);
 }
 ui.pro.append(list.length?button('Back to auto','',open):el('p','','Manual controls are locked on this phone. Auto only.'));
}
function setMode(id){
 if(rec||busy)return;const was=state().mode;state().mode=id;save();
 for(const k in ui.modes)ui.modes[k].setAttribute('aria-pressed',String(k===id));
 ui.shutter.classList.toggle('video',id==='video');ui.shutter.setAttribute('aria-label',id==='video'?'Record video':'Take photo');
 ui.modes[id].scrollIntoView({inline:'center',block:'nearest'});
 if(was==='pro'&&id!=='pro'&&stream)return void open();
 fit();setZoom(zoom);proPanel();
}
// A quick look at the scene, so the shot can be taken to suit it.
function meter(){
 const v=ui.video,cv=document.createElement('canvas');cv.width=64;cv.height=48;const x=cv.getContext('2d',{willReadFrequently:true});
 x.drawImage(v,...cropRect(v.videoWidth,v.videoHeight,digital()),0,0,64,48);const d=x.getImageData(0,0,64,48).data,l=[];let hot=0;
 for(let i=0;i<d.length;i+=4){const y=(d[i]*77+d[i+1]*150+d[i+2]*29)>>8;l.push(y);if(y>248)hot++}
 l.sort((a,b)=>a-b);return{mid:l[l.length>>1],hot:hot/l.length};
}
// White strip under the picture: phone name, shot details and this app's own mark.
function stamp(cv,meta){
 const W=cv.width,H=cv.height,bar=Math.round(Math.min(W,H)*.14),out=document.createElement('canvas');out.width=W;out.height=H+bar;const x=out.getContext('2d');
 x.fillStyle='#fff';x.fillRect(0,0,W,H+bar);x.drawImage(cv,0,0);x.fillStyle='#111';
 x.font=`700 ${Math.round(bar*.3)}px Roboto,system-ui,sans-serif`;x.fillText(state().phone,W*.046,H+bar*.47,W*.72);
 x.font=`${Math.round(bar*.21)}px Roboto,system-ui,sans-serif`;x.fillStyle='#333';x.fillText(meta.details||new Date().toLocaleDateString('en-GB'),W*.046,H+bar*.77,W*.72);
 // Our own mark: a blue tile with a shutter ring.
 const side=bar*.52,left=W*.954-side,top=H+(bar-side)/2,cx=left+side/2,cy=top+side/2;
 x.fillStyle='#0b3fb5';x.fillRect(left,top,side,side);
 x.strokeStyle='#fff';x.lineWidth=side*.07;x.beginPath();x.arc(cx,cy,side*.3,0,7);x.stroke();
 x.fillStyle='#fff';x.beginPath();x.arc(cx,cy,side*.14,0,7);x.fill();
 return out;
}
// The figures for that strip. Only what the phone really reports goes on it.
function details(){
 const t=track&&track.getSettings?track.getSettings():{},parts=[Math.round(state().main*zoom)+'mm'];
 // Browsers give exposure time in units of 100 microseconds.
 if(t.exposureTime>0){const sec=t.exposureTime/10000;parts.push(sec<1?`1/${Math.round(1/sec)}s`:`${Math.round(sec*10)/10}s`)}
 if(t.iso)parts.push('ISO'+Math.round(t.iso));
 return parts.join('  ');
}
async function shoot(){
 if(busy)return;if(!stream){await open();return}
 if(state().mode==='video')return record();
 const s=state(),frames=[],before=result;let mode=MODES[s.mode],applied=0;lock(true);
 try{
  for(let t=s.timer;t>0;t--){say(String(t),true);await sleep(1000);if(!stream)throw new Error('Camera closed')}
  if(s.mode==='photo'&&s.values.scene){
   const m=meter();
   if(m.hot>.02)mode={...mode,ev:-1,lift:8,label:'Photo, bright scene'};
   else if(m.mid<45)mode={...mode,frames:14,lift:20,clean:15,label:'Photo, low light'};
  }
  if(s.mode==='max'||s.mode==='pro'){say('Hold still',true);frames.push(await still())}
  else{
   const ev=caps().exposureCompensation;
   // HDR+ shoots darker to keep bright skies, then lifts the shadows afterwards.
   if(mode.ev&&ev){const want=Math.max(ev.min,Math.min(ev.max,mode.ev));if(await constrain({exposureCompensation:want})){applied=want;await sleep(600)}}
   const pixels=ui.video.videoWidth*ui.video.videoHeight,budget=(navigator.deviceMemory||4)<=4?56e6:96e6;
   const count=Math.max(3,Math.min(mode.frames,Math.floor(budget/pixels)));
   say('Hold still',true);
   for(let i=0;i<count;i++){await nextFrame();frames.push(await grab())}
   if(applied)await constrain({exposureCompensation:0});
  }
  if(navigator.vibrate)navigator.vibrate(30);
  await process(frames,{label:mode.label,lift:mode.lift,clean:mode.clean,boost:-applied*.8,blur:s.mode==='portrait',details:details()});
  if(s.auto)download();
 }catch(e){if(applied&&track)constrain({exposureCompensation:0});frames.forEach(f=>f.close());say('That shot failed: '+e.message+'. Try a lower resolution.')}
 lock(false);
 if(s.up&&result!==before)await enhance();
}
async function process(frames,meta){
 if(frames.length>1){let best=0,score=-1;for(let i=0;i<Math.min(3,frames.length);i++){const c=crisp(frames[i]);if(c>score){score=c;best=i}}const[b]=frames.splice(best,1);frames.unshift(b)}
 const w=frames[0].width,h=frames[0].height,n=frames.length;
 shot=null;await call({t:'start',w,h});
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d',{willReadFrequently:true});
 for(let i=0;i<n;i++){
  say(n>1?`Merging frame ${i+1} of ${n}…`:'Reading the photo…');
  const f=frames[i];if(f.width!==w||f.height!==h){f.close();continue}
  x.drawImage(f,0,0);f.close();
  if(!i){const b=await toBlob(cv,.92);if(original)URL.revokeObjectURL(original);original=URL.createObjectURL(b)}
  const d=x.getImageData(0,0,w,h).data;await call({t:'add',buf:d.buffer},[d.buffer]);
 }
 cv.width=cv.height=0;frames.length=0;meta.id='s'+Date.now();shot=meta;await develop();
}
async function develop(){
 if(!shot)return;if(developing){again=true;return}
 developing=true;
 try{do{
  again=false;say('Developing…');
  const meta=shot,cfg=clean(state().values);
  cfg.shadows=Math.min(100,cfg.shadows+meta.lift);cfg.denoise=Math.min(100,cfg.denoise+meta.clean);
  if(state().name==='Untouched'){cfg.shadows=meta.lift;cfg.denoise=meta.clean}
  const r=await call({t:'finish',cfg,ev:meta.boost});
  let cv=document.createElement('canvas');cv.width=r.w;cv.height=r.h;cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(r.buf),r.w,r.h),0,0);
  if(meta.blur)await bokeh(cv);
  if(state().stamp)cv=stamp(cv,meta);
  const blob=await toBlob(cv,.95);cv.width=cv.height=0;
  const d=new Date(),two=v=>String(v).padStart(2,'0');
  if(result)URL.revokeObjectURL(result.url);
  result={blob,url:URL.createObjectURL(blob),name:`IMG_${d.getFullYear()}${two(d.getMonth()+1)}${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}.jpg`};
  ui.info.textContent=`${meta.label} · ${r.w}×${r.h} · ${r.frames>1?r.frames+' frames merged':'1 frame'}${r.frames>1?` · ${Math.round(r.moving*100)}% rejected as movement or blur`:''}`;
  remember(meta.id,blob,result.name);
  showOriginal=false;ui.crops.textContent=ui.upsay.textContent='';picture();ui.result.hidden=false;say('Photo ready');describe(result.blob);
 }while(again&&shot)}
 finally{developing=false}
}
function picture(){ui.img.src=showOriginal?original:result.url;ui.compare.textContent=showOriginal?'Show processed':'Show original';ui.compare.setAttribute('aria-pressed',String(showOriginal))}
function download(){if(!result)return;const a=document.createElement('a');a.href=result.url;a.download=result.name;document.body.append(a);a.click();a.remove()}
async function share(){
 if(!result)return;const file=new File([result.blob],result.name,{type:'image/jpeg'});
 if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]})}catch(e){}}else say('Sharing unavailable');
}
async function fromFile(input){
 const file=input.files[0];input.value='';if(!file||busy)return;const before=result;sheet();lock(true);close();say('Reading the photo…');
 try{await process([await shrunk(await createImageBitmap(file),12e6)],{label:'Photo file',lift:0,clean:0,boost:0})}
 catch(e){say('That photo could not be processed: '+e.message)}
 lock(false);
 if(route().v==='camera')open();
 if(state().up&&result!==before)await enhance();
}
const redevelop=()=>{if(shot&&!busy)develop().catch(e=>say('Could not develop: '+e.message))};

// Detect, then upscale: finds the subjects in the finished photo and doubles their size with ESRGAN Slim
// (a small open-source super-resolution model run by UpscalerJS). Downloaded on first use.
const CDN='https://cdn.jsdelivr.net/npm/';
// Real-ESRGAN (BSD-3-Clause), small general x4v3 or full x4plus, run by ONNX Runtime in its own worker so the screen stays smooth.
function srCore(){
 const ORT='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/';
 const WEIGHTS=['https://huggingface.co/jonathanst29/tinier-upscale-models/resolve/main/realesr-general-x4v3.onnx','https://huggingface.co/OwlMaster/AllFilesRope/resolve/main/realesr-general-x4v3.onnx'];
 const FULL=['https://huggingface.co/jonathanst29/tinier-upscale-models/resolve/main/realesrgan-x4plus.onnx'];
 let session=null;
 async function load(big){
  if(session)return;
  importScripts(ORT+'ort.min.js');ort.env.wasm.wasmPaths=ORT;ort.env.wasm.numThreads=1;
  let last;
  for(const url of big?FULL:WEIGHTS)try{
   const r=await fetch(url);if(!r.ok)throw new Error('model download failed');
   session=await ort.InferenceSession.create(new Uint8Array(await r.arrayBuffer()),{executionProviders:['wasm']});return;
  }catch(e){last=e}
  throw last;
 }
 // Overlapping tiles that fade into each other, so big pictures fit in memory without seams.
 async function tiled(run,rgba,W,H,tile,lap,S,progress){
  const OW=W*S,sum=new Float32Array(OW*H*S*3),weight=new Float32Array(OW*H*S);
  const starts=n=>{const a=[0];while(a[a.length-1]+tile<n)a.push(Math.min(n-tile,a[a.length-1]+tile-lap));return a};
  const xs=starts(W),ys=starts(H),tw=Math.min(tile,W),th=Math.min(tile,H);let done=0;
  for(const y0 of ys)for(const x0 of xs){
   const input=new Float32Array(3*tw*th);
   for(let y=0;y<th;y++)for(let x=0;x<tw;x++){const p=((y0+y)*W+x0+x)*4;for(let c=0;c<3;c++)input[c*tw*th+y*tw+x]=rgba[p+c]/255}
   const out=await run(input,tw,th),ow=tw*S,oh=th*S,f=lap*S;
   // Only edges that touch a neighbouring tile fade.
   const ramp=(i,n,start,end)=>Math.min(1,start?(i+.5)/f:1,end?(n-i-.5)/f:1);
   for(let y=0;y<oh;y++){
    const wy=ramp(y,oh,y0>0,y0+th<H);
    for(let x=0;x<ow;x++){
     const w=wy*ramp(x,ow,x0>0,x0+tw<W),o=(y0*S+y)*OW+x0*S+x;
     weight[o]+=w;for(let c=0;c<3;c++)sum[o*3+c]+=out[c*ow*oh+y*ow+x]*w;
    }
   }
   progress(++done/(xs.length*ys.length));
  }
  const px=new Uint8ClampedArray(OW*H*S*4);
  for(let i=0;i<weight.length;i++){for(let c=0;c<3;c++)px[i*4+c]=sum[i*3+c]/weight[i]*255;px[i*4+3]=255}
  return px;
 }
 return{load,tiled,run:async(input,w,h)=>{const r=await session.run({[session.inputNames[0]]:new ort.Tensor('float32',input,[1,3,h,w])});return r[session.outputNames[0]].data}};
}
window.SRCORE=srCore;
function realUpscaler(big){
 const src='const core=('+srCore+')();onmessage=async e=>{const m=e.data;try{await core.load(m.big);if(!m.buf){postMessage({ready:1});return}const px=await core.tiled(core.run,new Uint8ClampedArray(m.buf),m.w,m.h,m.big?96:128,16,4,p=>postMessage({p}));postMessage({px:px.buffer},[px.buffer])}catch(err){postMessage({error:String(err&&err.message||err)})}}';
 const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));const w=new Worker(url);URL.revokeObjectURL(url);
 let fail=null;
 const ask=(msg,transfer,progress)=>new Promise((ok,no)=>{fail=no;msg.big=big;w.onmessage=e=>{const d=e.data;if(d.error)no(new Error(d.error));else if(d.p!==undefined)progress&&progress(d.p);else ok(d)};w.onerror=()=>no(new Error('upscaler stopped'));w.postMessage(msg,transfer||[])});
 const dispose=()=>{w.terminate();if(fail)fail(new Error('stopped'))};
 return{limit:big?256:320,name:big?'Real-ESRGAN x4plus':'Real-ESRGAN small',dispose,ready:()=>ask({}),
  async upscale(cv,{progress,signal}){
   const W=cv.width,H=cv.height,buf=cv.getContext('2d').getImageData(0,0,W,H).data.buffer;
   const stop=()=>dispose();signal.addEventListener('abort',stop,{once:true});
   const d=await ask({buf,w:W,h:H},[buf],progress);signal.removeEventListener('abort',stop);
   const ai=document.createElement('canvas');ai.width=W*4;ai.height=H*4;ai.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.px),W*4,H*4),0,0);
   // Mostly the model, with a little of the real pixels kept so it cannot invent too much.
   const out=document.createElement('canvas');out.width=W*4;out.height=H*4;const x=out.getContext('2d');x.imageSmoothingQuality='high';
   x.drawImage(cv,0,0,W*4,H*4);x.globalAlpha=.82;x.drawImage(ai,0,0);return out.toDataURL('image/png');
  }};
}
const UPSCALE=[['tf','@tensorflow/tfjs@4.22.0/dist/tf.min.js'],['Upscaler','upscaler@1.0.0/dist/browser/umd/upscaler.min.js'],['ESRGANSlim2x','@upscalerjs/esrgan-slim@1.0.0/dist/umd/2x.min.js']];
let upscaler=null,stopper=null;
const skip=()=>{if(stopper)stopper.abort()};
const script=url=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=url;s.crossOrigin='anonymous';s.onload=ok;s.onerror=()=>{s.remove();no(new Error('download failed'))};document.head.append(s)});
async function getUpscaler(){
 if(upscaler)return upscaler;
 if(state().sr!=='slim'){
  const real=realUpscaler(state().sr==='big');
  try{await real.ready();return upscaler=real}catch(e){real.dispose()}
 }
 for(const[name,path]of UPSCALE)if(!window[name])await script(CDN+path);
 return upscaler=new window.Upscaler({model:window.ESRGANSlim2x});
}
function dropUpscaler(){if(upscaler&&upscaler.dispose)Promise.resolve(upscaler.dispose()).catch(()=>{});upscaler=null}
// The area around a subject, limited to 768px a side so an older phone can finish it.
function around(box,W,H,max=768){
 const[x,y,w,h]=box,cw=Math.round(Math.min(W,max,w*1.16)),ch=Math.round(Math.min(H,max,h*1.16));
 return{x:Math.round(Math.max(0,Math.min(W-cw,x+w/2-cw/2))),y:Math.round(Math.max(0,Math.min(H-ch,y+h/2-ch/2))),w:cw,h:ch};
}
async function enhance(){
 if(busy||!result)return;const photo=result;lock(true);ui.sharp.disabled=true;ui.crops.textContent='';
 const mine=stopper=new AbortController();ui.skip.hidden=false;
 const check=()=>{if(mine.signal.aborted||result!==photo)throw new Error('skipped')};
 const tell=t=>ui.upsay.textContent=t;
 try{
  const full=await createImageBitmap(photo.blob),W=full.width,H=full.height;
  let found=[];
  tell('Finding subjects…');
  try{
   const api=await getDetector(),img=await small(full),k=W/img.width;
   found=(await api.run(img)).map(d=>({...d,box:d.box.map(v=>v*k)}));
  }catch(e){}
  // Biggest and surest first, three at most. With nothing recognised, take the middle.
  found.sort((a,b)=>b.score*b.box[2]*b.box[3]-a.score*a.box[2]*a.box[3]);
  const targets=found.length?found.slice(0,2):[{name:'centre',box:[W*.3,H*.3,W*.4,H*.4]}];
  tell('Loading upscaler… (internet needed once)');
  check();const up=await getUpscaler();
  for(let i=0;i<targets.length;i++){
   check();
   const t=targets[i],a=around(t.box,W,H,up.limit),cv=document.createElement('canvas');cv.width=a.w;cv.height=a.h;
   cv.getContext('2d').drawImage(full,a.x,a.y,a.w,a.h,0,0,a.w,a.h);
   const label=`Upscaling ${t.name} (${i+1} of ${targets.length})`;tell(label+'…');
   // Small patches, with a breather between them, keep the screen responding.
   const url=await up.upscale(cv,{patchSize:64,padding:4,awaitNextFrame:true,signal:mine.signal,progress:p=>tell(`${label}: ${Math.round(p*100)}%`)});
   check();
   const img=el('img');img.src=url;img.alt='Upscaled '+t.name;
   const keepIt=()=>{const l=document.createElement('a');l.href=url;l.download=photo.name.replace('.jpg',`-${t.name.replace(/\W+/g,'-')}-upscaled.png`);document.body.append(l);l.click();l.remove()};
   const save=button('Save '+t.name,'',keepIt);if(state().auto)keepIt();
   await remember('u'+Date.now()+'-'+i,await(await fetch(url)).blob(),photo.name.replace('.jpg',`-${t.name.replace(/\W+/g,'-')}-upscaled.png`));
   ui.crops.append(img,el('p','pace',`${t.name} · ${a.w}×${a.h} → ${a.w*(up.limit?4:2)}×${a.h*(up.limit?4:2)} · ${up.name||'ESRGAN Slim'}`),save);
   cv.width=cv.height=0;
  }
  full.close();
  tell(found.length?'Upscaled':'Upscaled the centre');
 }catch(e){
  if(mine.signal.aborted)tell('Upscaling skipped.');
  else{dropUpscaler();tell('Upscale failed. Check the connection or use Fast resolution.')}
 }
 ui.skip.hidden=true;stopper=null;ui.sharp.disabled=false;lock(false);
 setTimeout(()=>{if(!stopper)ui.upsay.textContent=''},4000);
}

// Gallery: every shot is kept on the phone (IndexedDB), separately for each profile.
let gdb=null,shown=24,viewing=null,thumbs=[];
function store(mode,run){
 gdb=gdb||new Promise((ok,no)=>{const q=indexedDB.open('flagship-gallery',1);q.onupgradeneeded=()=>q.result.createObjectStore('shots',{keyPath:'id'});q.onsuccess=()=>ok(q.result);q.onerror=()=>{gdb=null;no(q.error)}});
 return gdb.then(db=>new Promise((ok,no)=>{const t=db.transaction('shots',mode),r=run(t.objectStore('shots'));t.oncomplete=()=>ok(r&&r.result);t.onabort=t.onerror=()=>no(t.error)}));
}
async function remember(id,blob,name,pic){
 try{
  const bmp=await createImageBitmap(pic||blob),k=Math.min(1,320/Math.max(bmp.width,bmp.height)),cv=document.createElement('canvas');
  cv.width=Math.max(1,Math.round(bmp.width*k));cv.height=Math.max(1,Math.round(bmp.height*k));cv.getContext('2d').drawImage(bmp,0,0,cv.width,cv.height);bmp.close();
  const thumb=await toBlob(cv,.8),who=KEY;
  await store('readwrite',s=>s.put({id,who,at:Date.now(),name,blob,thumb}));
  await gallery();
 }catch(e){if(ui.gnote)ui.gnote.textContent='Not added to the gallery (storage full or unavailable)'}
}
async function gallery(){
 if(!ui.grid)return;
 let all;try{all=(await store('readonly',s=>s.getAll())).filter(x=>x.who===KEY).sort((a,b)=>b.at-a.at)}catch(e){ui.gnote.textContent='Gallery unavailable';return}
 thumbs.forEach(u=>URL.revokeObjectURL(u));thumbs=[];ui.grid.textContent='';
 for(const item of all.slice(0,shown)){
  const b=button('','',()=>view(item),'Open '+item.name),img=el('img');img.alt='';img.loading='lazy';img.src=URL.createObjectURL(item.thumb);thumbs.push(img.src);b.append(img);ui.grid.append(b);
 }
 ui.last.textContent='';if(thumbs[0]){const i=el('img');i.alt='';i.src=thumbs[0];ui.last.append(i)}
 ui.gtitle.textContent=all.length?`Gallery (${all.length})`:'Gallery';ui.gnote.textContent=all.length?'':'No photos yet';ui.more.hidden=all.length<=shown;
}
function view(item){
 closeView();viewing={item,url:URL.createObjectURL(item.blob)};
 const clip=item.blob.type.startsWith('video'),img=el(clip?'video':'img');img.src=viewing.url;if(clip){img.controls=true;img.playsInline=true}else img.alt=item.name;
 const save=()=>{const a=document.createElement('a');a.href=viewing.url;a.download=item.name;document.body.append(a);a.click();a.remove()};
 const row=el('div','fcam-row');row.append(button('Save to phone','primary',save));
 const file=new File([item.blob],item.name,{type:item.blob.type});
 if(navigator.canShare&&navigator.canShare({files:[file]}))row.append(button('Share','',()=>navigator.share({files:[file]}).catch(()=>{})));
 let sure=false;const del=button('Delete','',async()=>{if(!sure){sure=true;del.textContent='Delete for good?';return}await store('readwrite',s=>s.delete(item.id));closeView();gallery()});
 row.append(del,button('Close','',closeView));ui.viewer.append(img,row);ui.viewer.scrollIntoView({block:'nearest'});
}
function closeView(){if(viewing)URL.revokeObjectURL(viewing.url);viewing=null;if(ui.viewer)ui.viewer.textContent=''}

function looks(){
 const s=state(),sel=ui.look;sel.textContent='';ui.badge.textContent=s.name.replace('Flagship ','');
 for(const name of[...Object.keys(PRESETS),...saved().map(c=>c.name)]){const o=el('option','',name);o.value=name;sel.append(o)}
 sel.value=s.name;
 for(const[k]of KNOBS){ui.knob[k].value=s.values[k];ui.read[k].textContent=s.values[k]}
 for(const[k]of FLAGS)ui.flag[k].checked=!!s.values[k];
 ui.remove.hidden=!saved().some(c=>c.name===s.name);
}
function pick(name){
 const s=state(),mine=saved().find(c=>c.name===name);
 s.name=name;s.values=clean(mine?mine.values:PRESETS[name]);save();looks();redevelop();
}
function keep(name,values){
 name=String(name||'').trim().slice(0,30);if(!name)return null;if(name in PRESETS)name+=' (mine)';
 extra.camConfigs=[...saved().filter(c=>c.name!==name),{name,values:clean(values)}];return name;
}
async function importLooks(input){
 const file=input.files[0];input.value='';if(!file)return;
 const text=await file.text();
 if(text.trim().startsWith('<')){say('GCam XML files only work in GCam');return}
 try{
  const d=JSON.parse(text),list=Array.isArray(d.configs)?d.configs:[d];let last=null,n=0;
  for(const c of list.slice(0,50))if(c&&c.values&&typeof c.values==='object'){const name=keep(c.name||'Imported',c.values);if(name){last=name;n++}}
  if(!n)throw 0;pick(last);say(`Imported ${n} config${n>1?'s':''}.`);
 }catch(e){say('Not a camera config file')}
}
function exportLooks(){
 const s=state(),list=[{name:s.name,values:s.values},...saved().filter(c=>c.name!==s.name)];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({type:'flagship-camera',configs:list},null,1)],{type:'application/json'}));a.download='camera-configs.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}

function sheet(which){
 for(const p of[ui.setup,ui.album,ui.styles])p.hidden=p!==which||!p.hidden;
 if(which===ui.album)closeView();
}
function chips(){
 ui.styles.textContent='';const s=state();
 for(const name of[...Object.keys(PRESETS),...saved().map(c=>c.name)]){const b=button(name.replace('Flagship ',''),'',()=>{pick(name);chips()});b.setAttribute('aria-pressed',String(s.name===name));ui.styles.append(b)}
}
function build(){
 const div=(cls,...kids)=>{const d=el('div',cls);d.append(...kids);return d};
 const file=(text,accept,fn,capture)=>{const l=el('label','file'),i=el('input');i.type='file';i.accept=accept;if(capture)i.setAttribute('capture',capture);i.setAttribute('aria-label',text);i.onchange=()=>fn(i);l.append(el('span','',text),i);return l};
 const select=(text,options,value,fn)=>{const l=el('label'),s=el('select');for(const[v,n]of options){const o=el('option','',n);o.value=v;s.append(o)}s.value=value;s.onchange=()=>fn(s.value);l.append(el('span','',text),s);return l};
 const toggle=(text,on,fn)=>{const l=el('label','line'),c=el('input');c.type='checkbox';c.checked=on;c.onchange=()=>fn(c.checked);l.append(el('span','',text),c);return l};
 const s=state();root=el('div','vcam');root.id='vcam';

 // Viewfinder
 const v=ui.video=el('video');v.muted=true;v.playsInline=true;v.autoplay=true;v.hidden=true;
 const marks=ui.marks=document.createElementNS('http://www.w3.org/2000/svg','svg');marks.setAttribute('class','fcam-marks');marks.setAttribute('aria-hidden','true');marks.setAttribute('preserveAspectRatio','xMidYMid slice');
 const lines=div('vcam-grid');lines.hidden=!s.grid;
 const frame=ui.frame=div('vcam-frame',v,marks,lines);
 ui.say=el('div','fcam-say','Camera is off');ui.say.setAttribute('role','status');
 ui.found=el('p');ui.found.setAttribute('role','status');ui.upsay=el('p');ui.upsay.setAttribute('role','status');
 ui.skip=button('Skip upscaling','',skip);ui.skip.hidden=true;
 ui.pills=div('vcam-zoom');
 const z=ui.zoom=ui.slider=el('input');z.type='range';z.step=.05;z.hidden=true;z.setAttribute('aria-label','Zoom');z.oninput=()=>setZoom(Number(z.value));
 ui.zoomRow=div('vcam-low',z,ui.pills);ui.zoomRow.hidden=true;
 ui.badge=button('','vcam-badge',()=>{chips();sheet(ui.styles)},'Photo style');
 ui.unit=button('mm','',()=>{state().unit=state().unit==='mm'?'x':'mm';save();zoomBar()},'Switch zoom units');
 const side=ui.side=div('vcam-side',ui.badge,ui.unit);
 const stage=ui.stage=div('vcam-stage',frame,div('vcam-note',ui.found,ui.upsay,ui.skip),ui.say,ui.zoomRow,side);
 // Pinch to zoom
 const touch=new Map();let gap=0,from=1;
 const apart=()=>{const[a,b]=[...touch.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 frame.onpointerdown=e=>{if(!stream){open();return}touch.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touch.size===2){gap=apart();from=zoom}};
 frame.onpointermove=e=>{if(!touch.has(e.pointerId))return;touch.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touch.size===2&&gap>20)setZoom(from*apart()/gap)};
 frame.onpointerup=frame.onpointercancel=e=>touch.delete(e.pointerId);

 // Top bar
 ui.torch=button('Flash','',async()=>{if(await constrain({torch:!torch})){torch=!torch;ui.torch.setAttribute('aria-pressed',String(torch))}});ui.torch.hidden=true;
 const iconButton=(name,text,fn)=>{const b=button('','',fn,text);b.innerHTML=icon(name);return b};
 const tag=(b,text)=>{let t=b.querySelector('small');if(!t){t=el('small');b.append(t)}t.textContent=text};
 ui.torch.innerHTML=icon('flash');ui.torch.setAttribute('aria-label','Flash');
 const showTimer=()=>{tag(timer,state().timer?state().timer+'s':'');timer.setAttribute('aria-pressed',String(!!state().timer))};
 const timer=iconButton('timer','Timer',()=>{state().timer={0:3,3:10,10:0}[state().timer];save();showTimer()});showTimer();
 const showRatio=()=>tag(ratio,state().ratio==='full'?'Full':state().ratio);
 const ratio=iconButton('ratio','Aspect ratio',()=>{state().ratio=RATIOS[(RATIOS.indexOf(state().ratio)+1)%4];save();showRatio();fit()});showRatio();
 const grid=iconButton('grid','Grid',()=>{state().grid=!state().grid;save();lines.hidden=!state().grid;grid.setAttribute('aria-pressed',String(state().grid))});grid.setAttribute('aria-pressed',String(s.grid));
 const top=div('vcam-top',iconButton('close','Close',()=>go('home')),ui.torch,timer,ratio,grid,iconButton('settings','Camera settings',()=>sheet(ui.setup)));

 // Modes and shutter row
 ui.pro=div('vcam-pro');
 ui.modes={};const modes=div('vcam-strip',...Object.entries(MODES).map(([id,m])=>{const b=ui.modes[id]=button(m.label,'',()=>setMode(id));b.setAttribute('aria-pressed',String(s.mode===id));return b}));
 ui.shutter=button('','shutter'+(s.mode==='video'?' video':''),shoot,s.mode==='video'?'Record video':'Take photo');
 ui.last=button('','vcam-last',()=>sheet(ui.album),'Open gallery');
 ui.flip=button('','vcam-flip',()=>{facing=facing==='user'?'environment':'user';open()},'Switch camera');ui.flip.innerHTML=icon('flip');
 const more=button('','vcam-more',()=>{chips();sheet(ui.styles)},'Styles');more.innerHTML=icon('up','0 0 34 14');
 const bar=div('vcam-bar',ui.last,ui.shutter,ui.flip);

 // Latest shot and gallery
 ui.info=el('p');ui.img=el('img');ui.img.alt='Your photo';
 ui.compare=button('Show original','',()=>{showOriginal=!showOriginal;picture()});
 ui.sharp=button('Detect and upscale','',enhance);ui.crops=el('div','fcam');
 ui.result=div('block',ui.img,ui.info,div('fcam-row',button('Save photo','primary',download),button('Share','',share),ui.compare),ui.sharp,ui.crops);ui.result.hidden=true;
 ui.gtitle=el('strong','','Gallery');ui.gnote=el('p');ui.grid=el('div','fcam-grid');ui.viewer=el('div','fcam');
 ui.more=button('Show more','',()=>{shown+=24;gallery()});ui.more.hidden=true;
 ui.album=div('vcam-sheet',button('Close gallery','',()=>sheet()),ui.result,div('block',ui.gtitle,ui.gnote,ui.viewer,ui.grid,ui.more));

 // Settings
 ui.open=button('Open camera','',()=>stream?(close(),say('Camera closed.')):open());
 ui.see=button('Recognise objects','',()=>{sheet();see()});ui.see.setAttribute('aria-pressed','false');
 ui.look=el('select');ui.look.setAttribute('aria-label','Config');ui.look.onchange=()=>pick(ui.look.value);
 ui.knob={};ui.read={};ui.flag={};
 const tune=el('details');tune.append(el('summary','','Tune this style'));
 for(const[k,name,lo,hi,step]of KNOBS){
  const l=el('label'),i=ui.knob[k]=el('input'),out=ui.read[k]=el('span','num');i.type='range';i.min=lo;i.max=hi;i.step=step;
  const head=div('row',el('span','',name),out);
  i.oninput=()=>out.textContent=i.value;i.onchange=()=>{state().values[k]=Number(i.value);save();redevelop()};l.append(head,i);tune.append(l);
 }
 for(const[k,name]of FLAGS){const l=el('label','line'),c=ui.flag[k]=el('input');c.type='checkbox';c.onchange=()=>{state().values[k]=c.checked?1:0;save();redevelop()};l.append(el('span','',name),c);tune.append(l)}
 const name=el('input');name.maxLength=30;name.placeholder='Name for your config';name.setAttribute('aria-label','Name for your config');
 ui.remove=button('Delete this config','link',()=>{const x=state().name;extra.camConfigs=saved().filter(c=>c.name!==x);pick('Flagship Natural')});
 const configs=div('block',el('strong','','Style config'),ui.look,tune,name,button('Save as my config','',()=>{const n=keep(name.value,state().values);if(!n){say('Name needed');return}name.value='';pick(n);say('Saved '+n+'.')}),div('fcam-row',button('Export configs','',exportLooks),file('Import configs','.json,.xml,application/json,text/xml',importLooks)),ui.remove);
 const phoneName=el('label'),phone=el('input');phone.maxLength=30;phone.value=s.phone;phone.onchange=()=>{state().phone=phone.value.trim();phone.value=state().phone;save();redevelop()};phoneName.append(el('span','','Phone name on the strip'),phone);
 ui.setup=div('vcam-sheet',button('Close settings','',()=>sheet()),
  select('Resolution',Object.keys(RES).map(k=>[k,RES_NAMES[k]]),s.res,x=>{state().res=x;save();if(stream)open()}),
  select('Main lens, for the mm numbers',[23,24,26,28,35].map(n=>[n,n+'mm']),s.main,x=>{state().main=Number(x);save();zoomBar()}),
  toggle('Auto-upscale subjects',s.up,x=>{state().up=x;save()}),toggle('Auto-save shots',!!s.auto,x=>{state().auto=x;save()}),
  toggle('Watermark strip',s.stamp,x=>{state().stamp=x;save();redevelop()}),phoneName,
  select('Upscaler',[['real','Real-ESRGAN small (slow)'],['big','Real-ESRGAN x4plus (beefy, very slow)'],['slim','ESRGAN Slim (fastest)']],['slim','big'].includes(s.sr)?s.sr:'real',x=>{state().sr=x;save();dropUpscaler()}),
  ui.see,ui.open,file('Phone camera app (full resolution)','image/*',fromFile,facing),file('Process a gallery photo','image/*',fromFile),configs);
 ui.styles=div('vcam-sheet');
 for(const p of[ui.setup,ui.album,ui.styles])p.hidden=true;

 root.append(top,stage,ui.pro,modes,bar,more,ui.setup,ui.album,ui.styles);
}

addEventListener('resize',()=>{if(root&&root.isConnected)fit()});
addEventListener('hashchange',()=>{if(location.hash!=='#camera'){if(root)root.remove();close();skip();stopDetector();if(!busy){drop();dropUpscaler()}}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)close();else if(root&&root.isConnected&&!busy)open()});
P.pages.camera=()=>{
 if(!root)build();
 // The camera covers the whole screen, above the rest of the app.
 const fresh=!root.isConnected;if(fresh)document.body.append(root);
 looks();gallery();
 if(fresh){closeView();for(const p of[ui.setup,ui.album,ui.styles])p.hidden=true;ui.modes[state().mode].scrollIntoView({inline:'center',block:'nearest'});fit();if(!stream&&!busy)open()}
 else if(stream)ui.video.play().catch(()=>{});
};
P.tools.push(['camera','Camera']);
})();
