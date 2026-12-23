import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Award, Eye, FolderKanban, Loader2, Mail, MailWarning, MessageSquareHeart, RefreshCw, Star, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { timeAgo } from './format';

const tip = { background: '#0b1020', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12, color: '#e2e8f0', fontSize: 12 };
const axis = { stroke: '#94a3b8', fontSize: 11, tickLine: false, axisLine: false };

function StatCard({ icon: Icon, label, value, sub, i }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="glass glass-hover min-w-0 rounded-2xl p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm text-muted">{label}</p>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet/20 text-accent max-[359px]:hidden"><Icon size={18} /></span>
      </div>
      <p className="mt-3 font-display text-2xl font-bold sm:text-3xl">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </motion.div>
  );
}

const Card = ({ title, children, className = '' }) => (
  <section className={`glass min-w-0 rounded-2xl p-4 sm:p-5 ${className}`}>
    <h2 className="mb-4 font-display text-base font-semibold">{title}</h2>
    {children}
  </section>
);
const Empty = ({ children }) => <p className="grid min-h-[8rem] place-items-center text-center text-sm text-muted">{children}</p>;

export default function Dashboard() {
  const { request } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      setData((await request('/api/admin/dashboard')).data);
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }, [request]);

  useEffect(() => {
    load();
    const id = setInterval(load, 30000); // refresh every 30 seconds
    return () => clearInterval(id);
  }, [load]);

  if (!data && !error) return <div className="grid min-h-[40vh] place-items-center text-muted"><Loader2 className="animate-spin" /></div>;
  if (!data) return <div role="alert" className="glass rounded-2xl p-6 text-red-300">Could not load the dashboard: {error}</div>;

  const s = data.stats;
  const cards = [
    { icon: Users, label: 'Total visitors', value: s.visitors, sub: `${s.pageViews} page views` },
    { icon: FolderKanban, label: 'Projects', value: s.projects, sub: `${s.projectsPublished} published · ${s.projectsFeatured} featured` },
    { icon: Award, label: 'Certificates', value: s.certificates, sub: `${s.certificatesPublished} published` },
    { icon: MessageSquareHeart, label: 'Feedback', value: s.feedback, sub: s.averageRating ? `Average rating ${s.averageRating} / 5` : 'No ratings yet' },
    { icon: Mail, label: 'Contact messages', value: s.messages, sub: 'All time' },
    { icon: MailWarning, label: 'Unread messages', value: s.unreadMessages, sub: s.unreadMessages ? 'Needs your attention' : 'All caught up' },
    { icon: Eye, label: 'Page views', value: s.pageViews, sub: 'Total recorded' },
    { icon: Star, label: 'New feedback', value: s.feedbackNew, sub: 'Not yet read' },
  ];
  const hasVisits = data.monthlyVisitors.some((m) => m.views > 0);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl"><span className="text-gradient">Dashboard</span></h1>
          <p className="mt-1 text-sm text-muted">Live numbers from your MongoDB database. Updated {timeAgo(data.generatedAt)}.</p>
        </div>
        <button onClick={load} disabled={busy} className="btn-ghost !px-4 !py-2 text-xs"><RefreshCw size={14} className={busy ? 'animate-spin' : ''} /> Refresh</button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">{cards.map((c, i) => <StatCard key={c.label} i={i} {...c} />)}</div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card title="Monthly visitors (last 12 months)" className="xl:col-span-2">
          {hasVisits ? (
            <div className="h-72" role="img" aria-label="Area chart of monthly page views and unique visitors">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.monthlyVisitors} margin={{ left: -20, right: 8 }}>
                  <defs>
                    <linearGradient id="gv" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.5} /><stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} /></linearGradient>
                    <linearGradient id="gu" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22d3ee" stopOpacity={0.5} /><stop offset="100%" stopColor="#22d3ee" stopOpacity={0} /></linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="month" {...axis} /><YAxis allowDecimals={false} {...axis} />
                  <Tooltip contentStyle={tip} /><Legend wrapperStyle={{ fontSize: 12 }} />
                  <Area type="monotone" dataKey="views" name="Page views" stroke="#8b5cf6" fill="url(#gv)" strokeWidth={2} />
                  <Area type="monotone" dataKey="visitors" name="Unique visitors" stroke="#22d3ee" fill="url(#gu)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <Empty>No visits recorded yet.<br />The chart fills in as people open your portfolio.</Empty>
          )}
        </Card>

        <Card title="Projects by category">
          {data.projectsByCategory.length ? (
            <div className="h-72" role="img" aria-label="Bar chart of projects by category">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.projectsByCategory} layout="vertical" margin={{ left: 10, right: 12 }}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} {...axis} /><YAxis type="category" dataKey="name" width={96} {...axis} />
                  <Tooltip contentStyle={tip} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                  <Bar dataKey="count" name="Projects" fill="#3b82f6" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <Empty>No projects yet. Add one in “Manage Projects”.</Empty>}
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card title="Certificates by category">
          {data.certificatesByCategory.length ? (
            <ul className="space-y-3 text-sm">
              {data.certificatesByCategory.map((c) => (
                <li key={c.name} className="flex items-center justify-between"><span className="text-muted">{c.name}</span><span className="font-semibold">{c.count}</span></li>
              ))}
            </ul>
          ) : <Empty>No certificates in the database yet.<br />Certificate management arrives in Phase 4.</Empty>}
        </Card>

        <Card title="Recent visitor activity">
          {data.recentVisits.length ? (
            <ul className="space-y-3 text-sm">
              {data.recentVisits.map((v, i) => (
                <li key={i} className="flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate">{v.section || v.path} <span className="text-muted">· {v.device}{v.referrer ? ` · ${v.referrer}` : ''}</span></span>
                  <span className="shrink-0 text-xs text-muted">{timeAgo(v.createdAt)}</span>
                </li>
              ))}
            </ul>
          ) : <Empty>No visitor activity yet.</Empty>}
        </Card>

        <Card title="Recent feedback">
          {data.recentFeedback.length ? (
            <ul className="space-y-3 text-sm">
              {data.recentFeedback.map((f) => (
                <li key={f._id} className="flex items-start justify-between gap-3">
                  <span className="min-w-0"><span className="block truncate font-medium">{f.subject}</span><span className="text-xs text-muted">{f.name || 'Anonymous'} · {f.category}</span></span>
                  <span className="shrink-0 text-xs text-amber-300">{'★'.repeat(f.rating)}<span className="text-muted/50">{'★'.repeat(5 - f.rating)}</span></span>
                </li>
              ))}
            </ul>
          ) : <Empty>No feedback yet.<br />The public feedback form arrives in Phase 6.</Empty>}
        </Card>
      </div>
    </div>
  );
}
