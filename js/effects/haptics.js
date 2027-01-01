// أنماط الاهتزاز بالمللي ثانية (لا تعمل على iPhone)
const buzz = pattern => {
  if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(pattern);
};

export const haptics = {
  tap: () => buzz(10),
  done: () => buzz(15),
  undone: () => buzz(8),
  allDone: () => buzz([30, 50, 30, 50, 60]),
  threshold: () => buzz(12),
  remove: () => buzz([20, 40, 20]),
  error: () => buzz([40, 60, 40]),
};
