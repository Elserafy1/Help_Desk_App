import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import Alert from '../components/Alert';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import Modal from '../components/Modal';
import {
  CATEGORY_OPTIONS,
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  formatDate,
  labelFor,
} from '../utils/constants';

export default function TicketDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [supportUsers, setSupportUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [comment, setComment] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [dupModal, setDupModal] = useState(false);
  const [duplicateOfId, setDuplicateOfId] = useState('');

  const loadTicket = () => {
    setLoading(true);
    api
      .get(`/tickets/${id}`)
      .then((res) => setTicket(res.data.ticket))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load ticket'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTicket();
    if (user.role === 'MANAGER') {
      api.get('/admin/users').then((res) => {
        setSupportUsers(res.data.users.filter((u) => u.role === 'SUPPORT' || u.role === 'MANAGER'));
      });
    }
  }, [id, user.role]);

  const updateStatus = async (status) => {
    try {
      const res = await api.put(`/tickets/${id}/status`, { status });
      setTicket((prev) => ({ ...prev, ...res.data.ticket }));
      setSuccess('Ticket updated successfully');
      loadTicket();
    } catch (err) {
      setError(err.response?.data?.error || 'Ticket update failed');
    }
  };

  const assignTo = async (assignedToId) => {
    try {
      const res = await api.put(`/tickets/${id}/assign`, { assignedToId });
      setTicket((prev) => ({ ...prev, ...res.data.ticket }));
      setSuccess('Ticket assigned successfully');
      loadTicket();
    } catch (err) {
      setError(err.response?.data?.error || 'Ticket update failed');
    }
  };

  const updatePriority = async (priority) => {
    try {
      const res = await api.put(`/tickets/${id}/priority`, { priority });
      setTicket((prev) => ({ ...prev, ...res.data.ticket }));
      setSuccess('Priority updated');
      loadTicket();
    } catch (err) {
      setError(err.response?.data?.error || 'Ticket update failed');
    }
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      await api.post(`/tickets/${id}/comments`, { comment, isInternal });
      setComment('');
      setSuccess('Comment added');
      loadTicket();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add comment');
    }
  };

  const markDuplicate = async () => {
    try {
      await api.post(`/tickets/${id}/mark-duplicate`, {
        duplicateOfTicketId: parseInt(duplicateOfId, 10),
      });
      setDupModal(false);
      setSuccess('Ticket marked as duplicate');
      loadTicket();
    } catch (err) {
      setError(err.response?.data?.error || 'Ticket update failed');
    }
  };

  if (loading) return <Layout title="Ticket Details"><LoadingSpinner /></Layout>;
  if (!ticket) return <Layout title="Ticket Details"><Alert message={error || 'Ticket not found'} /></Layout>;

  const isStaff = user.role === 'SUPPORT' || user.role === 'MANAGER';
  const isEmployee = user.role === 'EMPLOYEE';

  const employeeStatuses = ticket.status === 'RESOLVED' ? ['CLOSED'] : [];
  const supportStatuses = {
    NEW: ['IN_PROGRESS'],
    IN_PROGRESS: ['WAITING_FOR_USER', 'RESOLVED'],
    WAITING_FOR_USER: ['IN_PROGRESS'],
  };
  const allowedStatuses = isEmployee
    ? employeeStatuses
    : user.role === 'MANAGER'
      ? STATUS_OPTIONS.map((s) => s.value)
      : [...(supportStatuses[ticket.status] || []), 'DUPLICATE'];

  return (
    <Layout title={`Ticket ${ticket.ticketNumber}`}>
      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} onClose={() => setSuccess('')} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold">{ticket.title}</h2>
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
            </div>
            <p className="whitespace-pre-wrap text-sm text-slate-700">{ticket.description}</p>
            {ticket.duplicateOf && (
              <p className="mt-3 text-sm text-purple-700">
                Duplicate of{' '}
                <Link to={`/tickets/${ticket.duplicateOf.id}`} className="font-medium underline">
                  {ticket.duplicateOf.ticketNumber}
                </Link>
              </p>
            )}
          </div>

          <div className="card">
            <h3 className="mb-4 font-semibold">Comments</h3>
            <div className="space-y-3">
              {ticket.comments?.length === 0 && (
                <p className="text-sm text-slate-500">No comments yet.</p>
              )}
              {ticket.comments?.map((c) => (
                <div key={c.id} className={`rounded-lg border p-3 ${c.isInternal ? 'border-purple-200 bg-purple-50' : 'border-slate-200'}`}>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{c.user.fullName}{c.isInternal ? ' · Internal' : ''}</span>
                    <span>{formatDate(c.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-sm">{c.comment}</p>
                </div>
              ))}
            </div>
            <form onSubmit={addComment} className="mt-4 space-y-2">
              <textarea
                className="input-field min-h-24"
                placeholder={ticket.status === 'WAITING_FOR_USER' && isEmployee ? 'Reply with the information support requested...' : 'Add a comment...'}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              {isStaff && (
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={isInternal} onChange={(e) => setIsInternal(e.target.checked)} />
                  Internal comment (hidden from employee)
                </label>
              )}
              <button type="submit" className="btn-primary">Post Comment</button>
            </form>
          </div>

          <div className="card">
            <h3 className="mb-4 font-semibold">Activity Timeline</h3>
            <div className="space-y-3">
              {ticket.activities?.map((a) => (
                <div key={a.id} className="flex gap-3 border-l-2 border-blue-200 pl-4">
                  <div>
                    <div className="text-sm font-medium">{a.action}</div>
                    <div className="text-xs text-slate-500">{a.user.fullName} · {formatDate(a.createdAt)}</div>
                    {a.details && <div className="text-xs text-slate-600">{a.details}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card space-y-2 text-sm">
            <div><span className="text-slate-500">Category:</span> {labelFor(CATEGORY_OPTIONS, ticket.category)}</div>
            <div><span className="text-slate-500">Created by:</span> {ticket.createdBy.fullName}</div>
            <div><span className="text-slate-500">Assigned to:</span> {ticket.assignedTo?.fullName || 'Unassigned'}</div>
            <div><span className="text-slate-500">Created:</span> {formatDate(ticket.createdAt)}</div>
            <div><span className="text-slate-500">Updated:</span> {formatDate(ticket.updatedAt)}</div>
            <div><span className="text-slate-500">Due date:</span> {formatDate(ticket.dueDate)}</div>
          </div>

          {isStaff && (
            <div className="card space-y-3">
              <h3 className="font-semibold">Actions</h3>
              {user.role === 'SUPPORT' && !ticket.assignedToId && (
                <button type="button" className="btn-primary w-full" onClick={() => assignTo(user.id)}>
                  Assign to Me
                </button>
              )}
              {user.role === 'MANAGER' && (
                <select
                  className="input-field"
                  value={ticket.assignedToId || ''}
                  onChange={(e) => assignTo(parseInt(e.target.value, 10))}
                >
                  <option value="">Assign to...</option>
                  {supportUsers.map((u) => (
                    <option key={u.id} value={u.id}>{u.fullName} ({u.role})</option>
                  ))}
                </select>
              )}
              {(user.role === 'SUPPORT' || user.role === 'MANAGER') && (
                <select
                  className="input-field"
                  value={ticket.priority}
                  onChange={(e) => updatePriority(e.target.value)}
                >
                  {PRIORITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              )}
              <div className="flex flex-wrap gap-2">
                {allowedStatuses.filter((s) => s !== ticket.status).map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="btn-secondary text-xs"
                    onClick={() => (s === 'DUPLICATE' ? setDupModal(true) : updateStatus(s))}
                  >
                    {s === 'DUPLICATE' ? 'Mark Duplicate' : labelFor(STATUS_OPTIONS, s)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {isEmployee && ticket.status === 'RESOLVED' && (
            <div className="card">
              <button type="button" className="btn-primary w-full" onClick={() => updateStatus('CLOSED')}>
                Accept & Close Ticket
              </button>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={dupModal}
        title="Link duplicate ticket"
        onClose={() => setDupModal(false)}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setDupModal(false)}>Cancel</button>
            <button type="button" className="btn-primary" onClick={markDuplicate}>Confirm</button>
          </>
        }
      >
        <label className="mb-1 block text-sm font-medium">Original ticket ID (numeric)</label>
        <input className="input-field" value={duplicateOfId} onChange={(e) => setDuplicateOfId(e.target.value)} placeholder="e.g. 2" />
      </Modal>
    </Layout>
  );
}
