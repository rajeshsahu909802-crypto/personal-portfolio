import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import '@fontsource-variable/outfit';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/jetbrains-mono';
import './index.css';
import AdminApp from './admin/AdminApp';

createRoot(document.getElementById('admin-root')).render(
  <StrictMode>
    <HashRouter>
      <AdminApp basePath="" />
    </HashRouter>
  </StrictMode>
);
