import React from 'react';
import { useLocation } from 'react-router-dom';
import Layout from '../components/layout/Layout';

const AdminLayout = ({ children }) => {
  const location = useLocation();
  
  console.log('🔵 AdminLayout rendering, current path:', location.pathname);
  
  // Dynamic title based on current route
  const getPageTitle = () => {
    const path = location.pathname;
    
    if (path.includes('/dashboard')) return 'Admin Dashboard';
    if (path.includes('/users')) return 'User Management';
    if (path.includes('/inventory')) return 'Inventory Management';
    if (path.includes('/tests')) return 'Test Management';
    if (path.includes('/reports')) return 'Reports & Analytics';
    if (path.includes('/settings')) return 'System Settings';
    
    return 'Admin Portal';
  };

  return (
    <Layout title={getPageTitle()} showSidebar={true} showFooter={false}>
      {children}
    </Layout>
  );
};

export default AdminLayout;