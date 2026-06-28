import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import { formatDate } from '../utils/constants';

function MetricCard({ label, value }) {
  return (
    <div className="card">
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-bold text-slate-900">{value ?? '—'}</div>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/admin').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout title="Admin Dashboard"><LoadingSpinner /></Layout>;

  const { metrics, delayedTickets, recentActivity } = data;

  return (
    <Layout title="Admin Dashboard">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        <MetricCard label="Total Tickets" value={metrics.total} />
        <MetricCard label="New" value={metrics.new} />
        <MetricCard label="In Progress" value={metrics.inProgress} />
        <MetricCard label="Waiting" value={metrics.waiting} />
        <MetricCard label="Resolved" value={metrics.resolved} />
        <MetricCard label="Closed" value={metrics.closed} />
        <MetricCard label="Duplicate" value={metrics.duplicate} />
        <MetricCard label="High Priority" value={metrics.highPriority} />
        <MetricCard label="Created Today" value={metrics.createdToday} />
        <MetricCard label="Avg Resolution (hrs)" value={metrics.avgResolutionHours} />
        <MetricCard label="Total Users" value={metrics.totalUsers} />
        <MetricCard label="Support Staff" value={metrics.supportStaff} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-red-700">Delayed Tickets</h2>
          {delayedTickets.length === 0 ? (
            <p className="text-sm text-slate-500">No overdue tickets.</p>
          ) : (
            <div className="space-y-3">
              {delayedTickets.map((t) => (
                <div key={t.id} className="rounded-lg border border-red-100 bg-red-50/50 p-3">
                  <Link to={`/tickets/${t.id}`} className="font-medium text-blue-600 hover:underline">{t.ticketNumber}</Link>
                  <div className="text-sm text-slate-700">{t.title}</div>
                  <div className="mt-1 flex flex-wrap gap-2 text-xs text-slate-500">
                    <span>Due: {formatDate(t.dueDate)}</span>
                    <StatusBadge status={t.status} />
                    <PriorityBadge priority={t.priority} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="mb-4 text-lg font-semibold">System Activity</h2>
          <div className="space-y-3">
            {recentActivity.map((a) => (
              <div key={a.id} className="border-b pb-3 last:border-0">
                <div className="text-sm font-medium">{a.action}</div>
                <div className="text-xs text-slate-500">
                  {a.user.fullName} · {a.ticket.ticketNumber} · {formatDate(a.createdAt)}
                </div>
                {a.details && <div className="text-xs text-slate-600">{a.details}</div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
