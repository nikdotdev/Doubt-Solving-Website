import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getDoubtById, addComment, markResolved } from '../api/doubts';
import { useAuth } from '../context/AuthContext';

const subjectColors = {
  DSA: 'bg-blue-100 text-blue-800',
  DBMS: 'bg-purple-100 text-purple-800',
  OS: 'bg-amber-100 text-amber-800',
  CN: 'bg-green-100 text-green-800',
  OOPS: 'bg-rose-100 text-rose-800',
};

export default function ViewDoubt() {
  const { id } = useParams();
  const { user, isTeacher } = useAuth();
  const [doubt, setDoubt] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [isOfficialAnswer, setIsOfficialAnswer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resolving, setResolving] = useState(false);

  const userId = user?.id || user?._id;
  const canResolve = doubt && (doubt.createdBy?._id === userId || (isTeacher && user?.subjects?.includes(doubt.subject)));
  const canMarkOfficial = isTeacher && doubt && user?.subjects?.includes(doubt.subject);

  useEffect(() => {
    getDoubtById(id)
      .then((res) => setDoubt(res.data.doubt))
      .catch(() => setError('Doubt not found or access denied.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const { data } = await addComment(id, {
        text: commentText.trim(),
        isOfficialAnswer: canMarkOfficial && isOfficialAnswer,
      });
      setDoubt((prev) => ({
        ...prev,
        comments: [...(prev?.comments || []), data.comment],
      }));
      setCommentText('');
      setIsOfficialAnswer(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add comment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResolve = async () => {
    setResolving(true);
    setError('');
    try {
      const { data } = await markResolved(id);
      setDoubt(data.doubt);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to mark as resolved.');
    } finally {
      setResolving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-500" />
      </div>
    );
  }

  if (error && !doubt) {
    return (
      <div className="p-4 rounded-lg bg-red-50 text-red-700">{error}</div>
    );
  }

  if (!doubt) return null;

  const subjectClass = subjectColors[doubt.subject] || 'bg-slate-100 text-slate-800';

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${subjectClass}`}>
              {doubt.subject}
            </span>
            {doubt.resolved ? (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                Resolved
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                Unresolved
              </span>
            )}
          </div>
          <h1 className="text-xl font-bold text-slate-800 mb-2">{doubt.title}</h1>
          <p className="text-slate-600 whitespace-pre-wrap">{doubt.description}</p>
          <div className="mt-4 flex items-center justify-between flex-wrap gap-2">
            <span className="text-sm text-slate-500">
              Posted by {doubt.createdBy?.name} {doubt.resolvedBy && `· Resolved by ${doubt.resolvedBy?.name}`}
            </span>
            {!doubt.resolved && canResolve && (
              <button
                type="button"
                onClick={handleResolve}
                disabled={resolving}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
              >
                {resolving ? 'Marking...' : 'Mark as Resolved'}
              </button>
            )}
          </div>
        </div>

        <div className="p-6">
          <h2 className="font-semibold text-slate-800 mb-4">Comments ({doubt.comments?.length || 0})</h2>

          {doubt.comments?.length > 0 ? (
            <ul className="space-y-4 mb-6">
              {doubt.comments.map((c) => (
                <li
                  key={c._id}
                  className={`p-4 rounded-lg border ${c.isOfficialAnswer ? 'border-amber-300 bg-amber-50' : 'border-slate-200 bg-slate-50'}`}
                >
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="font-medium text-slate-800">{c.commentedBy?.name}</span>
                    <span className={`px-2 py-0.5 rounded text-xs ${c.role === 'teacher' ? 'bg-amber-100 text-amber-800' : 'bg-primary-100 text-primary-800'}`}>
                      {c.role === 'teacher' ? 'Teacher' : 'Student'}
                    </span>
                    {c.isOfficialAnswer && (
                      <span className="px-2 py-0.5 rounded text-xs bg-emerald-100 text-emerald-800 font-medium">
                        Official Answer
                      </span>
                    )}
                    <span className="text-xs text-slate-500 ml-auto">
                      {new Date(c.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-slate-700 whitespace-pre-wrap">{c.text}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-500 text-sm mb-6">No comments yet.</p>
          )}

          <form onSubmit={handleAddComment} className="space-y-3">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>
            )}
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment or answer..."
              rows={3}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none resize-none"
            />
            {canMarkOfficial && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isOfficialAnswer}
                  onChange={(e) => setIsOfficialAnswer(e.target.checked)}
                  className="rounded text-primary-600"
                />
                <span className="text-sm text-slate-700">Mark as official answer</span>
              </label>
            )}
            <button
              type="submit"
              disabled={submitting || !commentText.trim()}
              className="px-4 py-2 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 disabled:opacity-50 transition"
            >
              {submitting ? 'Posting...' : 'Post Comment'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
