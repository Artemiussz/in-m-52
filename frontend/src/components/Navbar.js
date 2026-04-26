import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/dashboard" className="navbar-brand">
          Forum Analytics
        </Link>
        
        {isAuthenticated && (
          <div className="navbar-menu">
            <Link to="/dashboard" className="navbar-link">
              Головна
            </Link>
            <Link to="/posts" className="navbar-link">
              Пости
            </Link>
            <Link to="/users" className="navbar-link">
              Користувачі
            </Link>
            <Link to="/analytics" className="navbar-link">
              Аналітика
            </Link>
            <Link to="/ai-detection" className="navbar-link">
              Перевірка на ШІ
            </Link>
            {user && (
              <div className="navbar-user">
                <span className="navbar-username">{user.username}</span>
                <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                  Вийти
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;


