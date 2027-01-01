// رسالة "تراجع" بعد الحذف
const toast = document.getElementById('toast');
const button = document.getElementById('undo');
let timer;

export function showUndo(onUndo) {
  toast.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => { toast.hidden = true; }, 4000);
  button.onclick = () => {
    button.onclick = null;
    toast.hidden = true;
    onUndo();
  };
}
