import { useEffect, useState } from 'react';
import { loadTheme, saveTheme } from '../lib/storage.js';

const QUERY = '(prefers-color-scheme: dark)';

export function useTheme() {
  const [stored, setStored] = useState(() => loadTheme());
  const [systemDark, setSystemDark] = useState(() => window.matchMedia?.(QUERY).matches ?? false);

  useEffect(() => {
    const mql = window.matchMedia?.(QUERY);
    if (!mql) return undefined;
    const onChange = e => setSystemDark(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const resolved = stored ?? (systemDark ? 'dark' : 'light');
  const isDark = resolved === 'dark';

  useEffect(() => {
    if (stored) document.documentElement.dataset.theme = stored;
    else delete document.documentElement.dataset.theme;
  }, [stored]);

  const toggle = () => {
    const next = isDark ? 'light' : 'dark';
    setStored(next);
    saveTheme(next);
  };

  return { resolved, isDark, toggle };
}
