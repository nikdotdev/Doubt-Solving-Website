import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout, isStudent } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to={isStudent ? '/dashboard' : '/teacher'} className="text-xl font-bold text-primary-600 hover:text-primary-700">
            Campus Doubt Solver
          </Link>
          <nav className="flex items-center gap-4">
            {isStudent && (
              <>
                <Link to="/dashboard" className="text-slate-600 hover:text-primary-600">Dashboard</Link>
                <Link to="/post" className="text-slate-600 hover:text-primary-600">Post Doubt</Link>
              </>
            )}
            {user?.role === 'teacher' && (
              <Link to="/teacher" className="text-slate-600 hover:text-primary-600">My Doubts</Link>
            )}
            <span className="text-slate-500 text-sm">{user?.name}</span>
            <span className={`px-2 py-0.5 rounded text-xs font-medium ${user?.role === 'teacher' ? 'bg-amber-100 text-amber-800' : 'bg-primary-100 text-primary-800'}`}>
              {user?.role === 'teacher' ? 'Teacher' : 'Student'}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="text-slate-600 hover:text-red-600 text-sm"
            >
              Logout
            </button>
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
