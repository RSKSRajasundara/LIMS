import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { UserProvider } from './context/UserContext';
import { NotificationProvider } from './context/NotificationContext';
import { SidebarProvider } from './context/SidebarContext';
import { USER_ROLES, APP_CONFIG } from './config';
import { useAuth } from './hooks/useAuth';

// Import route components
import ProtectedRoute from './routes/ProtectedRoute';

// Import layouts
import AdminLayout from './layouts/AdminLayout';
import TechnicianLayout from './layouts/TechnicianLayout';
import PatientLayout from './layouts/PatientLayout';

// Import auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Import pages
import AdminDashboard from './pages/admin/Dashboard';
import UserManagement from './pages/admin/UserManagement';
import TestManagement from './pages/admin/TestManagement'; // Add this import
import TechnicianDashboard from './pages/technician/Dashboard';
import PatientManagement from './pages/technician/PatientManagement'; // Add this import
import TestsHandling from './pages/technician/TestsHandling'; // Add this import
import PatientDashboard from './pages/patient/Dashboard';
import PaymentHistory from './pages/patient/PaymentHistory';
import NotFound from './pages/NotFound';

// Import additional admin pages
import PaymentManagement from './pages/admin/PaymentManagement';
import PaymentAnalytics from './pages/admin/PaymentAnalytics';
import RefundManagement from './pages/admin/RefundManagement';
import InventoryList from './pages/admin/InventoryList';
import AddInventory from './pages/admin/AddInventory';
import ViewInventory from './pages/admin/ViewInventory';

// Import Bootstrap CSS
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/globals.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <UserProvider>
          <NotificationProvider>
            <SidebarProvider>
              <div className="App">
                <Routes>
                  {/* Public Routes */}
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  
                  {/* Protected Routes - Admin */}
                  <Route 
                    path="/admin/dashboard" 
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                        <AdminLayout>
                          <AdminDashboard />
                        </AdminLayout>
                      </ProtectedRoute>
                    } 
                  />

                  {/* Add UserManagement route */}
                  <Route 
                    path="/admin/users" 
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                        <AdminLayout>
                          <UserManagement />
                        </AdminLayout>
                      </ProtectedRoute>
                    } 
                  />

                  {/* Add TestManagement route */}
                  <Route 
                    path="/admin/tests" 
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                        <AdminLayout>
                          <TestManagement />
                        </AdminLayout>
                      </ProtectedRoute>
                    } 
                  />
                  
                  {/* Admin redirect */}
                  <Route 
                    path="/admin" 
                    element={<Navigate to="/admin/dashboard" replace />} 
                  />

                  {/* Protected Routes - Technician */}
                  <Route 
                    path="/technician/dashboard" 
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.TECHNICIAN]}>
                        <TechnicianLayout>
                          <TechnicianDashboard />
                        </TechnicianLayout>
                      </ProtectedRoute>
                    } 
                  />

                  {/* Add Patient Management route for Technician */}
                  <Route 
                    path="/technician/patients" 
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.TECHNICIAN]}>
                        <TechnicianLayout>
                          <PatientManagement />
                        </TechnicianLayout>
                      </ProtectedRoute>
                    } 
                  />

                  {/* Add Tests Handling route for Technician */}
                  <Route 
                    path="/technician/tests" 
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.TECHNICIAN]}>
                        <TechnicianLayout>
                          <TestsHandling />
                        </TechnicianLayout>
                      </ProtectedRoute>
                    } 
                  />
                  
                  {/* Technician redirect */}
                  <Route 
                    path="/technician" 
                    element={<Navigate to="/technician/dashboard" replace />} 
                  />

                  {/* Protected Routes - Patient */}
                  <Route 
                    path="/patient/dashboard" 
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.PATIENT]}>
                        <PatientLayout>
                          <PatientDashboard />
                        </PatientLayout>
                      </ProtectedRoute>
                    } 
                  />
                  
                  <Route 
                    path="/patient/payments" 
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.PATIENT]}>
                        <PatientLayout>
                          <PaymentHistory />
                        </PatientLayout>
                      </ProtectedRoute>
                    } 
                  />
                  
                  {/* Patient redirect */}
                  <Route 
                    path="/patient" 
                    element={<Navigate to="/patient/dashboard" replace />} 
                  />

                  {/* Role-based root redirect */}
                  <Route 
                    path="/" 
                    element={<RoleBasedRedirect />}
                  />

                  {/* Generic dashboard route (fallback) */}
                  <Route 
                    path="/dashboard" 
                    element={
                      <ProtectedRoute>
                        <RoleBasedRedirect />
                      </ProtectedRoute>
                    } 
                  />

                  {/* Admin Routes */}
                  <Route
                    path="/admin/payments"
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                        <AdminLayout>
                          <PaymentManagement />
                        </AdminLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/analytics"
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                        <AdminLayout>
                          <PaymentAnalytics />
                        </AdminLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/refunds"
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                        <AdminLayout>
                          <RefundManagement />
                        </AdminLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/inventory"
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                        <AdminLayout>
                          <InventoryList />
                        </AdminLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/inventory/add"
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                        <AdminLayout>
                          <AddInventory />
                        </AdminLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/inventory/:id"
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                        <AdminLayout>
                          <ViewInventory />
                        </AdminLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/inventory/edit/:id"
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                        <AdminLayout>
                          <AddInventory />
                        </AdminLayout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/inventory/adjust/:id"
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                        <AdminLayout>
                          <AddInventory />
                        </AdminLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* Catch all route */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </div>
            </SidebarProvider>
          </NotificationProvider>
        </UserProvider>
      </AuthProvider>
    </Router>
  );
}

// Helper component for role-based redirects
const RoleBasedRedirect = () => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="loading-spinner"></div>
        <div className="ms-3">
          <span className="text-muted">Loading...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Use config to determine redirect path
  const redirectPath = APP_CONFIG.DEFAULT_ROLE_REDIRECT[user?.role];
  
  if (!redirectPath) {
    console.error(`No redirect configured for role: ${user?.role}`);
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={redirectPath} replace />;
};

export default App;