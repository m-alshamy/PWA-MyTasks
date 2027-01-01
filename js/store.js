// البيانات والحفظ المحلي. كل تعديل على المهام يمر من هنا
const KEY = 'mahami.tasks';
const DEFAULTS = [
  { id: 1, text: 'مرحباً بك في تطبيق مهامي', done: false },
  { id: 2, text: 'اسحب المهمة لحذفها', done: false },
  { id: 3, text: 'اضغط على المهمة لإكمالها', done: true },
];

export function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

export function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { /* التخزين ممتلئ أو محظور */ }
}

const tasks = read(KEY, DEFAULTS);
export const getTasks = () => tasks;

export function save() {
  write(KEY, tasks);
  // الـ Service Worker لا يصل إلى localStorage، فنمرر له عدد المهام الجارية
  const pending = tasks.filter(t => !t.done).length;
  window.caches?.open('state-mahami')
    .then(cache => cache.put('pending', new Response(String(pending))));
}

export function addTask(text, remind) {
  tasks.unshift({ id: Date.now(), text, done: false, remind });
  save();
}

export function updateTask(task, changes) {
  if (task.remind !== changes.remind) task.notified = false; // موعد جديد
  Object.assign(task, changes);
  save();
}

export function toggleTask(task) {
  task.done = !task.done;
  save();
}

// تعيد موضع المهمة المحذوفة لاستخدامه في التراجع
export function removeTask(task) {
  const index = tasks.indexOf(task);
  if (index >= 0) { tasks.splice(index, 1); save(); }
  return index;
}

export function restoreTask(task, index) {
  tasks.splice(index, 0, task);
  save();
}
