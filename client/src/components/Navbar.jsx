import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  FilePlus2,
  History,
  LayoutDashboard,
  LogOut,
  UserCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
      isActive
        ? 'bg-maroon-700 text-white shadow-sm shadow-maroon-900/20'
        : 'text-[#4A3B32] hover:bg-[#F2E9D8] hover:text-maroon-800'
    }`;

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#E5D8C0] bg-[#FFFDF8]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
        {/* Brand */}
        <NavLink to="/dashboard" className="flex min-w-0 items-center gap-2.5 sm:gap-3 group">
          <div className="flex h-9 w-12 sm:h-11 sm:w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DFD1B8] bg-white p-1 shadow-sm transition-transform group-hover:scale-105">
            <img
              src="/dwarkesh-logo.png"
              alt="Dwarkesh Creation Logo"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0 leading-tight">
            <span className="block truncate font-serif text-base sm:text-lg font-bold tracking-tight text-maroon-800">
              Dwarkesh Creation
            </span>
            <span className="block truncate text-[10px] sm:text-[11px] font-medium tracking-wider uppercase text-[#7C6755]">
              Fancy Embroidery • Tax Invoice
            </span>
          </div>
        </NavLink>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-1.5 rounded-2xl bg-[#FAF6EE] p-1 border border-[#EAE0CC]">
          <NavLink to="/dashboard" className={navLinkClass}>
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </NavLink>
          <NavLink to="/create" className={navLinkClass}>
            <FilePlus2 className="h-4 w-4" />
            Create
          </NavLink>
          <NavLink to="/history" className={navLinkClass}>
            <History className="h-4 w-4" />
            History
          </NavLink>
        </nav>

        {/* User & Logout */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 rounded-xl border border-[#EAE0CC] bg-[#FAF6EE] px-3 py-1.5">
            <UserCircle2 className="h-4 w-4 text-maroon-700" />
            <div className="text-left leading-tight">
              <p className="text-xs font-bold text-[#2D241E]">{user?.name}</p>
              <p className="text-[10px] text-[#7C6755]">{user?.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5D8C0] bg-white px-3 py-2 text-xs font-semibold text-[#5C493E] transition hover:border-maroon-700/30 hover:bg-maroon-50 hover:text-maroon-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="grid grid-cols-3 gap-1.5 md:hidden border-t border-[#EFE5D2] bg-[#FAF6EE] px-2.5 py-1.5">
        <NavLink to="/dashboard" className={navLinkClass}>
          <LayoutDashboard className="h-3.5 w-3.5" />
          Dashboard
        </NavLink>
        <NavLink to="/create" className={navLinkClass}>
          <FilePlus2 className="h-3.5 w-3.5" />
          Create
        </NavLink>
        <NavLink to="/history" className={navLinkClass}>
          <History className="h-3.5 w-3.5" />
          History
        </NavLink>
      </div>
    </header>
  );
}
