import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';
import { dashboardPath } from '../utils/constants';

export default function SignupPage() {
  const { signup, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    department: '',
    phone: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={dashboardPath(user.role)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const created = await signup(form);
      navigate(dashboardPath(created.role));
    } catch (err) {
      setError(err.response?.data?.error || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-8">
      <div className="card w-full max-w-md">
        <h1 className="text-2xl font-bold text-slate-900">Create employee account</h1>
        <p className="mt-1 text-sm text-slate-500">Support and admin accounts are created internally.</p>
        <Alert message={error} onClose={() => setError('')} />
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {[
            ['fullName', 'Full Name', 'text'],
            ['email', 'Email', 'email'],
            ['password', 'Password', 'password'],
            ['department', 'Department', 'text'],
            ['phone', 'Phone Number', 'text'],
          ].map(([key, label, type]) => (
            <div key={key}>
              <label className="mb-1 block text-sm font-medium">{label}</label>
              <input
                type={type}
                className="input-field"
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                required={key === 'fullName' || key === 'email' || key === 'password'}
              />
            </div>
          ))}
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-500">
          Already have an account? <Link to="/login" className="text-blue-600 hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
}
