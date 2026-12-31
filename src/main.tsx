import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ConsentBanner } from './components/shared/ConsentBanner';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import { NotFoundPage } from './components/shared/NotFoundPage';
import { AppearanceProvider } from './contexts/AppearanceContext';
import { FirebaseProvider } from './contexts/FirebaseContext';
import { I18nProvider } from './i18n/I18nContext';
import './index.css';

document.documentElement.classList.remove('dark');

function isValidAppPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '') || '/';
  if (normalized === '/' || normalized === '/index.html') return true;
  if (base !== '/' && (normalized === base || normalized === `${base}/index.html`)) return true;
  return false;
}

function RootShell() {
  const [pathname, setPathname] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const syncPath = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', syncPath);

    // Keep canonical and og:url aligned with the active origin and path.
    const currentUrl = `${window.location.origin}${window.location.pathname}`;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = currentUrl;
    const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (ogUrl) ogUrl.content = currentUrl;

    return () => window.removeEventListener('popstate', syncPath);
  }, []);

  if (!isValidAppPath(pathname)) {
    const homePath = import.meta.env.BASE_URL || '/';
    return (
      <NotFoundPage
        requestedPath={pathname}
        onGoHome={() => {
          window.history.replaceState({}, '', homePath);
          setPathname(homePath);
        }}
      />
    );
  }

  return (
    <>
      <App />
      <ConsentBanner />
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <FirebaseProvider>
      <AppearanceProvider>
        <I18nProvider>
          <RootShell />
        </I18nProvider>
      </AppearanceProvider>
    </FirebaseProvider>
  </ErrorBoundary>
);
