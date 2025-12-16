import React, { useState, useEffect, useCallback } from 'react';
import { 
  getAllPayments, 
  updatePaymentStatus, 
  generateReceipt, 
  sendPaymentReminder,
  getPaymentStats 
} from '../../api/paymentApi';
import { createRefund } from '../../api/refundApi';

const PaymentManagement = () => {
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [generatingReceipt, setGeneratingReceipt] = useState({});
  const [filters, setFilters] = useState({
    status: '',
    search: '',
    page: 1,
    limit: 10,
  });
  const [pagination, setPagination] = useState(null);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundData, setRefundData] = useState({
    amount: '',
    reason: '',
    notes: '',
  });

  // Debounce search to avoid fetching on every keystroke
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchPayments();
    }, 500); // Wait 500ms after user stops typing

    return () => clearTimeout(timeoutId);
  }, [filters.search, filters.status, filters.page]);

  // Fetch stats only once on mount
  useEffect(() => {
    fetchStats();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const response = await getAllPayments(filters);
      setPayments(response.data);
      setPagination(response.pagination);
      setError(null);
    } catch (err) {
      setError('Failed to fetch payments');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await getPaymentStats();
      setStats(response.data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const handleStatusChange = async (paymentId, newStatus) => {
    try {
      await updatePaymentStatus(paymentId, newStatus);
      alert(`Payment status updated to ${newStatus}`);
      fetchPayments();
      fetchStats();
    } catch (err) {
      alert('Failed to update payment status');
      console.error(err);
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
        }
      }
    } catch (err) {
      alert('Failed to download receipt');
      console.error(err);
    } finally {
      setGeneratingReceipt({ ...generatingReceipt, [payment.id]: false });
    }
  };

  const handleSendReminder = async (paymentId) => {
    try {
      await sendPaymentReminder(paymentId);
      alert('Payment reminder sent successfully!');
    } catch (err) {
      alert('Failed to send reminder');
      console.error(err);
    }
  };

  const handleRefundClick = (payment) => {
    setSelectedPayment(payment);
    setRefundData({
      amount: parseFloat(payment.amount),
      reason: '',
      notes: '',
    });
    setShowRefundModal(true);
  };

  const handleRefundSubmit = async (e) => {
    e.preventDefault();
    try {
      await createRefund({
        paymentId: selectedPayment.id,
        ...refundData,
      });
      alert('Refund request created successfully!');
      setShowRefundModal(false);
      fetchPayments();
    } catch (err) {
      alert('Failed to create refund request');
      console.error(err);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      COMPLETED: 'bg-success',
      REFUNDED: 'bg-secondary',
    };
    return badges[status] || 'bg-secondary';
  };

  if (loading && !payments.length) {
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
          <h2 className="mb-0">
            <i className="fas fa-money-bill-wave me-2"></i>
            Payment Management
          </h2>
        </div>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="row mb-4">
          <div className="col-md-3">
            <div className="card bg-success text-white">
              <div className="card-body">
                <h6 className="card-subtitle mb-2 opacity-75">Total Revenue</h6>
                <h3 className="card-title mb-0">
                  LKR {parseFloat(stats.totalRevenue).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-info text-white">
              <div className="card-body">
                <h6 className="card-subtitle mb-2 opacity-75">Total Payments</h6>
                <h3 className="card-title mb-0">
                  {stats.completedPayments}
                </h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-primary text-white">
              <div className="card-body">
                <h6 className="card-subtitle mb-2 opacity-75">Completed</h6>
                <h3 className="card-title mb-0">{stats.completedPayments}</h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card bg-secondary text-white">
              <div className="card-body">
                <h6 className="card-subtitle mb-2 opacity-75">Average Payment</h6>
                <h3 className="card-title mb-0">
                  LKR {parseFloat(stats.averagePayment || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </h3>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Search</label>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="fas fa-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by patient, test, ID..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
                />
              </div>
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
            <div className="col-md-2">
              <label className="form-label">&nbsp;</label>
              <button
                className="btn btn-primary w-100"
                onClick={() => fetchPayments()}
              >
                <i className="fas fa-sync me-2"></i>
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Payments Table */}
      <div className="card">
        <div className="card-body">
          {error && (
            <div className="alert alert-danger" role="alert">
              <i className="fas fa-exclamation-triangle me-2"></i>
              {error}
            </div>
          )}

          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Patient ID</th>
                  <th>Test</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td>
                      {payment.patient?.user?.firstName} {payment.patient?.user?.lastName}
                    </td>
                    <td>{payment.patient?.patientId}</td>
                    <td>{payment.patientTest?.testType?.name || 'N/A'}</td>
                    <td>LKR {parseFloat(payment.amount).toFixed(2)}</td>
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
                    <td>{new Date(payment.createdAt).toLocaleDateString()}</td>
                    <td>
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {payments.length === 0 && !loading && (
              <div className="text-center py-5 text-muted">
                <i className="fas fa-inbox fa-3x mb-3"></i>
                <p>No payments found</p>
              </div>
            )}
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

      {/* Refund Modal */}
      {showRefundModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Create Refund Request</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowRefundModal(false)}
                ></button>
              </div>
              <form onSubmit={handleRefundSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Patient</label>
                    <input
                      type="text"
                      className="form-control"
                      value={`${selectedPayment?.patient?.user?.firstName} ${selectedPayment?.patient?.user?.lastName}`}
                      disabled
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Amount</label>
                    <input
                      type="number"
                      className="form-control"
                      value={refundData.amount}
                      onChange={(e) => setRefundData({ ...refundData, amount: e.target.value })}
                      max={selectedPayment?.amount}
                      step="0.01"
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Reason</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={refundData.reason}
                      onChange={(e) => setRefundData({ ...refundData, reason: e.target.value })}
                      required
                    ></textarea>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Notes (Optional)</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      value={refundData.notes}
                      onChange={(e) => setRefundData({ ...refundData, notes: e.target.value })}
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowRefundModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Create Refund Request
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

export default PaymentManagement;