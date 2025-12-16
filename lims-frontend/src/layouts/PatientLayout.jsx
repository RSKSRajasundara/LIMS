import React from 'react';
import { useLocation } from 'react-router-dom';
import Layout from '../components/layout/Layout';

const PatientLayout = ({ children }) => {
  const location = useLocation();
  
  // Dynamic title based on current route
  const getPageTitle = () => {
    const path = location.pathname;
    
    if (path.includes('/dashboard')) return 'Patient Portal';
    if (path.includes('/tests')) return 'My Tests';
    if (path.includes('/results')) return 'Test Results';
    if (path.includes('/appointments')) return 'My Appointments';
    if (path.includes('/profile')) return 'My Profile';
    
    return 'Patient Portal';
  };

  return (
    <Layout title={getPageTitle()} showSidebar={true} showFooter={true}>
      {children}
    </Layout>
  );
};

export default PatientLayout;