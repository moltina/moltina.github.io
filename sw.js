// The old root service worker is retired: the ordering app lives at /app/ with its own worker.
// This one clears the old root caches and removes itself.
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('menu-')===0}).map(function(k){return caches.delete(k)}))}).then(function(){return self.registration.unregister()}));
});
