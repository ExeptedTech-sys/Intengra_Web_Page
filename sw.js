self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys()){if(key.startsWith('medical-marc-'))await caches.delete(key);}await self.clients.claim();await self.registration.unregister();})()));
// No interception: preserve native HTTP range requests for video and fresh assets.
