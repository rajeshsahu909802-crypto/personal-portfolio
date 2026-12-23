import { useState } from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { fmtDate } from './format';

export default function AdminProfile() {
  const { admin, request } = useAuth();
  const notify = useToast();
  const [v, setV] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => { setV((x) => ({ ...x, [k]: e.target.value })); setErrors((x) => ({ ...x, [k]: undefined })); };

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!v.currentPassword) er.currentPassword = 'Enter your current password';
    if (v.newPassword.length < 12) er.newPassword = 'Use at least 12 characters';
    else if (!/[a-z]/.test(v.newPassword) || !/[A-Z]/.test(v.newPassword) || !/[0-9]/.test(v.newPassword)) er.newPassword = 'Include lowercase, uppercase and a number';
    if (v.confirm !== v.newPassword) er.confirm = 'Passwords do not match';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      await request('/api/auth/change-password', { method: 'POST', json: { currentPassword: v.currentPassword, newPassword: v.newPassword } });
      setV({ currentPassword: '', newPassword: '', confirm: '' });
      notify({ type: 'success', title: 'Password updated', message: 'Your other sessions were signed out.' });
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      notify({ type: 'error', title: 'Could not update password', message: err.message });
    } finally {
      setBusy(false);
    }
  };

  // A plain function (NOT a nested component) so inputs keep focus while typing.
  const field = (id, label, autoComplete) => (
    <div key={id}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <input id={id} type="password" autoComplete={autoComplete} className="field" value={v[id]} onChange={set(id)} aria-invalid={errors[id] ? 'true' : 'false'} />
      {errors[id] && <p role="alert" className="mt-1.5 text-xs text-red-400">{errors[id]}</p>}
    </div>
  );

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-2xl font-bold sm:text-3xl"><span className="text-gradient">Admin Profile</span></h1>
      <section className="glass mt-6 rounded-2xl p-6">
        <div className="flex items-center gap-4">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-violet/20 text-accent"><ShieldCheck size={26} /></span>
          <div>
            <p className="font-display text-lg font-semibold">{admin.name}</p>
            <p className="break-all text-sm text-muted">{admin.email}</p>
          </div>
        </div>
        <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
          <div><dt className="text-muted">Role</dt><dd className="font-medium capitalize">{admin.role}</dd></div>
          <div><dt className="text-muted">Last login</dt><dd className="font-medium">{fmtDate(admin.lastLoginAt)}</dd></div>
          <div><dt className="text-muted">Account created</dt><dd className="font-medium">{fmtDate(admin.createdAt)}</dd></div>
        </dl>
      </section>

      <form onSubmit={submit} noValidate className="glass mt-6 grid gap-4 rounded-2xl p-6">
        <h2 className="font-display text-lg font-semibold">Change password</h2>
        {field('currentPassword', 'Current password', 'current-password')}
        {field('newPassword', 'New password', 'new-password')}
        {field('confirm', 'Confirm new password', 'new-password')}
        <p className="text-xs text-muted">At least 12 characters with a lowercase letter, an uppercase letter and a number. Changing it signs out every other session.</p>
        <button type="submit" disabled={busy} className="btn-primary w-fit">{busy ? <><Loader2 size={16} className="animate-spin" /> Saving…</> : 'Update password'}</button>
      </form>
    </div>
  );
}
