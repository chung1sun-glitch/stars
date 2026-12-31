// network first, fall back to cache so the app opens offline
const C='byeoljari-v75';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.json','icon-192.png','momo.png','momo-yay.png','momo-face.png','mui.png','themes.js','memories.js','bedtime.js','gift.png','nightbg.jpg','ringglow.png','pool.png','partybg.jpg','partytitle.png','yaybtn.png','todaybg.jpg','calbg.jpg','giftbg.jpg','card_y.png','card_p.png','card_g.png','card_b.png','card_o.png','lbl.png','bonus.png','bubble.png','glow.png','chip.png','chipn.png','navbar.png','navon.png','calpanel.png','side.png','muipeek.png','momo_c.png','mui_c.png','momo_st.png','moodbg.jpg','moodbg0.jpg','mbtn1.png','mbtn2.png','mbtn3.png','mbtn4.png','mbtn5.png','cell.png','cellstar.png','banner.png','albumchip.png','meadow.jpg','meadow-tall.jpg','icons/hand.png','icons/bag.png','icons/shirt.png','icons/sock.png','icons/shoe.png'])));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.hostname.includes('open-meteo')||u.pathname.endsWith('.mp4')||u.pathname.endsWith('.mov'))return; // video uses range requests: let Safari stream it directly
  e.respondWith(fetch(e.request).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
