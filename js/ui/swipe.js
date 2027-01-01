// السحب الأفقي للحذف
import { haptics } from '../effects/haptics.js';

const THRESHOLD = 0.35; // نسبة عرض السطر اللازمة للحذف

export function enableSwipe(item, row, onDelete) {
  let startX, startY, dx = 0, swiping = false, armed = false;

  row.addEventListener('pointerdown', e => {
    startX = e.clientX;
    startY = e.clientY;
    dx = 0;
    swiping = armed = false;
  });

  row.addEventListener('pointermove', e => {
    if (startX === undefined) return;
    const x = e.clientX - startX;
    if (!swiping) {
      // نتجاهل الحركة الصغيرة والتمرير العمودي
      if (Math.abs(x) < 10 || Math.abs(x) < Math.abs(e.clientY - startY)) return;
      swiping = true;
      row.querySelectorAll('.ripple').forEach(r => r.remove());
      row.setPointerCapture(e.pointerId);
      item.classList.add('swiping');
    }
    dx = x;
    row.style.transform = `translateX(${dx}px)`;
    const past = Math.abs(dx) > item.offsetWidth * THRESHOLD;
    if (past && !armed) haptics.threshold();
    armed = past;
  });

  function end(e) {
    startX = undefined;
    if (!swiping) return;
    if (e.type === 'pointerup' && armed) {
      item.classList.remove('swiping');
      item.querySelector('.under').style.visibility = 'visible';
      row.style.transform = `translateX(${Math.sign(dx) * 110}%)`;
      setTimeout(onDelete, 180);
    } else {
      row.style.transition = 'transform .2s';
      row.style.transform = '';
      setTimeout(() => {
        item.classList.remove('swiping');
        row.style.transition = '';
      }, 200);
    }
  }
  row.addEventListener('pointerup', end);
  row.addEventListener('pointercancel', end);

  return () => swiping; // لمنع اعتبار السحب ضغطة
}
