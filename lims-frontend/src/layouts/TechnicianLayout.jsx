import React from 'react';
import { useLocation } from 'react-router-dom';
import Layout from '../components/layout/Layout';

const TechnicianLayout = ({ children }) => {
  const location = useLocation();
  
  // Dynamic title based on current route
  const getPageTitle = () => {
    const path = location.pathname;
    
    if (path.includes('/dashboard')) return 'Technician Dashboard';
    if (path.includes('/patients')) return 'Patients Directory';
    if (path.includes('/TestsHandeling')) return 'Tests Handeling';
    if (path.includes('/results')) return 'Test Results';
    if (path.includes('/profile')) return 'My Profile';
    
    return 'Technician Portal';
  };

  return (
    <Layout title={getPageTitle()} showSidebar={true} showFooter={false}>
      {children}
    </Layout>
  );
};

export default TechnicianLayout;