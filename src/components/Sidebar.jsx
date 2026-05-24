import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  GraduationCap, 
  FileSpreadsheet, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  School
} from 'lucide-react';

export default function Sidebar() {
  const { logout, admin } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Students', path: '/students', icon: Users },
    { name: 'Courses', path: '/courses', icon: BookOpen },
    { name: 'Grade Entry', path: '/grades', icon: GraduationCap },
    { name: 'Results & Reports', path: '/results', icon: FileSpreadsheet },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleSidebar = () => setIsOpen(!isOpen);

  return (
    <>
      {/* Mobile Header / Hamburger Menu */}
      <div className="md:hidden flex items-center justify-between p-4 bg-slate-900 border-b border-slate-800 text-slate-100 sticky top-0 z-40">
        <div className="flex items-center space-x-2">
          <School className="h-6 w-6 text-violet-500" />
          <span className="font-bold text-lg text-glow">SMS Admin</span>
        </div>
        <button 
          onClick={toggleSidebar}
          className="p-2 rounded-lg hover:bg-slate-800 transition-colors focus:outline-none"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Backdrop for Mobile Drawer */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 md:sticky md:z-10
        flex flex-col w-72 bg-slate-950/80 border-r border-slate-900/80 p-6
        transform transition-transform duration-300 ease-in-out backdrop-blur-xl
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {/* Brand / Logo */}
        <div className="flex items-center space-x-3 mb-8 px-2">
          <div className="p-2.5 bg-violet-600/10 border border-violet-500/30 rounded-xl">
            <School className="h-6 w-6 text-violet-500" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight tracking-wide text-glow">
              Database System
            </h1>
            <p className="text-xs text-slate-500 font-semibold tracking-wider uppercase">
              Student Management
            </p>
          </div>
        </div>

        {/* Current User Info */}
        <div className="mb-6 p-4 rounded-xl bg-slate-900/40 border border-slate-800/40 flex items-center space-x-3">
          <div className="h-10 w-10 rounded-full bg-violet-600 flex items-center justify-center font-bold text-white text-glow shadow-[0_0_15px_rgba(139,92,246,0.3)]">
            {admin?.name?.charAt(0) || 'A'}
          </div>
          <div className="overflow-hidden">
            <h4 className="font-semibold text-sm truncate">{admin?.name || 'Administrator'}</h4>
            <p className="text-xs text-slate-500 truncate">{admin?.email || 'admin@school.com'}</p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) => `
                  flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300
                  ${isActive 
                    ? 'bg-violet-600/15 text-violet-400 border-l-4 border-violet-500 shadow-[inset_0_0_10px_rgba(139,92,246,0.05)]' 
                    : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'
                  }
                `}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Logout Footer */}
        <div className="pt-6 border-t border-slate-900">
          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all duration-300 cursor-pointer"
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
