import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';

function MetricCard({ label, value, accent }) {
  return (
    <div className={`card bg-gradient-to-br ${accent}`}>
      <div className="text-sm text-slate-600">{label}</div>
      <div className="mt-1 text-3xl font-bold text-slate-900">{value}</div>
    </div>
  );
}

export default function SupportDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/support').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout title="Support Dashboard"><LoadingSpinner /></Layout>;

  const { metrics, recentTickets } = data;

  return (
    <Layout title="Support Dashboard">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Total" value={metrics.total} accent="from-blue-50 to-white" />
        <MetricCard label="New" value={metrics.new} accent="from-indigo-50 to-white" />
        <MetricCard label="In Progress" value={metrics.inProgress} accent="from-purple-50 to-white" />
        <MetricCard label="Waiting for User" value={metrics.waiting} accent="from-amber-50 to-white" />
        <MetricCard label="Assigned to Me" value={metrics.assignedToMe} accent="from-teal-50 to-white" />
      </div>
      <div className="card mt-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent Activity</h2>
          <Link to="/support/tickets" className="text-sm text-blue-600 hover:underline">View all tickets</Link>
        </div>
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
      </div>
    </Layout>
  );
}
