import React, { useState, useEffect } from 'react';
import { Badge, Modal, Spinner } from 'react-bootstrap';
import { reportAPI } from '../../api/reportApi';
import { testAPI } from '../../api/testApi'; // Changed from patientAPI to testAPI

const PatientDashboard = () => {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    status: 'all',
    search: ''
  });
  const [generatingReport, setGeneratingReport] = useState({});
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedReportUrl, setSelectedReportUrl] = useState('');

  // Fetch patient's own tests using the correct endpoint
  const fetchMyTests = async () => {
    try {
      setLoading(true);
      setError('');
      const params = {};
      if (filters.status !== 'all') params.status = filters.status;
      if (filters.search) params.search = filters.search;
      
      // Use getPatientTests which automatically filters for patient's own tests
      const response = await testAPI.getPatientTests(params);
      
      let testsData = [];
      if (response.data?.success && response.data?.data) {
        // Handle different response structures
        if (response.data.data.patientTests) {
          testsData = response.data.data.patientTests;
        } else if (Array.isArray(response.data.data)) {
          testsData = response.data.data;
        } else {
          testsData = response.data.data;
        }
      }
      
      setTests(Array.isArray(testsData) ? testsData : []);
    } catch (error) {
      console.error('Error fetching patient tests:', error);
      setError('Failed to fetch your test history. Please try again.');
      setTests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyTests();
    // eslint-disable-next-line
  }, [filters]);

  // Filtering
  const filterTests = (tests) => {
    if (!filters.search.trim()) return tests;
    const search = filters.search.trim().toLowerCase();
    return tests.filter(test => {
      const testType = (test.testType?.name || '').toLowerCase();
      const testId = (test.id || '').toString().toLowerCase();
      return (
        testType.includes(search) ||
        testId.includes(search)
      );
    });
  };

  // Download report
  const handleDownloadReport = async (test) => {
    if (!test.reportUrl) return;
    try {
      setGeneratingReport(prev => ({ ...prev, [test.id]: true }));
      const filename = test.reportUrl.split('/').pop();
      const downloadResponse = await reportAPI.downloadReport(filename);
      const blob = new Blob([downloadResponse.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setError('Failed to download report. Please try again.');
    } finally {
      setGeneratingReport(prev => ({ ...prev, [test.id]: false }));
    }
  };

  // View report in modal (PDF preview)
  const handleViewReport = (test) => {
    if (!test.reportUrl) return;
    setSelectedReportUrl(test.reportUrl);
    setShowReportModal(true);
  };

  // Status badge
  const getStatusBadge = (status) => {
    const statusMap = {
      'PENDING': 'warning',
      'PROCESSING': 'info',
      'COMPLETED': 'success',
      'VALIDATED': 'primary'
    };
    return statusMap[status] || 'secondary';
  };



  if (loading) {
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
    {/* Laboratory Banner Image */}
    <div className="mb-4">
      <img 
        src="/laboratory.jpg"
        alt="Laboratory" 
        className="img-fluid rounded shadow-sm"
        style={{ width: '100%', maxHeight: '250px', objectFit: 'cover' }}
      />
    </div>

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h5 className="text-muted mb-0">
            <i className="fas fa-vials me-2"></i>My Test Reports
          </h5>
          <small className="text-muted">View and download your laboratory test results</small>
        </div>
        <button className="btn btn-outline-primary" onClick={fetchMyTests}>
          <i className="fas fa-sync-alt me-2"></i>Refresh
        </button>
      </div>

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
            <div className="col-md-6">
              <div className="input-group">
                <span className="input-group-text">
                  <i className="fas fa-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by test type or test ID..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                />
              </div>
            </div>
            <div className="col-md-3">
              <select
                className="form-select"
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
              >
                <option value="all">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="PROCESSING">Processing</option>
                <option value="COMPLETED">Completed</option>
                <option value="VALIDATED">Validated</option>
              </select>
            </div>
            <div className="col-md-3 d-flex align-items-center justify-content-end">
              <small className="text-muted">
                <i className="fas fa-list me-1"></i>
                {tests.length} tests
              </small>
            </div>
          </div>
        </div>
      </div>

      {/* Tests Table */}
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          {tests.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-vials fa-3x text-muted mb-3"></i>
              <h5 className="text-muted">No test records found</h5>
              <p className="text-muted">
                {filters.search || filters.status !== 'all'
                  ? 'Try adjusting your search criteria'
                  : 'You have no test records yet.'}
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead className="table-light">
                  <tr>
                    <th>Test ID</th>
                    <th>Test Type</th>
                    <th>Status</th>
                    <th>Ordered Date</th>
                    <th>Payment Status</th>
                    <th>Amount</th>
                    <th>Result</th>
                    <th>Report</th>
                  </tr>
                </thead>
                <tbody>
                  {filterTests(tests).map((test) => (
                    <tr key={test.id}>
                      <td>
                        <code className="text-primary">{test.id}</code>
                      </td>
                      <td>{test.testType?.name || 'N/A'}</td>
                      <td>
                        <Badge bg={getStatusBadge(test.status)}>
                          {test.status?.replace('_', ' ') || 'PENDING'}
                        </Badge>
                      </td>
                      <td>
                        <small className="text-muted">
                          {test.createdAt ? new Date(test.createdAt).toLocaleDateString() : 'N/A'}
                        </small>
                      </td>
                      <td>
                        {test.payment ? (
                          <Badge bg={test.payment.status === 'COMPLETED' ? 'success' : test.payment.status === 'PENDING' ? 'warning' : 'danger'}>
                            {test.payment.status}
                          </Badge>
                        ) : (
                          <Badge bg="secondary">NO PAYMENT</Badge>
                        )}
                      </td>
                      <td>
                        {test.payment ? (
                          <strong>LKR {parseFloat(test.payment.amount).toFixed(2)}</strong>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td>
                        {(test.result && Object.keys(test.result).length > 0) ? (
                          <span className="text-success">
                            <i className="fas fa-check-circle me-1"></i>
                            Available
                          </span>
                        ) : (
                          <span className="text-muted">Pending</span>
                        )}
                      </td>
                      <td>
                        {(test.status === 'VALIDATED' || test.status === 'COMPLETED') && test.reportUrl ? (
                          <div className="d-flex gap-1">
                            {/* <button
                              className="btn btn-outline-info btn-sm"
                              onClick={() => handleViewReport(test)}
                              title="View Report"
                            >
                              <i className="fas fa-eye"></i>
                            </button> */}
                            <button
                              className="btn btn-outline-primary btn-sm"
                              onClick={() => handleDownloadReport(test)}
                              disabled={generatingReport[test.id]}
                              title="Download PDF"
                            >
                              {generatingReport[test.id] ? (
                                <span className="spinner-border spinner-border-sm" role="status"></span>
                              ) : (
                                <i className="fas fa-download"></i>
                              )}
                            </button>
                          </div>
                        ) : (
                          <span className="text-muted">Not available</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Report View Modal */}
      <Modal show={showReportModal} onHide={() => setShowReportModal(false)} size="xl" centered>
        <Modal.Header closeButton>
          <Modal.Title>Test Report</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedReportUrl ? (
            <iframe
              src={selectedReportUrl}
              title="Test Report"
              width="100%"
              height="600px"
              style={{ border: 'none' }}
            />
          ) : (
            <div className="text-center">
              <Spinner animation="border" />
            </div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default PatientDashboard;