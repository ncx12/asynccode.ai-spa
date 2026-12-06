// Side-effectful theme bootstrapper
// Initializes html[data-theme] before React renders, respecting localStorage when available.
(function bootstrapTheme() {
  if (typeof document === 'undefined') return;
  let theme: 'dark' | 'light' = 'dark';
  try {
    const saved = localStorage.getItem('ui.theme');
    if (saved === 'dark' || saved === 'light') {
      theme = saved;
    }
  } catch {
    // ignore access errors (e.g., storage disabled)
  }
  document.documentElement.setAttribute('data-theme', theme);
})();
