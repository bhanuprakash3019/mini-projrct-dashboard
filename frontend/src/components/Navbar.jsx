import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Sun, Moon, LogOut, PlusCircle, LayoutDashboard, Briefcase } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleLogout = () => {
    logout();
    showToast('Logged out successfully', 'info');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <Briefcase size={22} />
        <span>TaskSphere</span>
      </Link>

      <div className="nav-links">
        {user ? (
          <>
            <Link 
              to="/" 
              className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </Link>
            <Link 
              to="/add-task" 
              className={`nav-item ${location.pathname === '/add-task' ? 'active' : ''}`}
            >
              <PlusCircle size={18} />
              <span>New Task</span>
            </Link>

            <span className="nav-item" style={{ cursor: 'default', color: 'var(--text-primary)', fontWeight: 600 }}>
              Hi, {user.username}
            </span>

            <button onClick={handleLogout} className="nav-btn-logout" title="Sign Out">
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </>
        ) : (
          <>
            {location.pathname !== '/login' && (
              <Link to="/login" className="nav-item">Login</Link>
            )}
            {location.pathname !== '/register' && (
              <Link to="/register" className="nav-item">Register</Link>
            )}
          </>
        )}

        <button 
          onClick={toggleTheme} 
          className="theme-toggle-btn" 
          aria-label="Toggle Dark/Light Mode"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
