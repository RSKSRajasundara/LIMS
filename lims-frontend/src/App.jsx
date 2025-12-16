import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { UserProvider } from './context/UserContext';
import { NotificationProvider } from './context/NotificationContext';

// Route Components
import PrivateRoute from './routes/PrivateRoute';
import RoleRoute from './routes/RoleRoute';

// Layout Components
import AdminLayout from './layouts/AdminLayout';
import TechnicianLayout from './layouts/TechnicianLayout';
import PatientLayout from './layouts/PatientLayout';

// Page Components
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import NotFound from './pages/NotFound';

// Dashboard Components
import AdminDashboard from './pages/admin/Dashboard';
import TechnicianDashboard from './pages/technician/Dashboard';
import PatientDashboard from './pages/patient/Dashboard';

// Inventory Components
import InventoryList from './pages/admin/InventoryList';
import AddInventory from './pages/admin/AddInventory';

// Global Styles
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './styles/globals.css';

function App() {
  return (
    <Router>
      <NotificationProvider>
        <AuthProvider>
          <UserProvider>
            <div className="App">
              <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                
                {/* Protected Routes */}
                <Route path="/" element={
                  <PrivateRoute>
                    <Navigate to="/dashboard" replace />
                  </PrivateRoute>
                } />
                
                {/* Dashboard Routes */}
                <Route path="/dashboard" element={
                  <PrivateRoute>
                    <DashboardRouter />
                  </PrivateRoute>
                } />
                
                {/* Admin Routes */}
                <Route path="/admin/*" element={
                  <PrivateRoute>
                    <AdminLayout>
                      <Routes>
                        <Route path="dashboard" element={<AdminDashboard />} />
                        <Route path="users" element={<div>User Management - Coming Soon</div>} />
                        <Route path="patients" element={<div>Patient Management - Coming Soon</div>} />
                        <Route path="tests" element={<div>Test Management - Coming Soon</div>} />
                        <Route path="inventory" element={<InventoryList />} />
                        <Route path="inventory/add" element={<AddInventory />} />
                        <Route path="inventory/edit/:id" element={<AddInventory />} />
                        <Route path="schedule" element={<div>Staff Schedule - Coming Soon</div>} />
                        <Route path="reports" element={<div>Reports - Coming Soon</div>} />
                        <Route path="audit" element={<div>Audit Logs - Coming Soon</div>} />
                        <Route path="" element={<Navigate to="dashboard" replace />} />
                      </Routes>
                    </AdminLayout>
                  </PrivateRoute>
                } />
                
                {/* Technician Routes */}
                <Route path="/technician/*" element={
                  <RoleRoute allowedRoles={['TECHNICIAN']}>
                    <TechnicianLayout>
                      <Routes>
                        <Route path="dashboard" element={<TechnicianDashboard />} />
                        <Route path="patients" element={<div>Patient List - Coming Soon</div>} />
                        <Route path="tests" element={<div>Test Queue - Coming Soon</div>} />
                        <Route path="" element={<Navigate to="dashboard" replace />} />
                      </Routes>
                    </TechnicianLayout>
                  </RoleRoute>
                } />
                
                {/* Patient Routes */}
                <Route path="/patient/*" element={
                  <RoleRoute allowedRoles={['PATIENT']}>
                    <PatientLayout>
                      <Routes>
                        <Route path="dashboard" element={<PatientDashboard />} />
                        <Route path="tests" element={<div>My Tests - Coming Soon</div>} />
                        <Route path="results" element={<div>Test Results - Coming Soon</div>} />
                        <Route path="reports" element={<div>My Reports - Coming Soon</div>} />
                        <Route path="billing" element={<div>Billing - Coming Soon</div>} />
                        <Route path="profile" element={<div>My Profile - Coming Soon</div>} />
                        <Route path="" element={<Navigate to="dashboard" replace />} />
                      </Routes>
                    </PatientLayout>
                  </RoleRoute>
                } />
                
                {/* 404 Route */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </UserProvider>
        </AuthProvider>
      </NotificationProvider>
    </Router>
  );
}

// Dashboard Router Component to redirect based on user role
const DashboardRouter = () => {
  // This would use the auth context to get user role
  // For now, we'll create a placeholder
  const userRole = 'ADMIN'; // This should come from useAuth()
  
  switch (userRole) {
    case 'ADMIN':
      return <Navigate to="/admin/dashboard" replace />;
    case 'TECHNICIAN':
      return <Navigate to="/technician/dashboard" replace />;
    case 'PATIENT':
      return <Navigate to="/patient/dashboard" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
};

export default App;