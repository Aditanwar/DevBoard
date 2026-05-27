import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Calendar, Bell } from 'lucide-react';

const Navbar = ({ title }) => {
  const { user } = useAuth();
  
  // Format current date
  const getFormattedDate = () => {
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    return new Date().toLocaleDateString('en-US', options);
  };

  return (
    <header className="h-16 border-b border-zinc-900 bg-zinc-950/40 backdrop-blur-md px-8 flex items-center justify-between flex-shrink-0 z-10">
      {/* Title / Breadcrumbs */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-400 font-sans tracking-wide uppercase">
          Workspace
        </h2>
        <h1 className="text-xl font-extrabold text-zinc-100 tracking-tight font-sans">
          {title || 'Dashboard'}
        </h1>
      </div>

      {/* Utilities */}
      <div className="flex items-center space-x-6">
        {/* Date Display */}
        <div className="hidden md:flex items-center space-x-2 text-xs font-semibold text-zinc-500 bg-zinc-900/60 px-3 py-1.5 rounded-full border border-zinc-900">
          <Calendar size={14} className="text-primary" />
          <span>{getFormattedDate()}</span>
        </div>

        {/* Hello Greeting */}
        <div className="flex items-center space-x-3">
          <span className="text-sm text-zinc-400 font-medium hidden sm:inline">
            Welcome back, <span className="text-zinc-200 font-semibold">{user?.name}</span>
          </span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
