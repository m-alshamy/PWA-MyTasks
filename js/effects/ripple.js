// تأثير التموّج لكل الأزرار وأسطر المهام
export function initRipple() {
  addEventListener('pointerdown', e => {
    const target = e.target.closest('button, .row');
    if (!target) return;

    // الدائرة تبدأ من موضع اللمس وتغطي العنصر كاملاً
    const box = target.getBoundingClientRect();
    const x = e.clientX - box.left, y = e.clientY - box.top;
    const radius = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
    const dot = document.createElement('span');
    dot.className = 'ripple';
    Object.assign(dot.style, {
      width: `${2 * radius}px`, height: `${2 * radius}px`,
      left: `${x - radius}px`, top: `${y - radius}px`,
    });
    target.append(dot);
    const grow = dot.animate([{ transform: 'scale(.1)' }, { transform: 'scale(1)' }],
      { duration: 400, easing: 'ease-out', fill: 'forwards' });

    const release = async () => {
      removeEventListener('pointerup', release);
      removeEventListener('pointercancel', release);
      await grow.finished.catch(() => {});
      await dot.animate([{ opacity: .16 }, { opacity: 0 }], { duration: 200, fill: 'forwards' })
        .finished.catch(() => {});
      dot.remove();
    };
    addEventListener('pointerup', release);
    addEventListener('pointercancel', release);
  });
}
