import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useSidebar } from '../../context/SidebarContext';
import { USER_ROLES } from '../../config';

const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();
  const { isMinimized, toggleSidebar } = useSidebar();

  // Navigation items based on user roles
  const getNavigationItems = (userRole) => {
    switch (userRole) {
      case USER_ROLES.ADMIN:
        return [
          { 
            path: '/admin/dashboard', 
            icon: 'fas fa-tachometer-alt', 
            label: 'Dashboard' 
          },
          { 
            path: '/admin/users', 
            icon: 'fas fa-users', 
            label: 'User Management' 
          },
          { 
            path: '/admin/tests', 
            icon: 'fas fa-vial', 
            label: 'Test Management' 
          },
          { 
            path: '/admin/inventory', 
            icon: 'fas fa-boxes', 
            label: 'Inventory' 
          },
          {
            icon: 'fas fa-money-bill-wave',
            label: 'Payments',
            path: '/admin/payments',
          },
          {
            icon: 'fas fa-chart-line',
            label: 'Analytics',
            path: '/admin/analytics',
          },
          {
            icon: 'fas fa-undo',
            label: 'Refunds',
            path: '/admin/refunds',
          }
          // ,
          // { 
          //   path: '/admin/reports', 
          //   icon: 'fas fa-chart-bar', 
          //   label: 'Reports' 
          // },
          // { 
          //   path: '/admin/settings', 
          //   icon: 'fas fa-cog', 
          //   label: 'Settings' 
          // }
        ];

      case USER_ROLES.TECHNICIAN:
        return [
          { 
            path: '/technician/dashboard', 
            icon: 'fas fa-tachometer-alt', 
            label: 'Dashboard' 
          },
          { 
          path: '/technician/patients', 
          icon: 'fas fa-user-injured', 
          label: 'Patients Directory' 
          },
          { 
            path: '/technician/tests', 
            icon: 'fas fa-vial', 
            label: 'Test Handling' 
          }
        ];

      case USER_ROLES.PATIENT:
        return [
          { 
            path: '/patient/dashboard', 
            icon: 'fas fa-tachometer-alt', 
            label: 'Dashboard' 
          },
          {
            path: '/patient/payments',
            icon: 'fas fa-credit-card',
            label: 'Payments'
          }
        ];

      default:
        return [];
    }
  };

  // Get navigation items for current user, with fallback to empty array
  const navigationItems = user ? getNavigationItems(user.role) : [];

  // Check if current path is active
  const isActive = (path) => {
    return location.pathname === path;
  };

  // If no user, don't render sidebar
  if (!user) {
    return null;
  }

  return (
    <nav className={`sidebar ${isMinimized ? 'sidebar-minimized' : ''}`} style={{ 
      height: '100vh', 
      display: 'flex', 
      flexDirection: 'column',
      overflowX: 'hidden',
      overflowY: 'hidden'
    }}>
      <div className="sidebar-header p-3" style={{ flexShrink: 0, overflowX: 'hidden' }}>
        <div className="d-flex align-items-center justify-content-between">
          {!isMinimized && (
            <div className="logo-container">
              <img 
                src="/Logo (Light Mode).png" 
                alt="LIMS Logo" 
                className="sidebar-logo"
              />
              <small className="text-muted d-block mt-1">
                {user.role.charAt(0).toUpperCase() + user.role.slice(1).toLowerCase()} Portal
              </small>
            </div>
          )}
          <button
            onClick={toggleSidebar}
            className="btn btn-sm btn-outline-secondary toggle-btn"
            title={isMinimized ? 'Expand sidebar' : 'Minimize sidebar'}
          >
            <i className={`fas ${isMinimized ? 'fa-chevron-right' : 'fa-chevron-left'}`}></i>
          </button>
        </div>
        {isMinimized && (
          <div className="minimized-logo-container text-center mt-2">
            <img 
              src="/logo (No Text).png" 
              alt="LIMS Logo" 
              className="sidebar-logo-minimized"
            />
          </div>
        )}
      </div>

      <div className="sidebar-content flex-grow-1 d-flex flex-column" style={{ 
        minHeight: 0, 
        overflowX: 'hidden' 
      }}>
        <div className="flex-grow-1" style={{ 
          overflowY: 'auto',
          overflowX: 'hidden'
        }}>
          <ul className="nav flex-column">
            {navigationItems.length > 0 ? (
              navigationItems.map((item, index) => (
                <li key={index} className="nav-item">
                  <Link
                    to={item.path}
                    className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                    title={isMinimized ? item.label : ''}
                    style={{ 
                      whiteSpace: isMinimized ? 'nowrap' : 'normal',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                  >
                    <i className={`${item.icon} ${!isMinimized ? 'me-3' : ''}`} style={{ 
                      minWidth: isMinimized ? 'auto' : '1.2em',
                      textAlign: 'center'
                    }}></i>
                    {!isMinimized && item.label}
                  </Link>
                </li>
              ))
            ) : (
              <li className="nav-item">
                <div className="nav-link text-muted" title={isMinimized ? 'No navigation items available' : ''}>
                  <i className={`fas fa-exclamation-triangle ${!isMinimized ? 'me-2' : ''}`}></i>
                  {!isMinimized && 'No navigation items available'}
                </div>
              </li>
            )}
          </ul>
        </div>

        {/* Copyright Section - Sticks to bottom */}
        <div className="sidebar-copyright mt-auto" style={{ 
          flexShrink: 0,
          overflowX: 'hidden'
        }}>
          <div className={`text-center ${isMinimized ? 'px-0' : 'px-3'} py-2`} style={{ 
            overflowX: 'hidden',
            width: '100%'
          }}>
            <small className="text-muted" style={{ 
              fontSize: isMinimized ? '0.5rem' : '0.7rem', 
              lineHeight: '1.1',
              wordBreak: 'break-word',
              hyphens: 'auto',
              display: 'block'
            }}>
              {isMinimized ? (
                <div>
                  
                  <div>LIMS</div>
                </div>
              ) : (
                <>
                  LABORATORY<br />
                  INFORMATION MANAGEMENT SYSTEM
                </>
              )}
            </small>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Sidebar;