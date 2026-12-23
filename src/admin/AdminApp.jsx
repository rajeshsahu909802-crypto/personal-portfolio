import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { ADMIN_PATH } from './adminConfig';
import AdminLayout from './AdminLayout';
import Login from './Login';
import Dashboard from './Dashboard';
import ProjectsManager from './ProjectsManager';
import MessagesManager from './MessagesManager';
import AdminProfile from './AdminProfile';
import ComingSoon from './ComingSoon';

function RequireAuth({ loginPath }) {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'loading')
    return <div className="dark grid min-h-screen place-items-center bg-bg text-muted"><Loader2 className="animate-spin" /></div>;
  if (status === 'anon') return <Navigate to={loginPath} replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

export default function AdminApp({ basePath = ADMIN_PATH }) {
  const cleanBase = basePath.replace(/\/+$/, '');
  const loginPath = `${cleanBase}/login`;
  const homePath = cleanBase || '/';

  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route path="login" element={<Login homePath={homePath} />} />
          <Route element={<RequireAuth loginPath={loginPath} />}>
            <Route element={<AdminLayout basePath={cleanBase} />}>
              <Route index element={<Dashboard />} />
              <Route path="projects" element={<ProjectsManager />} />
              <Route path="messages" element={<MessagesManager />} />
              <Route path="profile" element={<AdminProfile />} />
              <Route path="*" element={<ComingSoon />} />
            </Route>
          </Route>
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
