import { useEffect, useState } from 'react';

// useTheme의 색상 테마 리스너와 같은 구독/해제 구조다.
// matchMedia를 옵셔널로 호출해 브라우저가 아닌 환경(node)에서도 안전하게 한다.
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
