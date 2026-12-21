// Applies the stored reading theme before the story paints, so a light reader never sees a dark flash.
// Loaded as a blocking file (the CSP allows no inline script); key and values mirror src/lib/reading-theme.ts.
try {
  var theme = localStorage.getItem('eos:reading-theme');
  if (theme === 'light') document.documentElement.setAttribute('data-reading-theme', theme);
} catch {
  // Storage blocked: keep the dark default.
}
