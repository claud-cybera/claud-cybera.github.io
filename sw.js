const CACHE='resolutions-v13';
const FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png','extra.js','faith.js','world.js','events.js','games.js','rpg.js','camera.js'];
// The recognition model is big, so it keeps its own cache across app updates.
const MODELS='resolutions-models';
const BIG=['https://cdn.jsdelivr.net/npm/@mediapipe/','https://huggingface.co/litert-community/MediaPipe-ObjectDetector-','https://storage.googleapis.com/mediapipe-tasks/','https://cdn.jsdelivr.net/npm/@tensorflow/','https://cdn.jsdelivr.net/npm/upscaler@','https://cdn.jsdelivr.net/npm/@upscalerjs/','https://cdn.jsdelivr.net/npm/onnxruntime-web@','https://huggingface.co/jonathanst29/','https://huggingface.co/OwlMaster/'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE&&n!==MODELS).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(BIG.some(u=>e.request.url.startsWith(u))){e.respondWith(caches.open(MODELS).then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone()).catch(()=>{});return r}))));return}
 if(e.request.url.startsWith('https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/')){e.respondWith(caches.open(CACHE).then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r}))));return}
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 // Show the saved copy at once and fetch a newer one in the background.
 const fresh=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const copy=r.clone();return caches.open(CACHE).then(c=>c.put(e.request,copy)).then(()=>r)}return r});
 e.waitUntil(fresh.catch(()=>{}));
 e.respondWith(caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true})).then(m=>m||fresh.catch(()=>caches.match('index.html'))));
});
