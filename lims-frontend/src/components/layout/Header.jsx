import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../context/NotificationContext';
import { 
  Notifications, 
  NotificationsActive,
  Person,
  KeyboardArrowDown,
  KeyboardArrowUp,
  Settings,
  AccountCircle,
  ExitToApp
} from '@mui/icons-material';

const Header = ({ title }) => {
  const { user, logout } = useAuth();
  const { notifications } = useNotification();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleLogout = () => {
    logout();
    setIsDropdownOpen(false);
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="header">
      <div className="header-content">
        {/* Left Side - Title */}
        <div className="header-left">
          <h4 className="header-title mb-0">{title || 'LIMS Dashboard'}</h4>
        </div>
        
        {/* Right Side - User Actions */}
        <div className="header-actions d-flex align-items-center gap-3">
          {/* Notification Bell - Disabled */}
          {/*
          <div className="position-relative">
            <button 
              className="btn btn-outline-primary btn-sm rounded-circle d-flex align-items-center justify-content-center"
              style={{ width: '40px', height: '40px' }}
              title="Notifications"
            >
              {notifications && notifications.length > 0 ? (
                <NotificationsActive style={{ fontSize: '1.2rem' }} />
              ) : (
                <Notifications style={{ fontSize: '1.2rem' }} />
              )}
              {notifications && notifications.length > 0 && (
                <span 
                  className="position-absolute translate-middle badge rounded-pill bg-danger"
                  style={{ 
                    top: '0px', 
                    left: '100%', 
                    fontSize: '0.65rem',
                    minWidth: '18px',
                    height: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {notifications.length > 99 ? '99+' : notifications.length}
                </span>
              )}
            </button>
          </div>
          */}

          {/* User Dropdown */}
          <div className="position-relative" ref={dropdownRef}>
            <button
              className="btn btn-primary d-flex align-items-center"
              type="button"
              onClick={toggleDropdown}
              style={{ padding: '0.5rem 1rem' }}
            >
              <Person style={{ fontSize: '1.1rem', marginRight: '0.5rem' }} />
              <span className="d-none d-md-inline me-2">
                {user?.firstName} {user?.lastName}
              </span>
              {isDropdownOpen ? (
                <KeyboardArrowUp style={{ fontSize: '1rem', marginLeft: '0.25rem' }} />
              ) : (
                <KeyboardArrowDown style={{ fontSize: '1rem', marginLeft: '0.25rem' }} />
              )}
            </button>
            
            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div 
                className="card position-absolute shadow-lg"
                style={{ 
                  right: 0, 
                  top: 'calc(100% + 0.5rem)', 
                  minWidth: '250px',
                  zIndex: 1050,
                  border: '1px solid var(--bs-border-color)'
                }}
              >
                <div className="card-body p-0">
                  {/* User Info */}
                  <div className="p-3 bg-light border-bottom">
                    <div className="fw-bold text-primary mb-1">
                      {user?.firstName} {user?.lastName}
                    </div>
                    <small className="text-muted d-block mb-2">{user?.email}</small>
                    <span className={`badge ${
                      user?.role === 'ADMIN' ? 'bg-danger' : 
                      user?.role === 'TECHNICIAN' ? 'bg-warning text-dark' : 
                      'bg-info'
                    }`}>
                      {user?.role}
                    </span>
                  </div>
                  
                  {/* Menu Items */}
                  <div className="py-2">
                    {/* Profile Settings - Disabled */}
                    {/*
                    <button 
                      className="btn btn-ghost w-100 text-start px-3 py-2 border-0 rounded-0 d-flex align-items-center"
                      onClick={() => setIsDropdownOpen(false)}
                      style={{ 
                        backgroundColor: 'transparent',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--bs-light)'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                    >
                      <AccountCircle style={{ fontSize: '1rem', marginRight: '0.5rem' }} />
                      Profile Settings
                    </button>
                    */}
                    
                    {/* Preferences - Disabled */}
                    {/*
                    <button 
                      className="btn btn-ghost w-100 text-start px-3 py-2 border-0 rounded-0 d-flex align-items-center"
                      onClick={() => setIsDropdownOpen(false)}
                      style={{ 
                        backgroundColor: 'transparent',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--bs-light)'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                    >
                      <Settings style={{ fontSize: '1rem', marginRight: '0.5rem' }} />
                      Preferences
                    </button>
                    */}
                    
                    <hr className="my-1" />

                    
                    <button 
                      className="btn btn-ghost w-100 text-start px-3 py-2 border-0 rounded-0 text-danger d-flex align-items-center"
                      onClick={handleLogout}
                      style={{ 
                        backgroundColor: 'transparent',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--bs-light)'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                    >
                      <ExitToApp style={{ fontSize: '1rem', marginRight: '0.5rem' }} />
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;