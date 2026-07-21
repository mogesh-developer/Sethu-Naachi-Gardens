'use client';

import { LogOut } from 'lucide-react';

export default function AdminLogoutButton() {
  const handleLogout = () => {
    localStorage.removeItem('admin-session');
    window.location.href = '/login';
  };

  return (
    <button
      onClick={handleLogout}
      className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-red-500/20 to-rose-500/20 text-red-300 hover:text-red-200 rounded-lg hover:bg-red-500/30 transition-all duration-200 border border-red-500/30 hover:border-red-500/50 font-medium"
    >
      <LogOut className="w-4 h-4" />
      <span>Logout</span>
    </button>
  );
}