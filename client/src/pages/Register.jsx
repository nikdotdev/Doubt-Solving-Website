import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { register } from '../api/auth';

const SUBJECTS = ['DSA', 'DBMS', 'OS', 'CN', 'OOPS'];

export default function Register() {
  const { user, login: setAuth } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate(user.role === 'teacher' ? '/teacher' : '/dashboard', { replace: true });
  }, [user, navigate]);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    subjects: [],
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === 'role' && value === 'student') {
      setForm((prev) => ({ ...prev, subjects: [] }));
    }
  };

  const toggleSubject = (sub) => {
    setForm((prev) => ({
      ...prev,
      subjects: prev.subjects.includes(sub) ? prev.subjects.filter((s) => s !== sub) : [...prev.subjects, sub],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { name: form.name, email: form.email, password: form.password, role: form.role };
      if (form.role === 'teacher') payload.subjects = form.subjects;
      const { data } = await register(payload);
      setAuth(data.token, data.user);
      navigate(data.user.role === 'teacher' ? '/teacher' : '/dashboard');
    } catch (err) {
      if (!err.response) {
        setError('Cannot reach server. Make sure the backend is running (npm run dev in server folder) and try again.');
        return;
      }
      const msg = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg;
      setError(msg || `Registration failed (${err.response?.status || 'error'}).`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-primary-50 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary-700">Campus Doubt Solver</h1>
          <p className="text-slate-600 mt-1">Register with your college email</p>
        </div>
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>
            )}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">Name</label>
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                required
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@walchandsangli.ac.in"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                required
              />
              <p className="text-xs text-slate-500 mt-1">Only @walchandsangli.ac.in allowed</p>
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                minLength={6}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Role</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="role"
                    value="student"
                    checked={form.role === 'student'}
                    onChange={handleChange}
                    className="text-primary-600"
                  />
                  <span>Student</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="role"
                    value="teacher"
                    checked={form.role === 'teacher'}
                    onChange={handleChange}
                    className="text-primary-600"
                  />
                  <span>Teacher</span>
                </label>
              </div>
            </div>
            {form.role === 'teacher' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Subjects (select at least one)</label>
                <div className="flex flex-wrap gap-2">
                  {SUBJECTS.map((sub) => (
                    <label key={sub} className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.subjects.includes(sub)}
                        onChange={() => toggleSubject(sub)}
                        className="rounded text-primary-600"
                      />
                      <span className="text-sm">{sub}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
            <button
              type="submit"
              disabled={loading || (form.role === 'teacher' && form.subjects.length === 0)}
              className="w-full py-2.5 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {loading ? 'Creating account...' : 'Register'}
            </button>
          </form>
          <p className="text-center text-slate-600 text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-medium hover:underline">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
