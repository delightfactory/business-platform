export const THEME_STORAGE_KEY = 'platform-theme';

/** Runs before first paint so a saved dark theme never flashes light. */
export const themeInitScript = `try{if(localStorage.getItem('${THEME_STORAGE_KEY}')==='dark')document.documentElement.dataset.theme='dark'}catch{}`;
