const core=["index.html", "dp76/maplibre-gl.css", "dp76/maplibre-gl.js", "dp76/pmtiles.js", "dp76/index.js"],base=self.registration.scope,prefix='dp-shell:'+base+':',name=prefix+'2.0.18';
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(name);
 await Promise.all(core.map(async path=>{
 const url=new URL(path,base).href;
 let r=await fetch(url,{cache:'force-cache'});
 if(path==='index.html'&&!(await r.clone().text()).includes("const APP_VERSION='2.0.18'"))r=await fetch(url,{cache:'reload'});
 if(!r.ok||r.redirected||path==='index.html'&&!(await r.clone().text()).includes("const APP_VERSION='2.0.18'"))throw Error('Incomplete website update');
 await store.put(url,r);
 }));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key);
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||!u.href.startsWith(base))return;
 const path=u.origin+u.pathname;
 const home=path===base||path===base+'index.html';
 if(!home&&!core.some(f=>base+f===path))return;
 e.respondWith((async()=>{
 const c=await caches.open(name);
 if(home){
 try{const res=await fetch(e.request,{cache:'no-store',signal:AbortSignal.timeout(7000)});if(res.ok)return res}catch{}
 return (await c.match(base+'index.html'))||Response.error();
 }
 return (await c.match(path))||fetch(e.request);
 })());
});
