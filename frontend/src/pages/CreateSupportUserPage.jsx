import { useState } from 'react';
import api from '../api/client';
import Layout from '../components/Layout';
import Alert from '../components/Alert';

export default function CreateSupportUserPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    department: 'IT Support',
    phone: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await api.post('/admin/support-users', form);
      setSuccess(`Support account created for ${res.data.user.email}`);
      setForm({ fullName: '', email: '', password: '', department: 'IT Support', phone: '' });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create support account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Create Support Account">
      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} onClose={() => setSuccess('')} />
      <form onSubmit={handleSubmit} className="card max-w-lg space-y-4">
        <p className="text-sm text-slate-600">
          Only managers can create support staff accounts. These emails are reserved and cannot be used for employee self-signup.
        </p>
        {[
          ['fullName', 'Full Name'],
          ['email', 'Email'],
          ['password', 'Temporary Password'],
          ['department', 'Department'],
          ['phone', 'Phone'],
        ].map(([key, label]) => (
          <div key={key}>
            <label className="mb-1 block text-sm font-medium">{label}</label>
            <input
              type={key === 'password' ? 'password' : key === 'email' ? 'email' : 'text'}
              className="input-field"
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              required={key !== 'phone'}
            />
          </div>
        ))}
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Creating...' : 'Create Support Account'}
        </button>
      </form>
    </Layout>
  );
}
