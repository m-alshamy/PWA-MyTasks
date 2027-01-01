// الوضع الليلي والنهاري
import { read, write } from '../store.js';

const KEY = 'mahami.dark';
const root = document.documentElement;
const button = document.getElementById('theme');

function apply(dark) {
  root.classList.toggle('dark', dark);
  button.setAttribute('aria-pressed', dark);
  document.querySelector('[name=theme-color]').content = dark ? '#173f40' : '#9EE2E2';
}

export function initTheme() {
  apply(read(KEY, matchMedia('(prefers-color-scheme: dark)').matches));
  button.addEventListener('click', () => {
    const dark = !root.classList.contains('dark');
    write(KEY, dark);
    apply(dark);
  });
}
