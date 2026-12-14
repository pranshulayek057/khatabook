/* HisaabKitaab service worker
   - App page (index.html): newest version from the internet first; saved copy if offline or slow (4 s).
   - Other files (icons, Firebase library): saved copy first, refreshed in the background.
   - Update checks (?fresh=… or cache:'no-store') always go straight to the internet. */
const C='hk-v220',A=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting()});
const keep=(key,res)=>{if(res&&res.ok&&!res.redirected){const cp=res.clone();caches.open(C).then(c=>c.put(key,cp))}return res};
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
if(r.method!='GET'||(u.origin!=location.origin&&u.hostname!='www.gstatic.com'))return;
if(r.cache=='no-store'||u.searchParams.has('fresh'))return;
const page=u.origin==location.origin&&(r.mode=='navigate'||/\/$|\.html$/.test(u.pathname));
if(page){const key=u.origin+u.pathname;e.respondWith(new Promise(done=>{let sent=false;
const send=x=>{if(!sent){sent=true;done(x)}};
const saved=()=>caches.match(key).then(x=>x||caches.match(r,{ignoreSearch:true})).then(x=>x||caches.match('index.html')).then(x=>{if(x)send(x);else if(!sent)net.then(send,()=>send(Response.error()))});
const net=fetch(key,{cache:'no-cache'}).then(n=>n.redirected?fetch(r):keep(key,n));
const t=setTimeout(saved,4000);
net.then(n=>{clearTimeout(t);if(n.ok||n.type=='opaqueredirect')send(n);else saved()},()=>{clearTimeout(t);saved()})}));return}
e.respondWith(caches.match(r,{ignoreSearch:true}).then(c=>{const n=fetch(r).then(x=>keep(r,x)).catch(()=>c||Response.error());return c||n}))});
