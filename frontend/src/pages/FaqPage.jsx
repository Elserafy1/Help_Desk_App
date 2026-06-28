import { useEffect, useState } from 'react';
import api from '../api/client';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { formatDate } from '../utils/constants';

export default function FaqPage({ manage = false }) {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [form, setForm] = useState({ question: '', answer: '', category: 'General Support' });
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const loadFaqs = () => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (category) params.category = category;
    api.get('/faqs', { params }).then((res) => setFaqs(res.data.faqs)).finally(() => setLoading(false));
  };

  useEffect(() => {
    loadFaqs();
  }, [search, category]);

  const saveFaq = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.put(`/faqs/${editingId}`, form);
    } else {
      await api.post('/faqs', form);
    }
    setForm({ question: '', answer: '', category: 'General Support' });
    setEditingId(null);
    loadFaqs();
  };

  const startEdit = (faq) => {
    setEditingId(faq.id);
    setForm({ question: faq.question, answer: faq.answer, category: faq.category });
  };

  const deleteFaq = async () => {
    if (!deleteId) return;
    await api.delete(`/faqs/${deleteId}`);
    setDeleteId(null);
    loadFaqs();
  };

  const categories = [...new Set(faqs.map((f) => f.category))];

  return (
    <Layout title={manage ? 'FAQ Management' : 'FAQ / Self-Service'}>
      <div className="mb-4 flex flex-wrap gap-3">
        <input
          className="input-field max-w-md flex-1"
          placeholder="Search questions and answers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="input-field max-w-xs" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {manage && (
        <form onSubmit={saveFaq} className="card mb-6 space-y-3">
          <h3 className="font-semibold">{editingId ? 'Edit FAQ' : 'Add FAQ Item'}</h3>
          <input className="input-field" placeholder="Question" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} required />
          <textarea className="input-field min-h-24" placeholder="Answer" value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} required />
          <input className="input-field" placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
          <div className="flex gap-2">
            <button type="submit" className="btn-primary">{editingId ? 'Update' : 'Add FAQ'}</button>
            {editingId && (
              <button type="button" className="btn-secondary" onClick={() => { setEditingId(null); setForm({ question: '', answer: '', category: 'General Support' }); }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : faqs.length === 0 ? (
        <EmptyState title="No FAQ items found" description="Try a different search or category." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {faqs.map((faq) => (
            <div key={faq.id} className="card">
              <div className="mb-2 flex items-start justify-between gap-2">
                <h3 className="font-semibold text-slate-900">{faq.question}</h3>
                <span className="rounded-full bg-teal-100 px-2 py-0.5 text-xs text-teal-800">{faq.category}</span>
              </div>
              <p className="text-sm text-slate-600">{faq.answer}</p>
              <div className="mt-3 text-xs text-slate-400">
                Updated {formatDate(faq.updatedAt)}
              </div>
              {manage && (
                <div className="mt-3 flex gap-2">
                  <button type="button" className="btn-secondary text-xs" onClick={() => startEdit(faq)}>Edit</button>
                  <button type="button" className="btn-danger text-xs" onClick={() => setDeleteId(faq.id)}>Delete</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="card max-w-md">
            <h3 className="font-semibold">Delete FAQ item?</h3>
            <p className="mt-2 text-sm text-slate-600">This action cannot be undone.</p>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" className="btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
              <button type="button" className="btn-danger" onClick={deleteFaq}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
