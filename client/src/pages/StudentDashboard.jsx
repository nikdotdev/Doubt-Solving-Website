import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDoubts } from '../api/doubts';
import DoubtCard from '../components/DoubtCard';

export default function StudentDashboard() {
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
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">All Doubts</h1>
        <Link
          to="/post"
          className="px-4 py-2 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 transition"
        >
          Post Doubt
        </Link>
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
          <p className="text-slate-600 mb-4">No doubts yet. Be the first to post!</p>
          <Link to="/post" className="text-primary-600 font-medium hover:underline">Post a doubt</Link>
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
