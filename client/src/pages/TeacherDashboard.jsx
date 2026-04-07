import { useState, useEffect } from 'react';
import { getDoubts } from '../api/doubts';
import DoubtCard from '../components/DoubtCard';
import { useAuth } from '../context/AuthContext';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [doubts, setDoubts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getDoubts()
      .then((res) => setDoubts(res.data.doubts))
      .catch(() => setError('Failed to load doubts.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Doubts (Your Subjects)</h1>
        <p className="text-slate-600 text-sm mt-1">
          Showing doubts for: {user?.subjects?.join(', ') || 'None'}
        </p>
      </div>
      {loading && (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-500" />
        </div>
      )}
      {error && (
        <div className="p-4 rounded-lg bg-red-50 text-red-700">{error}</div>
      )}
      {!loading && !error && doubts.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
          <p className="text-slate-600">No doubts in your assigned subjects yet.</p>
        </div>
      )}
      {!loading && !error && doubts.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
          {doubts.map((doubt) => (
            <DoubtCard key={doubt._id} doubt={doubt} />
          ))}
        </div>
      )}
    </div>
  );
}
