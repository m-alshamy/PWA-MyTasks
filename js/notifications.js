// التذكيرات. تعمل بدقة ما دام التطبيق مفتوحاً (لا يوجد خادم Push)
import { getTasks, save } from './store.js';

const allowed = () => window.Notification?.permission === 'granted';

export async function askPermission() {
  if (!window.Notification) return alert('هذا المتصفح لا يدعم الإشعارات');
  if (await Notification.requestPermission() !== 'granted') {
    return alert('فعّل الإشعارات من إعدادات الموقع ليصلك التذكير');
  }
  const registration = await navigator.serviceWorker.ready;
  // تذكير يومي تقريبي، متاح فقط في بعض المتصفحات بعد التثبيت
  try { await registration.periodicSync?.register('pending-tasks', { minInterval: 864e5 }); }
  catch { /* غير مسموح */ }
  check();
}

// يرسل إشعاراً لكل مهمة حان موعدها
async function check() {
  if (!allowed()) return;
  const registration = await navigator.serviceWorker.ready;
  const due = getTasks().filter(t => t.remind && t.remind <= Date.now() && !t.done && !t.notified);
  if (!due.length) return;
  due.forEach(t => { t.notified = true; });
  save();
  due.forEach(t => registration.showNotification('تذكير من مهامي', {
    body: t.text, tag: `task-${t.id}`, icon: 'icons/icon-192.png',
    lang: 'ar', dir: 'rtl', vibrate: [200, 100, 200],
  }));
}

export function startReminders() {
  save(); // مزامنة عدد المهام مع الـ Service Worker
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('sw.js');
  check();
  setInterval(check, 15000);
  document.addEventListener('visibilitychange', check);
}
