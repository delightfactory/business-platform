export const THEME_STORAGE_KEY = 'platform-theme';

/** Runs before first paint. A saved choice wins; until there is one, the device preference applies. */
export const themeInitScript = `try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.dataset.theme='dark'}catch{}`;

/** The same rule as the script above, for when the document is rebuilt in the browser. */
export function restoreTheme() {
  let saved: string | null = null;
  try { saved = localStorage.getItem(THEME_STORAGE_KEY); } catch { /* Storage can be blocked; the device preference still applies. */ }
  if (saved === 'dark' || (!saved && matchMedia('(prefers-color-scheme: dark)').matches)) document.documentElement.dataset.theme = 'dark';
}
