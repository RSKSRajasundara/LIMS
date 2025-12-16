import React, { useState, useEffect } from 'react';
import { userAPI } from '../../api/userApi';

const PatientManagement = () => {
  const [patients, setPatients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Fetch patients only once on mount
  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await userAPI.getAllPatients();
      const data = response.data.data;
      
      setPatients(data || []);
    } catch (error) {
      console.error('Error fetching patients:', error);
      setPatients([]);
      setError('Failed to load patients');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredPatients = patients.filter(patient => {
    const matchesSearch = 
      patient.user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.patientId.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || patient.user.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterChange = (value) => {
    setFilterStatus(value);
  };

  const handleShowDetails = (patient) => {
    setSelectedPatient(patient);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedPatient(null);
  };

  const getStatusBadgeColor = (status) => {
    return status === 'ACTIVE' ? 'success' : 'secondary';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch (error) {
      return 'N/A';
    }
  };

  const calculateAge = (dob) => {
    if (!dob) return 'N/A';
    try {
      const birthDate = new Date(dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      
      return age;
    } catch (error) {
      return 'N/A';
    }
  };

  const renderPatientModal = () => {
    if (!selectedPatient) return null;

    return (
      <div className={`modal fade ${showModal ? 'show' : ''}`} 
           style={{ display: showModal ? 'block' : 'none' }}
           tabIndex="-1" 
           role="dialog">
        <div className="modal-dialog modal-lg" role="document">
          <div className="modal-content">
            <div className="modal-header bg-primary text-white">
              <h5 className="modal-title">
                <i className="fas fa-user-circle me-2"></i>
                Patient Details
              </h5>
              <button 
                type="button" 
                className="btn-close btn-close-white" 
                onClick={handleCloseModal}
              ></button>
            </div>
            <div className="modal-body">
              <div className="row">
                <div className="col-md-6">
                  <h6 className="text-primary mb-3">
                    <i className="fas fa-user me-2"></i>Personal Information
                  </h6>
                  <table className="table table-borderless table-sm">
                    <tbody>
                      <tr>
                        <td><strong>Patient ID:</strong></td>
                        <td><code>{selectedPatient.patientId}</code></td>
                      </tr>
                      <tr>
                        <td><strong>Full Name:</strong></td>
                        <td>{selectedPatient.user.firstName} {selectedPatient.user.lastName}</td>
                      </tr>
                      <tr>
                        <td><strong>Username:</strong></td>
                        <td>@{selectedPatient.user.username}</td>
                      </tr>
                      <tr>
                        <td><strong>Date of Birth:</strong></td>
                        <td>{formatDate(selectedPatient.dob)}</td>
                      </tr>
                      <tr>
                        <td><strong>Age:</strong></td>
                        <td>{calculateAge(selectedPatient.dob)} years</td>
                      </tr>
                      <tr>
                        <td><strong>Gender:</strong></td>
                        <td>
                          <span className={`badge ${
                            selectedPatient.gender === 'MALE' ? 'bg-primary' : 
                            selectedPatient.gender === 'FEMALE' ? 'bg-danger' : 
                            'bg-secondary'
                          }`}>
                            {selectedPatient.gender}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                
                <div className="col-md-6">
                  <h6 className="text-primary mb-3">
                    <i className="fas fa-address-book me-2"></i>Contact Information
                  </h6>
                  <table className="table table-borderless table-sm">
                    <tbody>
                      <tr>
                        <td><strong>Email:</strong></td>
                        <td>{selectedPatient.user.email}</td>
                      </tr>
                      <tr>
                        <td><strong>Phone:</strong></td>
                        <td>{selectedPatient.user.phoneNumber || 'N/A'}</td>
                      </tr>
                      <tr>
                        <td><strong>Address:</strong></td>
                        <td>{selectedPatient.address || 'N/A'}</td>
                      </tr>
                      <tr>
                        <td><strong>Status:</strong></td>
                        <td>
                          <span className={`badge bg-${getStatusBadgeColor(selectedPatient.user.status)}`}>
                            {selectedPatient.user.status}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td><strong>Registered:</strong></td>
                        <td>{formatDate(selectedPatient.user.createdAt)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              
              {selectedPatient.medicalHistory && (
                <div className="mt-4">
                  <h6 className="text-primary mb-3">
                    <i className="fas fa-notes-medical me-2"></i>Medical History
                  </h6>
                  <div className="bg-light p-3 rounded">
                    <p className="mb-0">{selectedPatient.medicalHistory}</p>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                Close
              </button>
              {/* <button type="button" className="btn btn-primary">
                <i className="fas fa-flask me-2"></i>View Tests
              </button> */}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderPatientTable = () => {
  if (filteredPatients.length === 0) {
    return (
      <div className="text-center py-5">
        <i className="fas fa-user-injured fa-3x text-muted mb-3"></i>
        <h5 className="text-muted">No patients found</h5>
        <p className="text-muted">
          {searchTerm ? 'Try adjusting your search criteria' : 'No patients are currently registered in the system'}
        </p>
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="table table-hover">
        <thead className="table-light">
          <tr>
            <th>Patient ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Age/Gender</th>
            <th>Status</th>
            <th>Registered</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredPatients.map(patient => (
            <tr key={patient.id}>
              <td>
                <code className="text-primary">{patient.patientId}</code>
              </td>
              <td>
                <div>
                  <strong>{patient.user.firstName} {patient.user.lastName}</strong>
                  <br />
                  <small className="text-muted">@{patient.user.username}</small>
                </div>
              </td>
              <td>
                <small>{patient.user.email}</small>
              </td>
              <td>
                <div>
                  <span className="badge bg-light text-dark me-1">
                    {calculateAge(patient.dob)} yrs
                  </span>
                  <span className={`badge ${
                    patient.gender === 'MALE' ? 'bg-primary' : 
                    patient.gender === 'FEMALE' ? 'bg-danger' : 
                    'bg-secondary'
                  }`}>
                    {patient.gender}
                  </span>
                </div>
              </td>
              <td>
                <span className={`badge bg-${getStatusBadgeColor(patient.user.status)}`}>
                  {patient.user.status}
                </span>
              </td>
              <td>
                <small className="text-muted">
                  {formatDate(patient.user.createdAt)}
                </small>
              </td>
              <td>
                <button
                  className="btn btn-outline-info btn-sm"
                  title="View Details"
                  onClick={() => handleShowDetails(patient)}
                >
                  <i className="fas fa-info-circle"></i>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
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
          <h5 className="text-muted mb-0">
            <i className="fas fa-users me-2"></i>Patients Directory
          </h5>
          <small className="text-muted">View patient information</small>
        </div>
        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-primary"
            onClick={fetchPatients}
          >
            <i className="fas fa-sync-alt me-2"></i>Refresh
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="alert alert-danger" role="alert">
          <i className="fas fa-exclamation-triangle me-2"></i>
          {error}
        </div>
      )}

      {/* Statistics Cards */}
      <div className="row g-3 mb-4">
        <div className="col-lg-3 col-md-6">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-primary bg-opacity-10 p-3 rounded-circle">
                    <i className="fas fa-users text-primary fs-4"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h3 className="mb-0">{filteredPatients.length}</h3>
                  <p className="text-muted mb-0 small">Total Patient</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-lg-3 col-md-6">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-success bg-opacity-10 p-3 rounded-circle">
                    <i className="fas fa-user-check text-success fs-4"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h3 className="mb-0">
                    {filteredPatients.filter(p => p.user.status === 'ACTIVE').length}
                  </h3>
                  <p className="text-muted mb-0 small">Active Patients</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-pink bg-opacity-10 p-3 rounded-circle">
                    <i className="fas fa-venus text-danger fs-4"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h3 className="mb-0">
                    {filteredPatients.filter(p => p.gender === 'FEMALE').length}
                  </h3>
                  <p className="text-muted mb-0 small">Female Patients</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-info bg-opacity-10 p-3 rounded-circle">
                    <i className="fas fa-mars text-info fs-4"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h3 className="mb-0">
                    {filteredPatients.filter(p => p.gender === 'MALE').length}
                  </h3>
                  <p className="text-muted mb-0 small">Male Patients</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-8">
              <div className="input-group">
                <span className="input-group-text">
                  <i className="fas fa-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search patients by name, email, username, or patient ID..."
                  value={searchTerm}
                  onChange={handleSearch}
                />
              </div>
            </div>
            <div className="col-md-2">
              <select
                className="form-select"
                value={filterStatus}
                onChange={(e) => handleFilterChange(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
            <div className="col-md-2">
              <div className="d-flex justify-content-end align-items-center h-100">
                <small className="text-muted">
                  <i className="fas fa-list me-1"></i>
                  {filteredPatients.length} patients
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Patients Table */}
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          {renderPatientTable()}
        </div>
      </div>

      {/* Patient Details Modal */}
      {renderPatientModal()}
      
      {/* Modal Backdrop */}
      {showModal && <div className="modal-backdrop fade show" onClick={handleCloseModal}></div>}
    </div>
  );
};

export default PatientManagement;