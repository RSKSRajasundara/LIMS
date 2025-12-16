import React, { useState, useEffect, useCallback } from 'react';
import { patientAPI } from '../../api/patientApi';

const PatientList = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const fetchPatients = useCallback(async () => {
    try {
      setLoading(true);
      const response = await patientAPI.getAllPatients({
        page: currentPage,
        search: searchTerm,
        limit: 10,
      });
      setPatients(response.data.patients || []);
    } catch (error) {
      console.error('Error fetching patients:', error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm]);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center p-4">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading patients...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="patient-list">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Patient Management</h2>
        <button className="btn btn-primary">
          <i className="fas fa-plus me-2"></i>Add New Patient
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="row align-items-center">
            <div className="col-md-6">
              <h5 className="mb-0">Patient List</h5>
            </div>
            <div className="col-md-6">
              <input
                type="text"
                className="form-control"
                placeholder="Search patients..."
                value={searchTerm}
                onChange={handleSearch}
              />
            </div>
          </div>
        </div>
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th>Patient ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>DOB</th>
                  <th>Gender</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients.length > 0 ? (
                  patients.map((patient) => (
                    <tr key={patient.id}>
                      <td>{patient.patientId}</td>
                      <td>{patient.firstName} {patient.lastName}</td>
                      <td>{patient.email}</td>
                      <td>{patient.phoneNumber}</td>
                      <td>{new Date(patient.dob).toLocaleDateString()}</td>
                      <td>{patient.gender}</td>
                      <td>
                        <span className={`badge ${patient.status === 'ACTIVE' ? 'bg-success' : 'bg-secondary'}`}>
                          {patient.status}
                        </span>
                      </td>
                      <td>
                        <div className="btn-group btn-group-sm">
                          <button className="btn btn-outline-primary" title="View">
                            <i className="fas fa-eye"></i>
                          </button>
                          <button className="btn btn-outline-secondary" title="Edit">
                            <i className="fas fa-edit"></i>
                          </button>
                          <button className="btn btn-outline-info" title="Tests">
                            <i className="fas fa-flask"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center py-4">
                      <i className="fas fa-users fa-3x text-muted mb-3"></i>
                      <p className="text-muted">No patients found</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientList;