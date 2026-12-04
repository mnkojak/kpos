// Caches the app so it opens without internet. Data calls (Apps Script) are never cached.
const V='kojak-pos-v2';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(['./','check.html']).catch(()=>{})))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.hostname.endsWith('script.google.com')||u.hostname.endsWith('googleusercontent.com'))return;
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:true});
    const net=fetch(r).then(res=>{if(res&&res.ok&&(u.origin===location.origin||u.hostname.includes('fonts.g')))c.put(r,res.clone());return res}).catch(()=>hit);
    return hit||net;
  }));
});
