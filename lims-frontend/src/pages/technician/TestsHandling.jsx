import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Badge, Form, Alert, Modal, Spinner } from 'react-bootstrap';
import { testAPI } from '../../api/testApi';
import { reportAPI } from '../../api/reportApi';
import { useAuth } from '../../hooks/useAuth';

const TestsHandling = () => {
  const { user } = useAuth();
  
  // State management
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    status: 'all',
    search: ''
  });
  
  // Modal states
  const [showResultModal, setShowResultModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedTest, setSelectedTest] = useState(null);
  const [testResult, setTestResult] = useState('');
  const [newStatus, setNewStatus] = useState('');
  
  // Result modal states - Add these
  const [editingTestResult, setEditingTestResult] = useState(null);
  const [resultRows, setResultRows] = useState([{ parameter: '', result: '' }]);
  const [activeResultIndex, setActiveResultIndex] = useState(-1);
  
  // Report generation state
  const [generatingReport, setGeneratingReport] = useState({});

  // Add this helper function
  const filterTests = (tests) => {
    if (!filters.search.trim()) return tests;
    const search = filters.search.trim().toLowerCase();
    return tests.filter(test => {
      const patientName = getPatientName(test).toLowerCase();
      const testType = getTestTypeName(test).toLowerCase();
      const testId = (test.testNumber || test.id || '').toString().toLowerCase();
      return (
        patientName.includes(search) ||
        testType.includes(search) ||
        testId.includes(search)
      );
    });
  };

  // Fetch technician's tests
  const fetchMyTests = async () => {
    try {
      setLoading(true);
      setError('');
      
      const params = {};
      if (filters.status !== 'all') params.status = filters.status;
      if (filters.search) params.search = filters.search;
      
      const response = await testAPI.getMyTests(params);
      console.log('API Response:', response.data);
      
      const testsData = response.data.data || response.data || [];
      setTests(Array.isArray(testsData) ? testsData : []);
    } catch (error) {
      console.error('Error fetching tests:', error);
      setError('Failed to fetch tests. Please try again.');
      setTests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyTests();
  }, [filters]);

  // Handle filter changes
  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  // Handle status update
  const handleStatusUpdate = async () => {
    try {
      const statusData = {
        status: newStatus,
        ...(newStatus === 'COMPLETED' && { completedAt: new Date().toISOString() })
      };
      
      await testAPI.updateTestStatus(selectedTest.id, statusData);
      setShowStatusModal(false);
      setSelectedTest(null);
      setNewStatus('');
      fetchMyTests();
    } catch (error) {
      console.error('Error updating test status:', error);
      setError('Failed to update test status. Please try again.');
    }
  };

  // Updated result entry function
  const handleResultEntry = async () => {
    try {
      if (!testResult.trim()) {
        setError('Please enter a test result');
        return;
      }
      
      await testAPI.enterTestResult(selectedTest.id, testResult);
      
      if (selectedTest.status !== 'COMPLETED') {
        await testAPI.updateTestStatus(selectedTest.id, {
          status: 'COMPLETED',
          completedAt: new Date().toISOString()
        });
      }
      
      setShowResultModal(false);
      setSelectedTest(null);
      setTestResult('');
      setError('');
      fetchMyTests();
    } catch (error) {
      console.error('Error entering test result:', error);
      setError('Failed to enter test result. Please try again.');
    }
  };

  // Add result modal functions
  const openResultModal = (test) => {
    setEditingTestResult(test);
    
    // Load existing results if available
    if (test.result && typeof test.result === 'object') {
      const existingRows = Object.entries(test.result).map(([parameter, result]) => ({
        parameter,
        result: result.toString()
      }));
      
      // Add an empty row at the end if all rows are filled
      if (existingRows.every(row => row.parameter && row.result)) {
        existingRows.push({ parameter: '', result: '' });
      }
      
      setResultRows(existingRows);
    } else {
      // Start with a single empty row
      setResultRows([{ parameter: '', result: '' }]);
    }
    
    setShowResultModal(true);
  };

  // Function to reset result form
  const resetResultForm = () => {
    setEditingTestResult(null);
    setResultRows([{ parameter: '', result: '' }]);
    setShowResultModal(false);
  };

  // Function to add a new row
  const addResultRow = () => {
    setResultRows(prev => [...prev, { parameter: '', result: '' }]);
  };

  // Function to remove a row
  const removeResultRow = (index) => {
    if (resultRows.length > 1) {
      setResultRows(prev => prev.filter((_, i) => i !== index));
    }
  };

  // Function to update a specific row
  const updateResultRow = (index, field, value) => {
    setResultRows(prev => prev.map((row, i) => 
      i === index ? { ...row, [field]: value } : row
    ));
  };

  // Function to handle result form submission
  const handleResultSubmit = (e) => {
    e.preventDefault();
    
    // Filter out empty rows and convert to dictionary
    const resultDict = {};
    resultRows.forEach(row => {
      if (row.parameter.trim() && row.result.trim()) {
        // Clean parameter name (remove spaces, convert to camelCase)
        const cleanParameter = row.parameter.trim()
          .toLowerCase()
          .replace(/[^a-zA-Z0-9\s]/g, '')
          .replace(/\s+(.)/g, (match, char) => char.toUpperCase())
          .replace(/^\w/, c => c.toLowerCase());
        
        resultDict[cleanParameter] = row.result.trim();
      }
    });
    
    if (Object.keys(resultDict).length === 0) {
      setError('Please add at least one parameter with a result');
      return;
    }
    
    handleUpdateResult(editingTestResult.id, resultDict);
  };

  // Function to handle result updates
  const handleUpdateResult = async (testId, resultData) => {
    try {
      setLoading(true);
      setError('');
      
      console.log('Updating test result:', testId, resultData);
      
      await testAPI.enterTestResult(testId, resultData);
      
      // Also update status to completed if not already
      const test = tests.find(t => t.id === testId);
      if (test && test.status !== 'COMPLETED') {
        await testAPI.updateTestStatus(testId, {
          status: 'COMPLETED',
          completedAt: new Date().toISOString()
        });
      }
      
      setShowResultModal(false);
      resetResultForm();
      fetchMyTests();
    } catch (error) {
      console.error('Error updating test result:', error);
      setError('Failed to update test result. Please try again.');
    } finally {
      setLoading(false);
    }
  };

    // Handle report generation
  const handleGenerateReport = async (test) => {
    try {
      setGeneratingReport(prev => ({ ...prev, [test.id]: true }));

      const response = await reportAPI.generateTestReport(test.id);
      console.log('Report generation response:', response);

      // The backend returns { success: true, message: '...', data: { reportUrl } }
      if (response.success && response.data && response.data.reportUrl) {
        const reportUrl = response.data.reportUrl;
        // Extract filename from the reportUrl (e.g., "/api/v1/reports/download/test-report-123.pdf")
        const filename = reportUrl.split('/').pop();
        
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
        
        console.log('Report downloaded successfully');
      } else {
        console.error('Invalid response structure:', response);
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('Error generating report:', error);
      console.error('Error response:', error.response?.data);
      setError('Failed to generate report. Please try again.');
    } finally {
      setGeneratingReport(prev => ({ ...prev, [test.id]: false }));
    }
  };


  // Helper functions
  const getPatientName = (test) => {
    if (test.patient?.user) {
      return `${test.patient.user.firstName || ''} ${test.patient.user.lastName || ''}`.trim();
    }
    return 'Unknown Patient';
  };

  const getTestTypeName = (test) => {
    if (test.testType?.name) return test.testType.name;
    return 'N/A';
  };

  // Get status badge variant
  const getStatusBadge = (status) => {
    const statusMap = {
      'PENDING': 'warning',
      'PROCESSING': 'info', 
      'COMPLETED': 'success',
      'VALIDATED': 'primary'
    };
    return statusMap[status] || 'secondary';
  };

  // Get priority badge variant
  const getPriorityBadge = (priority) => {
    const priorityMap = {
      'low': 'success',
      'normal': 'primary',
      'high': 'warning',
      'urgent': 'danger'
    };
    return priorityMap[priority] || 'secondary';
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
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h5 className="text-muted mb-0">
            <i className="fas fa-vials me-2"></i>Test Handling
          </h5>
          <small className="text-muted">Manage and update your assigned patient tests</small>
        </div>
        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-primary"
            onClick={fetchMyTests}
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
                  placeholder="Search by patient name, test type, or test ID..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-3">
              <select
                className="form-select"
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="PROCESSING">Processing</option>
                <option value="COMPLETED">Completed</option>
                <option value="VALIDATED">Validated</option>
              </select>
            </div>
            <div className="col-md-3">
              <div className="d-flex justify-content-end align-items-center h-100">
                <small className="text-muted">
                  <i className="fas fa-list me-1"></i>
                  {tests.length} tests
                </small>
              </div>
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
              <h5 className="text-muted">No tests found</h5>
              <p className="text-muted">
                {filters.search || filters.status !== 'all' 
                  ? 'Try adjusting your search criteria' 
                  : 'No tests are currently assigned to you'}
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead className="table-light">
                  <tr>
                    <th>Test ID</th>
                    <th>Patient</th>
                    <th>Test Type</th>
                    <th>Status</th>
                    <th>Ordered Date</th>
                    <th>Result</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filterTests(tests).map((test) => (
                    <tr key={test.id}>
                      <td>
                        <code className="text-primary">{test.testNumber || `TID-${test.id.substring(0, 5)}`}</code>
                      </td>
                      <td>
                        <div>
                          <strong>{getPatientName(test)}</strong>
                          <br />
                          <small className="text-muted">{test.patient?.user?.email}</small>
                        </div>
                      </td>
                      <td>{getTestTypeName(test)}</td>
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
                        <div className="d-flex gap-1">
                          {/* Update Status Button */}
                          <button
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => {
                              setSelectedTest(test);
                              setNewStatus(test.status);
                              setShowStatusModal(true);
                            }}
                            title="Update Status"
                          >
                            <i className="fas fa-edit"></i>
                          </button>
                          
                          {/* Enter Result Button - Updated to use new modal */}
                          <button
                            className="btn btn-outline-success btn-sm"
                            onClick={() => openResultModal(test)}
                            title="Enter Result"
                          >
                            <i className="fas fa-flask"></i>
                          </button>
                          
                          {/* Generate Report Button - Only show if status is VALIDATED */}
                          {test.status === 'VALIDATED' && (
                            <button
                              className="btn btn-outline-info btn-sm"
                              onClick={() => handleGenerateReport(test)}
                              disabled={generatingReport[test.id]}
                              title="Generate Report"
                            >
                              {generatingReport[test.id] ? (
                                <span className="spinner-border spinner-border-sm" role="status"></span>
                              ) : (
                                <i className="fas fa-file-pdf"></i>
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Status Update Modal */}
      <Modal show={showStatusModal} onHide={() => setShowStatusModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Update Test Status</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedTest && (
            <>
              <p><strong>Test ID:</strong> {selectedTest.testNumber || `TID-${selectedTest.id.substring(0, 5)}`}</p>
              <p><strong>Patient:</strong> {getPatientName(selectedTest)}</p>
              <p><strong>Test Type:</strong> {getTestTypeName(selectedTest)}</p>
              
              <Form.Group>
                <Form.Label>New Status</Form.Label>
                <Form.Select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                >
                  <option value="PENDING">Pending</option>
                  <option value="PROCESSING">Processing</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="VALIDATED">Validated</option>
                </Form.Select>
              </Form.Group>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowStatusModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleStatusUpdate}>
            Update Status
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Result Update Modal */}
      {showResultModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="fas fa-flask me-2"></i>
                  Update Test Results: {editingTestResult && getTestTypeName(editingTestResult)}
                </h5>
                <button type="button" className="btn-close" onClick={resetResultForm}></button>
              </div>
              <form onSubmit={handleResultSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <p className="text-muted mb-3">
                      <i className="fas fa-info-circle me-1"></i>
                      Enter test parameters and their corresponding results. The data will be stored as key-value pairs.
                    </p>
                    
                    {/* Patient Info */}
                    <div className="alert alert-light border mb-3">
                      <div className="row">
                        <div className="col-md-6">
                          <strong>Patient:</strong> {editingTestResult && getPatientName(editingTestResult)}
                        </div>
                        <div className="col-md-6">
                          <strong>Test Type:</strong> {editingTestResult && getTestTypeName(editingTestResult)}
                        </div>
                      </div>
                    </div>

                    {/* Results Table */}
                    <div className="table-responsive">
                      <table className="table table-bordered">
                        <thead className="table-light">
                          <tr>
                            <th style={{ width: '40%' }}>
                              Parameter <span className="text-danger">*</span>
                            </th>
                            <th style={{ width: '40%' }}>
                              Result (With unit)<span className="text-danger">*</span>
                            </th>
                            <th style={{ width: '20%' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {resultRows.map((row, index) => (
                            <tr key={index}>
                              <td>
                                <input
                                  type="text"
                                  className="form-control"
                                  placeholder="e.g., Platelets, Hemoglobin"
                                  value={row.parameter}
                                  onChange={(e) => updateResultRow(index, 'parameter', e.target.value)}
                                />
                              </td>
                              <td>
                                <input
                                  type="text"
                                  className="form-control"
                                  placeholder="e.g., 250,000/μL, 14.5 g/dL"
                                  value={row.result}
                                  onChange={(e) => updateResultRow(index, 'result', e.target.value)}
                                  onFocus={() => setActiveResultIndex(index)}
                                  onBlur={() => {
                                    setTimeout(() => {
                                      if (document.activeElement.tagName !== 'BUTTON') {
                                        setActiveResultIndex(-1);
                                      }
                                    }, 100);
                                  }}
                                  style={activeResultIndex === index ? { borderColor: '#0d6efd', boxShadow: '0 0 0 0.2rem rgba(13, 110, 253, 0.25)' } : {}}
                                />
                              </td>
                              <td>
                                <div className="btn-group btn-group-sm w-100">
                                  <button
                                    type="button"
                                    className="btn btn-outline-success"
                                    onClick={addResultRow}
                                    title="Add Row"
                                  >
                                    <i className="fas fa-plus"></i>
                                  </button>
                                  {resultRows.length > 1 && (
                                    <button
                                      type="button"
                                      className="btn btn-outline-danger"
                                      onClick={() => removeResultRow(index)}
                                      title="Remove Row"
                                    >
                                      <i className="fas fa-trash"></i>
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Quick Add Common Units */}
                    <div className="mt-3">
                      <label className="form-label">Quick Add Common Units:</label>
                      <div className="d-flex flex-wrap gap-1">
                        {[
                          'mg/dL', 'g/dL', 'mmol/L', 'μmol/L', 'ng/mL', 'pg/mL',
                          'IU/L', 'U/L', 'mEq/L', '/μL', 'cells/μL', '%',
                          'mm/hr', 'seconds', 'mg/L', 'μg/dL', 'mU/L', 'pg/dL'
                        ].map(unit => (
                          <button
                            key={unit}
                            type="button"
                            className="btn btn-outline-secondary btn-sm"
                            onMouseDown={(e) => {
                              e.preventDefault();
                            }}
                            onClick={() => {
                              if (activeResultIndex !== -1) {
                                const currentValue = resultRows[activeResultIndex].result;
                                const focusedInput = document.activeElement;
                                let cursorPosition = currentValue.length;
                                
                                if (focusedInput && focusedInput.tagName === 'INPUT' && 
                                    focusedInput.placeholder.includes('250,000/μL')) {
                                  cursorPosition = focusedInput.selectionStart || focusedInput.selectionEnd || currentValue.length;
                                }
                                
                                const beforeCursor = currentValue.slice(0, cursorPosition);
                                const afterCursor = currentValue.slice(cursorPosition);
                                const needsSpace = beforeCursor.trim() && !beforeCursor.endsWith(' ');
                                const newValue = beforeCursor + (needsSpace ? ' ' : '') + unit + afterCursor;
                                
                                updateResultRow(activeResultIndex, 'result', newValue);
                                
                                setTimeout(() => {
                                  if (focusedInput && focusedInput.tagName === 'INPUT') {
                                    focusedInput.focus();
                                    const newCursorPosition = cursorPosition + (needsSpace ? 1 : 0) + unit.length;
                                    focusedInput.setSelectionRange(newCursorPosition, newCursorPosition);
                                  }
                                }, 0);
                              }
                            }}
                            title={`Add ${unit} unit (click in a result field first)`}
                          >
                            {unit}
                          </button>
                        ))}
                      </div>
                      <div className="mt-2">
                        <small className="text-muted">
                          <i className="fas fa-info-circle me-1"></i>
                          <strong>Click in a result field first</strong> (it will be highlighted in blue), then click a unit to insert it at your cursor position.
                        </small>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={resetResultForm}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-warning" 
                    disabled={loading || resultRows.every(row => !row.parameter.trim() || !row.result.trim())}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Updating Results...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-flask me-2"></i>
                        Update Results
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TestsHandling;