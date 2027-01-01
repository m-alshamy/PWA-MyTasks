// نقطة البداية: تربط البيانات بالواجهة
import * as store from './store.js';
import { renderProgress, renderList, collapse } from './ui/list.js';
import { initSheet, openSheet } from './ui/sheet.js';
import { initTheme } from './ui/theme.js';
import { showUndo } from './ui/toast.js';
import { initRipple } from './effects/ripple.js';
import { haptics } from './effects/haptics.js';
import { askPermission, startReminders } from './notifications.js';

let filter = 'all'; // all | active | done
const tabs = document.querySelectorAll('[data-f]');

function render() {
  tabs.forEach(tab => tab.setAttribute('aria-selected', tab.dataset.f === filter));
  renderProgress(store.getTasks());
  renderList(store.getTasks(), filter, handlers);
}

const handlers = {
  toggle(task, element) {
    store.toggleTask(task);
    const allDone = store.getTasks().every(t => t.done);
    if (!task.done) haptics.undone();
    else allDone ? haptics.allDone() : haptics.done();

    // نحدّث السطر نفسه حتى لا ينقطع تأثير التموّج
    element.classList.toggle('done', task.done);
    element.querySelector('.row').setAttribute('aria-checked', task.done);
    renderProgress(store.getTasks());
    if (filter !== 'all') setTimeout(render, 250);
  },

  edit: task => openSheet(task),

  remove(task, element) {
    const index = store.removeTask(task);
    if (index < 0) return;
    haptics.remove();
    renderProgress(store.getTasks());
    collapse(element, render);
    showUndo(() => {
      store.restoreTask(task, index);
      haptics.tap();
      render();
    });
  },
};

// الحفظ من النافذة السفلية (إضافة أو تعديل)
initSheet((task, { text, remind }) => {
  if (task) {
    store.updateTask(task, { text, remind });
  } else {
    store.addTask(text, remind);
    if (filter === 'done') filter = 'all';
  }
  if (remind) askPermission();
  haptics.tap();
  render();
});

tabs.forEach(tab => tab.addEventListener('click', () => {
  filter = tab.dataset.f;
  render();
}));
document.getElementById('add').addEventListener('click', () => openSheet());

initTheme();
initRipple();
render();
startReminders();
