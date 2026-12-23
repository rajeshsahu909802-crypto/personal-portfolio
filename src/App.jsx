import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import PublicSite from './pages/PublicSite';
import { ADMIN_PATH } from './admin/adminConfig';

// Admin dashboard is lazy-loaded ONLY when visiting the separate ADMIN_PATH (default: /portal-rs-admin)
// or via the standalone /admin.html entry point.
const AdminApp = lazy(() => import('./admin/AdminApp'));

export default function App() {
  return (
    <Routes>
      <Route
        path={`${ADMIN_PATH}/*`}
        element={
          <Suspense fallback={<div className="grid min-h-screen place-items-center bg-[#050814] text-sm text-slate-400">Loading admin…</div>}>
            <AdminApp basePath={ADMIN_PATH} />
          </Suspense>
        }
      />
      <Route path="*" element={<PublicSite />} />
    </Routes>
  );
}
