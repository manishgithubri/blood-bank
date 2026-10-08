import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  HeartHandshake,
  FileText,
  Boxes,
  Building2,
  Gift,
  History,
  UserCheck,
  Search,
  PlusCircle,
  ToggleLeft,
  CalendarCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user, isAdmin, isDonor, isReceiver } = useAuth();

  const adminNav = [
    { label: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Users', path: '/admin/users', icon: Users },
    { label: 'Donors', path: '/admin/donors', icon: HeartHandshake },
    { label: 'Blood Requests', path: '/admin/requests', icon: FileText },
    { label: 'Blood Inventory', path: '/admin/inventory', icon: Boxes },
    { label: 'Hospitals', path: '/admin/hospitals', icon: Building2 },
    { label: 'Donations', path: '/admin/donations', icon: Gift },
    { label: 'Audit History', path: '/admin/history', icon: History },
  ];

  const donorNav = [
    { label: 'Dashboard', path: '/donor/dashboard', icon: LayoutDashboard },
    { label: 'My Profile', path: '/donor/profile', icon: UserCheck },
    { label: 'Urgent Requests', path: '/donor/requests', icon: FileText },
    { label: 'My Donations', path: '/donor/donations', icon: Gift },
    { label: 'Availability', path: '/donor/availability', icon: ToggleLeft },
  ];

  const receiverNav = [
    { label: 'Dashboard', path: '/receiver/dashboard', icon: LayoutDashboard },
    { label: 'Create Blood Request', path: '/receiver/create-request', icon: PlusCircle },
    { label: 'My Requests', path: '/receiver/my-requests', icon: FileText },
    { label: 'Find Blood & Donors', path: '/receiver/find-blood', icon: Search },
  ];

  let links = [];
  let roleTitle = 'User Portal';

  if (isAdmin) {
    links = adminNav;
    roleTitle = 'Admin Console';
  } else if (isDonor) {
    links = donorNav;
    roleTitle = 'Donor Portal';
  } else if (isReceiver) {
    links = receiverNav;
    roleTitle = 'Patient / Receiver';
  }

  return (
    <aside className="w-64 bg-white border-r border-slate-100 flex flex-col shrink-0 min-h-[calc(100vh-4rem)]">
      <div className="p-4 border-b border-slate-100">
        <span className="text-[11px] uppercase font-bold tracking-wider text-slate-400">
          Navigation
        </span>
        <h3 className="text-sm font-bold text-slate-900 mt-0.5">{roleTitle}</h3>
      </div>

      <nav className="p-3 space-y-1 flex-1">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-rose-50 text-rose-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-500 to-rose-700 text-white font-bold flex items-center justify-center text-sm shadow-xs">
            {user?.name ? user.name[0].toUpperCase() : 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-900 truncate">{user?.name}</p>
            <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
