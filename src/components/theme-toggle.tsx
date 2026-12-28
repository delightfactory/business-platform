'use client';

import { useSyncExternalStore } from 'react';
import { THEME_STORAGE_KEY } from '@/lib/theme';
import { Icon } from './icon';

const changed = 'platform-theme-change';

function subscribe(notify: () => void) {
  window.addEventListener(changed, notify);
  return () => window.removeEventListener(changed, notify);
}
const isDark = () => document.documentElement.dataset.theme === 'dark';

export function ThemeToggle({ variant = 'nav' }: { variant?: 'nav' | 'floating' }) {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  const label = dark ? 'الوضع الفاتح' : 'الوضع الداكن';

  function toggle() {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch { /* The choice still applies to this visit. */ }
    window.dispatchEvent(new Event(changed));
  }

  return variant === 'nav'
    ? <button type="button" className="nav-item" role="switch" aria-checked={dark} onClick={toggle}><Icon name="moon" /><span className="nav-label">الوضع الداكن</span><span className="switch-face" aria-hidden="true" /></button>
    : <button type="button" className="icon-button theme-toggle-floating" onClick={toggle} aria-label={label} title={label}><Icon name={dark ? 'sun' : 'moon'} /></button>;
}
