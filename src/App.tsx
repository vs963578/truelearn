import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicSite } from './components/PublicSite';
import { LeadsCrm } from './components/LeadsCrm';
import { PaymentAdminPortal } from './components/PaymentAdminPortal';
import type { AdminSession } from './components/DjangoAdminLogin';

type AppRoute = 'public' | 'crm' | 'admin';

function resolveRouteFromLocation(): AppRoute {
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (
    path === '/admin' ||
    path.startsWith('/admin/') ||
    hash === '#/admin' ||
    hash.startsWith('#/admin/')
  ) {
    return 'admin';
  }
  if (
    path === '/crm' ||
    path.startsWith('/crm/') ||
    hash === '#/crm' ||
    hash.startsWith('#/crm/')
  ) {
    return 'crm';
  }
  return 'public';
}

const ROUTE_URLS: Record<AppRoute, string> = {
  public: '/',
  crm: '/crm',
  admin: '/admin',
};

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => resolveRouteFromLocation());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    function handleLocationChange() {
      setRoute(resolveRouteFromLocation());
    }
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  function navigateTo(next: AppRoute) {
    const targetUrl = ROUTE_URLS[next] || '/';
    if (window.location.pathname + window.location.hash !== targetUrl) {
      window.history.pushState({}, '', targetUrl);
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <ErrorBoundary>
      {route === 'admin' ? (
        <PaymentAdminPortal
          user={user}
          authReady={authReady}
          adminSession={adminSession}
          onAdminSessionChange={setAdminSession}
          onNavigatePublic={() => navigateTo('public')}
        />
      ) : route === 'crm' ? (
        <LeadsCrm
          user={user}
          authReady={authReady}
          adminSession={adminSession}
          onAdminSessionChange={setAdminSession}
          onNavigatePublic={() => navigateTo('public')}
        />
      ) : (
        <PublicSite />
      )}
    </ErrorBoundary>
  );
}
