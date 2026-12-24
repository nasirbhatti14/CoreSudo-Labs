import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Users,
  CheckSquare,
  Send,
  Award,
  LogOut,
  Menu,
  X,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const ADMIN_NAV = [
  { to: '/admin/applications', label: 'Applications', icon: FileText },
  { to: '/admin/interns', label: 'Interns', icon: Users },
  { to: '/admin/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/admin/submissions', label: 'Submissions', icon: Send },
  { to: '/admin/certificates', label: 'Certificates', icon: Award },
];

const INTERN_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tasks', label: 'My Tasks', icon: CheckSquare },
  { to: '/certificate', label: 'Certificate', icon: Award },
];

export function Layout({ children }) {
  const { profile, isAdmin, signOutUser } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = isAdmin ? ADMIN_NAV : INTERN_NAV;

  const handleSignOut = async () => {
    await signOutUser();
    navigate('/login', { replace: true });
  };

  const initials = (profile?.fullName || profile?.email || 'U')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#0a1c2c] text-slate-100">
      {/* Brand */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#0f4c4c] flex items-center justify-center border border-teal-500/40">
            <GraduationCap className="w-5 h-5 text-teal-200" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <div className="font-bold text-sm tracking-tight text-white">CoreSudo Labs</div>
            <div className="text-[11px] font-medium text-teal-300">LMS Portal</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Role label */}
      <div className="px-5 pt-5 pb-2">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
          {isAdmin ? 'Admin Console' : 'Intern Workspace'}
        </span>
      </div>

      {/* Links */}
      <nav aria-label="Sidebar navigation" className="flex-1 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#0f4c4c] text-white shadow-xs'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Profile Footer */}
      <div className="p-4 border-t border-white/10 space-y-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-teal-900 border border-teal-600/50 flex items-center justify-center text-xs font-bold text-teal-100 shrink-0">
            {initials || 'CS'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-white truncate">
              {profile?.fullName || profile?.email}
            </div>
            <div className="text-xs text-slate-400 truncate">
              {isAdmin ? 'Admin / Mentor' : profile?.internId || profile?.track || 'Intern'}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-slate-200 bg-white/5 hover:bg-white/15 border border-white/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 max-w-[80vw] h-full shadow-2xl">{SidebarContent}</div>
          <div
            className="flex-1 bg-slate-950/60"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar (mobile hamburger + subtle header) */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between h-16 px-4 bg-[#0a1c2c] text-white border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0f4c4c] flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-teal-200" aria-hidden="true" />
            </div>
            <span className="font-bold text-sm tracking-tight">CoreSudo Labs LMS</span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg text-slate-200 hover:bg-white/10"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
