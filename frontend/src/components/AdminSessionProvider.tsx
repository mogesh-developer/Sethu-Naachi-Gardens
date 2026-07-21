import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function AdminSessionProvider({ children }: { children: React.ReactNode }) {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const adminSession = localStorage.getItem('admin-session');
    if (adminSession === 'active') {
      if (!isAdminLoggedIn) setIsAdminLoggedIn(true);
    } else {
      if (location.pathname.startsWith('/admin') && location.pathname !== '/admin') {
        navigate('/login?error=admin_required');
      }
    }
  }, [navigate, location.pathname, isAdminLoggedIn]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('admin-login') === 'success') {
      localStorage.setItem('admin-session', 'active');
      if (!isAdminLoggedIn) setIsAdminLoggedIn(true);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [isAdminLoggedIn]);

  return <>{children}</>;
}