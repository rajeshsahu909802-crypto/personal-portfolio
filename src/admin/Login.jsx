import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

import { ADMIN_PATH } from './adminConfig';

export default function Login({ homePath = ADMIN_PATH }) {
  const { status, login, serverError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Admin Login | Rajesh.dev';
    const meta = document.createElement('meta'); // keep the login page out of search engines
    meta.name = 'robots'; meta.content = 'noindex,nofollow';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  if (status === 'authed') return <Navigate to={location.state?.from || homePath} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) return setError('Enter your email and password.');
    setBusy(true);
    try {
      await login(email.trim(), password);
      navigate(location.state?.from || homePath, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="dark relative grid min-h-screen place-items-center overflow-hidden bg-bg px-5 text-fg">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="bg-grid absolute inset-0" />
        <div className="absolute -left-20 top-10 h-96 w-96 animate-blob rounded-full bg-electric/25 blur-[110px]" />
        <div className="absolute -right-10 bottom-0 h-96 w-96 animate-blob rounded-full bg-violet/25 blur-[120px]" style={{ animationDelay: '-7s' }} />
      </div>
      <motion.main initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="glass relative w-full max-w-md rounded-3xl p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl text-white" style={{ backgroundImage: 'linear-gradient(135deg,#3b82f6,#8b5cf6)' }}><Lock size={24} /></span>
          <h1 className="font-display text-2xl font-bold">Admin Login</h1>
          <p className="mt-1 text-sm text-muted">Rajesh<span className="text-accent">.dev</span> control panel</p>
        </div>

        {(error || serverError) && (
          <div role="alert" className="mb-4 flex gap-2 rounded-xl border border-red-400/40 bg-red-500/10 p-3 text-sm text-red-300">
            <AlertTriangle size={16} className="mt-0.5 shrink-0" /> {error || serverError}
          </div>
        )}

        <form onSubmit={submit} noValidate className="grid gap-4">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label>
            <input id="email" type="email" autoComplete="username" className="field" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium">Password</label>
            <div className="relative">
              <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" className="field pr-11" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-fg">
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={busy} className="btn-primary mt-2 w-full">
            {busy ? <><Loader2 size={16} className="animate-spin" /> Signing in……</> : 'Sign in'}
          </button>
        </form>
        <a href="/" className="mt-6 block text-center text-xs text-muted hover:text-accent">← Back to portfolio</a>
      </motion.main>
    </div>
  );
}
