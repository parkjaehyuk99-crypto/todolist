import { useEffect, useState } from 'react';

// Same subscribe/unsubscribe shape as useTheme's color-scheme listener.
// matchMedia is called optionally so a non-browser (node) environment stays safe.
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia?.(query).matches ?? false);

  useEffect(() => {
    const mql = window.matchMedia?.(query);
    if (!mql) return undefined;
    setMatches(mql.matches);
    const onChange = e => setMatches(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}
