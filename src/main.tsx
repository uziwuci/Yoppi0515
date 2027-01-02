import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { applyDocumentLang, detectInitialLang } from './utils/time';

const AdminPage = lazy(() => import('./components/AdminPage'));

const isAdminRoute =
  typeof window !== 'undefined' &&
  (window.location.pathname === '/admin' ||
    window.location.pathname === '/admin/' ||
    window.location.pathname === '/admin.html');

if (!isAdminRoute) {
  applyDocumentLang(detectInitialLang());
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isAdminRoute ? (
      <Suspense fallback={null}>
        <AdminPage />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
);
