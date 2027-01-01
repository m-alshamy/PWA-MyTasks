// رسم بطاقة التقدم وقائمة المهام
import { enableSwipe } from './swipe.js';

const svg = path => `<svg viewBox="0 0 24 24"><path d="${path}"/></svg>`;
const ICONS = {
  check: svg('M5 12l5 5 9-10'),
  pen: svg('M4 20h4L19 9l-4-4L4 16zM13 7l4 4'),
  trash: svg('M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3'),
};
const list = document.getElementById('list');

export function renderProgress(tasks) {
  const done = tasks.filter(t => t.done).length;
  document.getElementById('count').textContent = `أنجزت ${done} من ${tasks.length}`;
  document.getElementById('fill').style.width = `${tasks.length ? done / tasks.length * 100 : 0}%`;
}

export function renderList(tasks, filter, handlers) {
  const shown = tasks.filter(t => filter === 'all' || t.done === (filter === 'done'));
  list.replaceChildren(...shown.map(task => createItem(task, handlers)));
  if (!shown.length) {
    const message = filter === 'done' ? 'لا توجد مهام مكتملة بعد' : 'لا توجد مهام. اضغط «+ إضافة» لتبدأ';
    list.innerHTML = `<p class="empty">${message}</p>`;
  }
}

// حركة انكماش السطر بعد الحذف
export function collapse(element, onEnd) {
  element.style.height = `${element.offsetHeight}px`;
  element.offsetHeight; // إجبار المتصفح على تطبيق الارتفاع قبل الحركة
  Object.assign(element.style, { height: 0, margin: 0, opacity: 0 });
  setTimeout(onEnd, 230);
}

function createItem(task, { toggle, edit, remove }) {
  const element = document.createElement('div');
  element.className = task.done ? 'item done' : 'item';
  element.innerHTML = `
    <div class="under">${ICONS.trash}${ICONS.trash}</div>
    <div class="row" tabindex="0" role="checkbox" aria-checked="${task.done}">
      <span class="box">${ICONS.check}</span>
      <span class="text"></span>
      <button class="edit" aria-label="تعديل">${ICONS.pen}</button>
    </div>`;

  // textContent يمنع حقن HTML من نص المستخدم
  const text = element.querySelector('.text');
  text.textContent = task.text;
  if (task.remind) {
    const time = document.createElement('small');
    time.textContent = '⏰ ' + new Date(task.remind).toLocaleString('ar-EG',
      { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
    text.append(time);
  }

  const row = element.querySelector('.row');
  const wasSwiped = enableSwipe(element, row, () => remove(task, element));

  row.addEventListener('click', e => {
    if (wasSwiped()) return;
    e.target.closest('.edit') ? edit(task) : toggle(task, element);
  });
  row.addEventListener('keydown', e => {
    if (e.key === 'Delete') return remove(task, element);
    if (e.target === row && (e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault();
      toggle(task, element);
    }
  });
  return element;
}
