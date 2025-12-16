import React from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';
import { useSidebar } from '../../context/SidebarContext';

const Layout = ({ children, title, showSidebar = true, showFooter = false }) => {
  const { isMinimized } = useSidebar();

  return (
    <div className="layout-container">
      {/* Sidebar */}
      {showSidebar && (
        <div className="sidebar-container">
          <Sidebar />
        </div>
      )}
      
      {/* Main Content Area */}
      <div className={`main-content ${isMinimized ? 'sidebar-minimized' : ''}`}>
        {/* Header - Make sure title is passed properly */}
        <Header title={title} />
        
        {/* Main Content */}
        <main className="content-wrapper">
          {children}
        </main>
        
        {/* Footer (optional) */}
        {showFooter && <Footer />}
      </div>
    </div>
  );
};

export default Layout;