import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';

function MetricCard({ label, value, color }) {
  return (
    <div className={`card border-l-4 ${color}`}>
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-1 text-3xl font-bold text-slate-900">{value}</div>
    </div>
  );
}

export default function EmployeeDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/employee').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout title="Employee Dashboard"><LoadingSpinner /></Layout>;

  const { metrics, recentTickets } = data;

  return (
    <Layout title="Employee Dashboard">
      <div className="mb-6 flex flex-wrap gap-3">
        <Link to="/employee/create-ticket" className="btn-primary">+ New Request</Link>
        <Link to="/employee/tickets" className="btn-secondary">View My Tickets</Link>
        <Link to="/faq" className="btn-secondary">Browse FAQ</Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total Tickets" value={metrics.total} color="border-l-blue-500" />
        <MetricCard label="Open" value={metrics.open} color="border-l-indigo-500" />
        <MetricCard label="Waiting for You" value={metrics.waiting} color="border-l-amber-500" />
        <MetricCard label="Resolved / Closed" value={metrics.resolved} color="border-l-green-500" />
      </div>
      <div className="card mt-6">
        <h2 className="mb-4 text-lg font-semibold">Recent Tickets</h2>
        {recentTickets.length === 0 ? (
          <p className="text-sm text-slate-500">No tickets yet. Create your first request.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b text-left text-slate-500">
                  <th className="py-2 pr-4">ID</th>
                  <th className="py-2 pr-4">Title</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Priority</th>
                </tr>
              </thead>
              <tbody>
                {recentTickets.map((t) => (
                  <tr key={t.id} className="border-b last:border-0">
                    <td className="py-3 pr-4">
                      <Link to={`/tickets/${t.id}`} className="font-medium text-blue-600 hover:underline">{t.ticketNumber}</Link>
                    </td>
                    <td className="py-3 pr-4">{t.title}</td>
                    <td className="py-3 pr-4"><StatusBadge status={t.status} /></td>
                    <td className="py-3"><PriorityBadge priority={t.priority} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
