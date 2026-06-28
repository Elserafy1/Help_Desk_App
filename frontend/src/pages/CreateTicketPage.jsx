import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import Layout from '../components/Layout';
import Alert from '../components/Alert';
import Modal from '../components/Modal';
import { CATEGORY_OPTIONS, PRIORITY_OPTIONS } from '../utils/constants';

export default function CreateTicketPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'GENERAL_SUPPORT',
    priority: 'MEDIUM',
    dueDate: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [duplicates, setDuplicates] = useState([]);
  const [showDupModal, setShowDupModal] = useState(false);

  const submitTicket = async (forceCreate = false) => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const payload = { ...form, dueDate: form.dueDate || undefined, forceCreate };
      const res = await api.post('/tickets', payload);
      setSuccess(res.data.message || 'Ticket created successfully');
      setShowDupModal(false);
      setTimeout(() => navigate(`/tickets/${res.data.ticket.id}`), 800);
    } catch (err) {
      if (err.response?.status === 409) {
        setDuplicates(err.response.data.possibleDuplicates || []);
        setShowDupModal(true);
      } else {
        setError(err.response?.data?.error || 'Failed to create ticket');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitTicket(false);
  };

  return (
    <Layout title="Create Ticket">
      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} />
      <form onSubmit={handleSubmit} className="card max-w-2xl space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Title</label>
          <input className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Description</label>
          <textarea className="input-field min-h-32" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Category</label>
            <select className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Priority</label>
            <select className="input-field" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              {PRIORITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Due Date (optional)</label>
          <input type="date" className="input-field" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
        </div>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Request'}
        </button>
      </form>

      <Modal
        open={showDupModal}
        title="Possible duplicate detected"
        onClose={() => setShowDupModal(false)}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setShowDupModal(false)}>Cancel</button>
            <button type="button" className="btn-primary" onClick={() => submitTicket(true)} disabled={loading}>
              Continue creating new ticket
            </button>
          </>
        }
      >
        <Alert type="warning" message="You may already have a similar open ticket." />
        <div className="space-y-2">
          {duplicates.map((d) => (
            <div key={d.id} className="rounded-lg border p-3 text-sm">
              <Link to={`/tickets/${d.id}`} className="font-medium text-blue-600 hover:underline">{d.ticketNumber}</Link>
              <div>{d.title}</div>
            </div>
          ))}
        </div>
      </Modal>
    </Layout>
  );
}
