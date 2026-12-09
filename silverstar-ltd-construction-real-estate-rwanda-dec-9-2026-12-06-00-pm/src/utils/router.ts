import { useCallback, useEffect, useState } from 'react';

function normalizeHashPath(hash: string): string {
  const cleaned = hash.replace(/^#/, '');
  if (!cleaned || cleaned === '') return '/';
  if (
    cleaned.startsWith('access_token=') ||
    cleaned.startsWith('refresh_token=') ||
    cleaned.startsWith('error=') ||
    cleaned.startsWith('type=')
  ) {
    return '/admin';
  }
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

export function useHashRoute() {
  const [path, setPath] = useState<string>(() => normalizeHashPath(window.location.hash));

  useEffect(() => {
    const onHashChange = () => {
      setPath(normalizeHashPath(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    const normalized = nextPath.startsWith('/') ? nextPath : `/${nextPath}`;
    window.location.hash = `#${normalized}`;
    setPath(normalized);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return { path, navigate };
}
