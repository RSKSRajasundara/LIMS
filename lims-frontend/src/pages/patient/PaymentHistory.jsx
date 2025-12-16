import React, { useState, useEffect } from 'react';
import { getAllPayments, generateReceipt } from '../../api/paymentApi';
import { useAuth } from '../../hooks/useAuth';

const PaymentHistory = () => {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generatingReceipt, setGeneratingReceipt] = useState({});
  const [filters, setFilters] = useState({
    status: '',
    search: '',
    page: 1,
    limit: 10
  });
  const [pagination, setPagination] = useState(null);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [refundReason, setRefundReason] = useState('');

  useEffect(() => {
    fetchPayments();
  }, [filters.status, filters.search, filters.page]);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const response = await getAllPayments({
        ...filters,
        patientId: user?.patient?.id
      });
      
      // Backend returns { success: true, data: payments[], pagination: {...} }
      const paymentsData = response.data || [];
      
      setPayments(paymentsData);
      setPagination(response.pagination || null);
    } catch (error) {
      console.error('Error fetching payments:', error);
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReceipt = async (payment) => {
    try {
      setGeneratingReceipt({ ...generatingReceipt, [payment.id]: true });
      
      // Check if receipt already exists
      if (payment.receiptUrl) {
        // Open existing receipt
        window.open(`http://localhost:5000${payment.receiptUrl}`, '_blank');
      } else {
        // Generate new receipt
        const response = await generateReceipt(payment.id);
        if (response.success && response.data.receiptUrl) {
          window.open(`http://localhost:5000${response.data.receiptUrl}`, '_blank');
          // Refresh payments to update receiptUrl
          fetchPayments();
        } else {
          throw new Error(response.message || 'Receipt generation failed');
        }
      }
    } catch (error) {
      console.error('Error downloading receipt:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to download receipt. Please try again.';
      alert(errorMessage);
    } finally {
      setGeneratingReceipt({ ...generatingReceipt, [payment.id]: false });
    }
  };

  const handleRequestRefund = (payment) => {
    setSelectedPayment(payment);
    setRefundReason('');
    setShowRefundModal(true);
  };

  const handleSubmitRefund = async (e) => {
    e.preventDefault();
    
    if (!selectedPayment) {
      alert('Please select a payment from the table to request a refund');
      return;
    }
    
    if (!refundReason.trim()) {
      alert('Please provide a reason for the refund request');
      return;
    }

    try {
      const { createRefund } = await import('../../api/refundApi');
      const response = await createRefund({
        paymentId: selectedPayment.id,
        amount: parseFloat(selectedPayment.amount),
        reason: refundReason,
        notes: 'Patient requested refund'
      });
      
      alert('Refund request submitted successfully! Our team will review it shortly.');
      setShowRefundModal(false);
      setSelectedPayment(null);
      setRefundReason('');
      fetchPayments(); // Refresh the payments list
    } catch (error) {
      console.error('Error submitting refund request:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to submit refund request. Please try again.';
      alert(errorMessage);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      COMPLETED: 'bg-success',
      REFUNDED: 'bg-secondary'
    };
    return badges[status] || 'bg-secondary';
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      <div className="row mb-4">
        <div className="col">
          <h5 className="mb-0">
            <i className="fas fa-credit-card me-2"></i>
            My Payment History
          </h5>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Search</label>
              <input
                type="text"
                className="form-control"
                placeholder="Search by test name..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Filter by Status</label>
              <select
                className="form-select"
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
              >
                <option value="">All Statuses</option>
                <option value="COMPLETED">Completed</option>
                <option value="REFUNDED">Refunded</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">&nbsp;</label>
              <button
                className="btn btn-secondary w-100"
                onClick={() => setFilters({ status: '', search: '', page: 1, limit: 10 })}
              >
                <i className="fas fa-times me-2"></i>
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Payments Table */}
      <div className="card">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Test ID</th>
                  <th>Test Name</th>
                  <th>Amount</th>
                  <th>Payment Method</th>
                  <th>Status</th>
                  <th>Date & Time</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-4">
                      <i className="fas fa-inbox fa-3x text-muted mb-3 d-block"></i>
                      <p className="text-muted">No payment records found</p>
                    </td>
                  </tr>
                ) : (
                  payments.map((payment) => (
                    <tr key={payment.id}>
                      <td>
                        <small className="text-muted">#{payment.id.substring(0, 8)}</small>
                      </td>
                      <td>
                        <code className="text-primary">{payment.patientTest?.id?.substring(0, 8) || 'N/A'}</code>
                      </td>
                      <td>{payment.patientTest?.testType?.name || 'N/A'}</td>
                      <td>
                        <strong>LKR {parseFloat(payment.amount).toFixed(2)}</strong>
                      </td>
                      <td>
                        <span className="badge bg-secondary">
                          {payment.paymentMethod}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadge(payment.status)}`}>
                          {payment.status}
                        </span>
                      </td>
                      <td>
                        <div>{new Date(payment.createdAt).toLocaleDateString()}</div>
                        <small className="text-muted">
                          {new Date(payment.createdAt).toLocaleTimeString()}
                        </small>
                      </td>
                      <td>
                        <div className="d-flex gap-2">
                          {/* Download Receipt Button */}
                          <button
                            className="btn btn-sm btn-success"
                            onClick={() => handleDownloadReceipt(payment)}
                            disabled={generatingReceipt[payment.id]}
                            title="Download Receipt"
                          >
                            {generatingReceipt[payment.id] ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                                Generating...
                              </>
                            ) : (
                              <>
                                <i className="fas fa-download me-1"></i>
                                Receipt
                              </>
                            )}
                          </button>
                          
                          {/* Request Refund Button - Only for COMPLETED payments */}
                          {payment.status === 'COMPLETED' && (
                            <button
                              className="btn btn-sm btn-warning"
                              onClick={() => handleRequestRefund(payment)}
                              title="Request Refund"
                            >
                              <i className="fas fa-undo me-1"></i>
                              Refund
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <nav className="mt-4">
              <ul className="pagination justify-content-center">
                <li className={`page-item ${pagination.page === 1 ? 'disabled' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => setFilters({ ...filters, page: pagination.page - 1 })}
                  >
                    Previous
                  </button>
                </li>
                {[...Array(pagination.totalPages)].map((_, i) => (
                  <li key={i} className={`page-item ${pagination.page === i + 1 ? 'active' : ''}`}>
                    <button
                      className="page-link"
                      onClick={() => setFilters({ ...filters, page: i + 1 })}
                    >
                      {i + 1}
                    </button>
                  </li>
                ))}
                <li className={`page-item ${pagination.page === pagination.totalPages ? 'disabled' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => setFilters({ ...filters, page: pagination.page + 1 })}
                  >
                    Next
                  </button>
                </li>
              </ul>
            </nav>
          )}
        </div>
      </div>

      {/* Refund Request Modal */}
      {showRefundModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="fas fa-undo me-2"></i>
                  Request Refund
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => {
                    setShowRefundModal(false);
                    setSelectedPayment(null);
                    setRefundReason('');
                  }}
                ></button>
              </div>
              <form onSubmit={handleSubmitRefund}>
                <div className="modal-body">
                  {selectedPayment ? (
                    <>
                      <div className="alert alert-info">
                        <strong>Payment Details:</strong>
                        <div className="mt-2">
                          <div>Test: {selectedPayment.patientTest?.testType?.name}</div>
                          <div>Amount: LKR {parseFloat(selectedPayment.amount).toFixed(2)}</div>
                          <div>Date: {new Date(selectedPayment.createdAt).toLocaleDateString()}</div>
                        </div>
                      </div>
                      <div className="mb-3">
                        <label className="form-label">Reason for Refund <span className="text-danger">*</span></label>
                        <textarea
                          className="form-control"
                          rows="4"
                          value={refundReason}
                          onChange={(e) => setRefundReason(e.target.value)}
                          placeholder="Please explain why you are requesting a refund..."
                          required
                        ></textarea>
                      </div>
                      <div className="alert alert-warning">
                        <i className="fas fa-info-circle me-2"></i>
                        <small>
                          Your refund request will be reviewed by our team. You will be notified once it's processed.
                        </small>
                      </div>
                    </>
                  ) : (
                    <div className="mb-3">
                      <p>Please select a payment from your history to request a refund, or provide details below:</p>
                      <div className="mb-3">
                        <label className="form-label">Reason for Refund <span className="text-danger">*</span></label>
                        <textarea
                          className="form-control"
                          rows="4"
                          value={refundReason}
                          onChange={(e) => setRefundReason(e.target.value)}
                          placeholder="Please explain your refund request in detail..."
                          required
                        ></textarea>
                      </div>
                    </div>
                  )}
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setShowRefundModal(false);
                      setSelectedPayment(null);
                      setRefundReason('');
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-warning">
                    <i className="fas fa-paper-plane me-2"></i>
                    Submit Request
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

export default PaymentHistory;
