// النافذة السفلية. زر الرجوع في أندرويد يغلقها بدل الخروج من التطبيق
import { haptics } from '../effects/haptics.js';

const $ = id => document.getElementById(id);
const scrim = $('scrim'), input = $('input'), when = $('when');
const isOpen = () => scrim.classList.contains('open');
let editing = null;

export function openSheet(task = null) {
  editing = task;
  $('sheetTitle').textContent = task ? 'تعديل المهمة' : 'مهمة جديدة';
  input.value = task?.text ?? '';
  when.value = task?.remind ? toLocalInput(task.remind) : '';
  scrim.inert = false;
  scrim.classList.add('open');
  history.pushState({ sheet: true }, '');
  input.focus({ preventScroll: true });
  setTimeout(() => input.focus({ preventScroll: true }), 260);
}

export function initSheet(onSave) {
  scrim.inert = true;
  $('cancel').addEventListener('click', close);
  scrim.addEventListener('click', e => { if (e.target === scrim) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  addEventListener('popstate', () => { if (!history.state?.sheet) hide(); });

  $('form').addEventListener('submit', e => {
    e.preventDefault();
    if (!isOpen()) return;
    const text = input.value.trim();
    if (!text) {
      haptics.error();
      return input.focus();
    }
    const remind = when.value ? new Date(when.value).getTime() : null;
    onSave(editing, { text, remind });
    close();
  });
}

function hide() {
  scrim.classList.remove('open');
  scrim.inert = true;
  input.blur();
}

function close() {
  if (!isOpen()) return;
  hide();
  history.back();
}

// تحويل الوقت إلى صيغة حقل datetime-local بالتوقيت المحلي
function toLocalInput(time) {
  const offset = new Date(time).getTimezoneOffset() * 60000;
  return new Date(time - offset).toISOString().slice(0, 16);
}
