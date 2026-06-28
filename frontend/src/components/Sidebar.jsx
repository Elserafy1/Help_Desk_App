import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS } from '../utils/constants';

function NavItem({ to, end, children }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `block rounded-lg px-3 py-2 text-sm font-medium transition ${
          isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-sidebar-hover hover:text-white'
        }`
      }
    >
      {children}
    </NavLink>
  );
}

export default function Sidebar() {
  const { user } = useAuth();
  const role = user?.role;

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-sidebar text-white md:flex">
      <div className="border-b border-slate-700 px-5 py-5">
        <div className="text-lg font-bold">HelpDesk Lite</div>
        <div className="text-xs text-slate-400">Internal support workspace</div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {role === 'EMPLOYEE' && (
          <>
            <NavItem to="/employee/dashboard" end>Dashboard</NavItem>
            <NavItem to="/employee/create-ticket">Create Ticket</NavItem>
            <NavItem to="/employee/tickets">My Tickets</NavItem>
            <NavItem to="/faq">FAQ</NavItem>
          </>
        )}
        {role === 'SUPPORT' && (
          <>
            <NavItem to="/support/dashboard" end>Dashboard</NavItem>
            <NavItem to="/support/tickets">All Tickets</NavItem>
            <NavItem to="/faq/manage">FAQ Management</NavItem>
          </>
        )}
        {role === 'MANAGER' && (
          <>
            <NavItem to="/admin/dashboard" end>Dashboard</NavItem>
            <NavItem to="/admin/users">Users</NavItem>
            <NavItem to="/admin/create-support">Create Support Account</NavItem>
            <NavItem to="/admin/tickets">All Tickets</NavItem>
            <NavItem to="/faq/manage">FAQ Management</NavItem>
          </>
        )}
        <div className="my-3 border-t border-slate-700 pt-3">
          <NavItem to="/profile">Profile</NavItem>
          <NavItem to="/change-password">Change Password</NavItem>
        </div>
      </nav>
      <div className="border-t border-slate-700 px-5 py-4 text-xs text-slate-400">
        Signed in as {ROLE_LABELS[role]}
      </div>
    </aside>
  );
}
