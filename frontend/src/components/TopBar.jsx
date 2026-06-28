import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS } from '../utils/constants';

export default function TopBar({ title }) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex items-center justify-between px-4 py-4 md:px-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
          <p className="text-sm text-slate-500 md:hidden">HelpDesk Lite</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <div className="text-sm font-medium text-slate-800">{user?.fullName}</div>
            <div className="text-xs text-slate-500">{ROLE_LABELS[user?.role]}</div>
          </div>
          <button type="button" onClick={logout} className="btn-secondary text-xs">
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
