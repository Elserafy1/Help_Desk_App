import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import { formatDate } from '../utils/constants';

export default function MyTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/tickets/my').then((res) => setTickets(res.data.tickets)).finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="My Tickets">
      {loading ? (
        <LoadingSpinner />
      ) : tickets.length === 0 ? (
        <EmptyState
          title="No tickets yet"
          description="Submit a service request to get help from support."
          action={<Link to="/employee/create-ticket" className="btn-primary">Create Ticket</Link>}
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="py-2 pr-4">ID</th>
                <th className="py-2 pr-4">Title</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4">Priority</th>
                <th className="py-2">Updated</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.id} className="border-b last:border-0 hover:bg-slate-50">
                  <td className="py-3 pr-4">
                    <Link to={`/tickets/${t.id}`} className="font-medium text-blue-600 hover:underline">{t.ticketNumber}</Link>
                  </td>
                  <td className="py-3 pr-4">{t.title}</td>
                  <td className="py-3 pr-4"><StatusBadge status={t.status} /></td>
                  <td className="py-3 pr-4"><PriorityBadge priority={t.priority} /></td>
                  <td className="py-3">{formatDate(t.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}
