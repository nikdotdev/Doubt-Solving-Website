import { Link } from 'react-router-dom';

const subjectColors = {
  DSA: 'bg-blue-100 text-blue-800',
  DBMS: 'bg-purple-100 text-purple-800',
  OS: 'bg-amber-100 text-amber-800',
  CN: 'bg-green-100 text-green-800',
  OOPS: 'bg-rose-100 text-rose-800',
};

export default function DoubtCard({ doubt }) {
  const subjectClass = subjectColors[doubt.subject] || 'bg-slate-100 text-slate-800';

  return (
    <Link
      to={`/doubt/${doubt._id}`}
      className="block bg-white rounded-xl border border-slate-200 p-5 hover:border-primary-300 hover:shadow-md transition"
    >
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${subjectClass}`}>
          {doubt.subject}
        </span>
        {doubt.resolved && (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
            Resolved
          </span>
        )}
        {!doubt.resolved && (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
            Unresolved
          </span>
        )}
      </div>
      <h3 className="font-semibold text-slate-800 mb-1 line-clamp-1">{doubt.title}</h3>
      <p className="text-slate-600 text-sm line-clamp-2 mb-3">{doubt.description}</p>
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>By {doubt.createdBy?.name}</span>
        <span>{doubt.comments?.length || 0} comments</span>
      </div>
    </Link>
  );
}
