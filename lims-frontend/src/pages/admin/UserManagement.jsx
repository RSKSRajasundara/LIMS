import React, { useState, useEffect } from 'react';
import { userAPI } from '../../api/userApi';
import CreateStaffModal from '../../components/admin/CreateStaffModal';
import CreatePatientModal from '../../components/admin/CreatePatientModal';
import EditUserModal from '../../components/admin/EditUserModal';


const UserManagement = () => {
  const [users, setUsers] = useState([]);
  // Remove staff state
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(''); // Add this
  

  // Remove selectedTab state
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCreatePatientModal, setShowCreatePatientModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10
  });

  // Debounce search input
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setPagination(prev => ({ ...prev, currentPage: 1 }));
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  // Fetch data when debounced search or filters change
  useEffect(() => {
    fetchData();
  }, [pagination.currentPage, debouncedSearchTerm, filterRole, filterStatus]);

  // Remove fetchData function and rename fetchUsers to fetchData
  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const params = {
        page: pagination.currentPage,
        limit: pagination.itemsPerPage,
        search: debouncedSearchTerm,
        role: filterRole !== 'all' ? filterRole : undefined,
        status: filterStatus !== 'all' ? filterStatus : undefined
      };

      const response = await userAPI.getAllUsers(params);
      const data = response.data;

      if (Array.isArray(data)) {
        setUsers(data);
        setPagination(prev => ({ ...prev, totalItems: data.length }));
      } else if (data.data) {
        setUsers(data.data);
        setPagination(prev => ({
          ...prev,
          totalItems: data.pagination?.total || data.data.length,
          totalPages: data.pagination?.totalPages || 1
        }));
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      setUsers([]);
      setError('Failed to load users');
    } finally {
      setIsLoading(false);
    }
  };

  // Remove fetchStaff function

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    // Don't update pagination here - let the debounce effect handle it
  };

  const handleCreateSuccess = () => {
    fetchData(); // Refresh the data
  };

  const handleCreatePatientSuccess = () => {
    fetchData(); // Refresh the data
  };

  const handleFilterChange = (type, value) => {
    if (type === 'role') {
      setFilterRole(value);
    } else if (type === 'status') {
      setFilterStatus(value);
    }
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, currentPage: page }));
  };

  const handleToggleStatus = async (userId) => {
    try {
      await userAPI.toggleUserStatus(userId);
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Error toggling user status:', error);
      alert('Failed to update user status');
    }
  };

  const handleEditUser = async (user) => {
    try {
      // Fetch complete user details including patient/staff data
      const response = await userAPI.getUserById(user.id);
      console.log('Full API response:', response); // Debug log
      console.log('Response data:', response.data); // Debug log
      
      // The API returns { success: true, data: userObject }
      const fullUserData = response.data.data || response.data;
      console.log('Full user data for edit:', fullUserData); // Debug log
      
      setSelectedUser(fullUserData);
      setShowEditModal(true);
    } catch (error) {
      console.error('Error fetching user details:', error);
      console.log('Error response:', error.response); // Debug log
      
      // Fallback to using the basic user data
      setSelectedUser(user);
      setShowEditModal(true);
    }
  };
  
  const handleEditSuccess = () => {
    fetchData(); // Refresh the data
    setShowEditModal(false);
    setSelectedUser(null);
    setSuccessMessage('User updated successfully!'); // Add this
    
    // Auto-hide success message after 5 seconds
    setTimeout(() => {
      setSuccessMessage('');
    }, 5000);
  };

  const handleDeleteUser = (user) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  };

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;
    
    try {
      await userAPI.deleteUser(userToDelete.id);
      
      // Close modal and reset state
      setShowDeleteModal(false);
      setUserToDelete(null);
      
      // Refresh data
      fetchData();
      
      // You could show a toast notification here instead of alert
      console.log('User deleted successfully');
      
    } catch (error) {
      console.error('Error deleting user:', error);
      
      // Handle specific error messages from backend
      if (error.response?.data?.message) {
        alert(`Failed to delete user: ${error.response.data.message}`);
      } else {
        alert('Failed to delete user. Please try again.');
      }
    }
  };

  const renderUserTable = () => {
    // Remove selectedTab logic, just use users directly
    if (users.length === 0) {
      return (
        <div className="text-center py-5">
          <i className="fas fa-users fa-3x text-muted mb-3"></i>
          <h5 className="text-muted">No users found</h5>
          <p className="text-muted">
            {searchTerm ? 'Try adjusting your search criteria' : 'Start by adding some users to the system'}
          </p>
        </div>
      );
    }

    return (
      <div className="table-responsive">
        <table className="table table-hover" style={{fontSize: '14px'}}>
          <thead className="table-light">
            <tr>
              <th style={{width: '10%'}}>ID</th>
              <th style={{width: '20%'}}>Name</th>
              <th style={{width: '20%'}}>Email</th>
              <th style={{width: '10%'}}>Role</th>
              <th style={{width: '10%'}}>Status</th>
              <th style={{width: '12%'}}>Created At</th>
              <th style={{width: '18%'}}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => {
              // Display the appropriate ID based on role
              let displayId = user.id.substring(0, 8) + '...';
              if (user.role === 'PATIENT' && user.patient?.patientId) {
                displayId = user.patient.patientId;
              } else if ((user.role === 'ADMIN' || user.role === 'TECHNICIAN') && user.staff?.staffId) {
                displayId = user.staff.staffId;
              }
              
              return (
              <tr key={user.id}>
                <td>
                  <code style={{fontSize: '13px'}}>{displayId}</code>
                </td>
                <td>
                  <div>
                    <strong style={{fontSize: '14px'}}>{user.firstName} {user.lastName}</strong>
                    <br />
                    <span className="text-muted" style={{fontSize: '12px'}}>@{user.username}</span>
                  </div>
                </td>
                <td>{user.email}</td>
                <td>
                  <span className={`badge bg-${getRoleBadgeColor(user.role)}`} style={{fontSize: '12px', padding: '6px 10px'}}>
                    {user.role}
                  </span>
                </td>
                <td>
                  <span className={`badge bg-${getStatusBadgeColor(user.status)}`} style={{fontSize: '12px', padding: '6px 10px'}}>
                    {user.status}
                  </span>
                </td>
                <td>
                  <small className="text-muted">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </small>
                </td>
                <td>
                  <div className="btn-group" role="group" style={{gap: '4px'}}>
                    <button
                      className="btn btn-outline-primary"
                      onClick={() => handleEditUser(user)}
                      title="Edit"
                      style={{padding: '6px 12px', fontSize: '13px'}}
                    >
                      <i className="fas fa-edit"></i>
                    </button>
                    <button
                      className={`btn btn-outline-${user.status === 'ACTIVE' ? 'warning' : 'success'}`}
                      onClick={() => handleToggleStatus(user.id)}
                      title={user.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                      style={{padding: '6px 12px', fontSize: '13px'}}
                    >
                      <i className={`fas fa-${user.status === 'ACTIVE' ? 'pause' : 'play'}`}></i>
                    </button>
                    <button
                        className="btn btn-outline-danger"
                        onClick={() => handleDeleteUser(user)}
                        title="Delete"
                        style={{padding: '6px 12px', fontSize: '13px'}}
                        >
                        <i className="fas fa-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'ADMIN': return 'danger';
      case 'TECHNICIAN': return 'warning';
      case 'PATIENT': return 'info';
      default: return 'secondary';
    }
  };

  const getStatusBadgeColor = (status) => {
    return status === 'ACTIVE' ? 'success' : 'secondary';
  };

  const renderPagination = () => {
    if (pagination.totalPages <= 1) return null;

    const pages = [];
    for (let i = 1; i <= pagination.totalPages; i++) {
      pages.push(
        <li key={i} className={`page-item ${pagination.currentPage === i ? 'active' : ''}`}>
          <button className="page-link" onClick={() => handlePageChange(i)}>
            {i}
          </button>
        </li>
      );
    }

    return (
      <nav aria-label="User pagination">
        <ul className="pagination justify-content-center">
          <li className={`page-item ${pagination.currentPage === 1 ? 'disabled' : ''}`}>
            <button
              className="page-link"
              onClick={() => handlePageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1}
            >
              Previous
            </button>
          </li>
          {pages}
          <li className={`page-item ${pagination.currentPage === pagination.totalPages ? 'disabled' : ''}`}>
            <button
              className="page-link"
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.totalPages}
            >
              Next
            </button>
          </li>
        </ul>
      </nav>
    );
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in p-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-0"><i className="fas fa-users-cog me-2"></i>User Management</h2>
          <p className="text-muted mb-0">Manage system users and staff members</p>
        </div>
        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-primary"
            onClick={fetchData}
          >
            <i className="fas fa-sync-alt me-2"></i>Refresh
          </button>
          <button
            className="btn btn-success"
            onClick={() => setShowCreatePatientModal(true)}
          >
            <i className="fas fa-user-plus me-2"></i>Add Patient
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            <i className="fas fa-plus me-2"></i>Add Staff
          </button>
        </div>
      </div>

      {/* Success Alert */}
      {successMessage && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          <i className="fas fa-check-circle me-2"></i>
          {successMessage}
          <button 
            type="button" 
            className="btn-close" 
            onClick={() => setSuccessMessage('')}
          ></button>
        </div>
      )}  

      {/* Error Alert */}
      {error && (
        <div className="alert alert-danger" role="alert">
          <i className="fas fa-exclamation-triangle me-2"></i>
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <div className="input-group">
                <span className="input-group-text">
                  <i className="fas fa-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={handleSearch}
                />
              </div>
            </div>
            <div className="col-md-3">
              <select
                className="form-select"
                value={filterRole}
                onChange={(e) => handleFilterChange('role', e.target.value)}
              >
                <option value="all">All Roles</option>
                <option value="ADMIN">Admin</option>
                <option value="TECHNICIAN">Technician</option>
                <option value="PATIENT">Patient</option>
              </select>
            </div>
            <div className="col-md-3">
              <select
                className="form-select"
                value={filterStatus}
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
            <div className="col-md-2">
              <div className="d-flex justify-content-end">
                <small className="text-muted align-self-center">
                  <i className="fas fa-list me-1"></i>
                  {users.length} users
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          {renderUserTable()}
          {renderPagination()}
        </div>
      </div>

      {/* Create Staff Modal */}
      <CreateStaffModal
        show={showCreateModal}
        onHide={() => setShowCreateModal(false)}
        onSuccess={handleCreateSuccess}
      />

      {/* Create Patient Modal */}
      <CreatePatientModal
        show={showCreatePatientModal}
        onHide={() => setShowCreatePatientModal(false)}
        onSuccess={handleCreatePatientSuccess}
      />
      
      {/* Edit User Modal */}
      <EditUserModal
        show={showEditModal}
        onHide={() => {
          setShowEditModal(false);
          setSelectedUser(null);
        }}
        user={selectedUser}
        onSuccess={handleEditSuccess}
      />

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title text-danger">
                  <i className="fas fa-exclamation-triangle me-2"></i>
                  Confirm Delete
                </h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => {
                    setShowDeleteModal(false);
                    setUserToDelete(null);
                  }}
                ></button>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to delete this user?</p>
                {userToDelete && (
                  <div className="alert alert-warning">
                    <strong>{userToDelete.firstName} {userToDelete.lastName}</strong><br />
                    <small>@{userToDelete.username} - {userToDelete.email}</small>
                  </div>
                )}
                <p className="text-danger">
                  <i className="fas fa-exclamation-triangle me-2"></i>
                  This action cannot be undone.
                </p>
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setUserToDelete(null);
                  }}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="btn btn-danger"
                  onClick={confirmDeleteUser}
                >
                  <i className="fas fa-trash me-2"></i>
                  Delete User
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;