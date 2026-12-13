// مولتينا — لوحة الطلبات: عامل خدمة مستقل بنطاق /orders/ بس (مش بيلمس /app/ ولا الصفحات التانية).
const CACHE = 'moltina-orders-v5';
const SHELL = ['/orders/', '/orders/index.html', '/orders/manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('moltina-orders-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;            // بيانات اللوحة (POST) بتروح للسيرفر على طول
  const u = new URL(r.url);
  if (u.origin !== location.origin || !u.pathname.startsWith('/orders/')) return;
  if (r.mode === 'navigate') {
    // الشبكة الأول عشان التحديثات توصل، والنسخة المخزنة لما النت يقطع
    e.respondWith(fetch(r).catch(() => caches.match('/orders/index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r)));
});

/* ---- Web Push: إشعارات النظام ---- */
self.addEventListener('push',function(e){
  var d={};
  try{d=e.data?e.data.json():{}}catch(_){try{d={title:'طلب جديد',body:e.data.text()}}catch(__){d={}}}
  var title=d.title||'طلب جديد';
  var opts={body:d.body||'',icon:'./icon-192.png',badge:'./icon-192.png',tag:d.tag||'order',renotify:true,requireInteraction:true,silent:false,data:{url:d.url||'./'},vibrate:[220,120,220]};
  e.waitUntil(self.registration.showNotification(title,opts));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  var u=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){
    for(var i=0;i<cs.length;i++){try{if(cs[i].url.indexOf(self.registration.scope)===0){return cs[i].focus()}}catch(_){}}
    return self.clients.openWindow(u);
  }));
});

/* re-subscribe automatically when the browser rotates or drops the subscription */
function __b64u(b){var p='='.repeat((4-b.length%4)%4);var s=(b+p).replace(/-/g,'+').replace(/_/g,'/');var r=atob(s);var o=new Uint8Array(r.length);for(var i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o}
self.addEventListener('pushsubscriptionchange',function(e){
  e.waitUntil((async function(){
    try{
      var sub=e.newSubscription||await self.registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:__b64u('BN948ujE-LB7uqvxAtSnBXNA1iVJBmGH5WC63EqN3UlraW108kWPzbSFevls_Ic_trNOWgst-zE5ozI4qV1kT5E')});
      var j=sub.toJSON();
      await fetch('https://relahnsildfjzbpqkhic.supabase.co/rest/v1/push_subs',{method:'POST',headers:{'apikey':'sb_publishable_67ROcEbsZRu26kSGaVr6Kg_y3KWAm7q','Authorization':'Bearer sb_publishable_67ROcEbsZRu26kSGaVr6Kg_y3KWAm7q','Content-Type':'application/json','Prefer':'return=minimal'},
        body:JSON.stringify([{brand:'moltina',branch:'',kind:'owner',endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth,ua:(self.navigator.userAgent||'').slice(0,180),updated_at:new Date().toISOString()}])});
    }catch(err){}
  })());
});
