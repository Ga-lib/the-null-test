const CACHE="null-test-v26";
const EXTERNAL=["https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js"];
const FILES=["./","./index.html","./styles.css","./src/main.js","./src/systems.js","./assets/chamber.svg","./assets/archive.svg","./assets/interview.svg","./assets/transmission.svg","./assets/origin.svg","./assets/icon.svg","./manifest.webmanifest"];
self.addEventListener("install",event=>{
 event.waitUntil(caches.open(CACHE).then(async cache=>{await cache.addAll(FILES);await Promise.allSettled(EXTERNAL.map(url=>cache.add(url)));}).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
 if(event.request.method!=="GET")return;
 event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request)));
});
