/* Business English · service worker: chỉ để hiện thông báo nhắc học và mở lại trang khi bấm vào thông báo. Không lưu đệm trang. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window', includeUncontrolled:true}).then(ws => {
    const w = ws.find(c => c.url.includes('/business-english/'));
    return w ? w.focus() : self.clients.openWindow('./#hom-nay');
  }));
});
