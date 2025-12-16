import React, { useState, useEffect } from 'react';
import { getAllRefunds, approveRefund, rejectRefund } from '../../api/refundApi';

const RefundManagement = () => {
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    page: 1,
    limit: 10,
  });
  const [pagination, setPagination] = useState(null);
  const [selectedRefund, setSelectedRefund] = useState(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectNotes, setRejectNotes] = useState('');

  useEffect(() => {
    fetchRefunds();
  }, [filters]);

  const fetchRefunds = async () => {
    try {
      setLoading(true);
      const response = await getAllRefunds(filters);
      setRefunds(response.data);
      setPagination(response.pagination);
      setError(null);
    } catch (err) {
      setError('Failed to fetch refunds');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (refundId) => {
    if (!window.confirm('Are you sure you want to approve this refund?')) {
      return;
    }

    try {
      await approveRefund(refundId);
      alert('Refund approved successfully!');
      fetchRefunds();
    } catch (err) {
      alert('Failed to approve refund');
      console.error(err);
    }
  };

  const handleRejectClick = (refund) => {
    setSelectedRefund(refund);
    setRejectNotes('');
    setShowRejectModal(true);
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    try {
      await rejectRefund(selectedRefund.id, rejectNotes);
      alert('Refund rejected successfully!');
      setShowRejectModal(false);
      fetchRefunds();
    } catch (err) {
      alert('Failed to reject refund');
      console.error(err);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      PENDING: 'bg-warning text-dark',
      APPROVED: 'bg-success',
      REJECTED: 'bg-danger',
      COMPLETED: 'bg-info',
    };
    return badges[status] || 'bg-secondary';
  };

  if (loading && !refunds.length) {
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
            <i className="fas fa-undo me-2"></i>
            Refund Management
          </h5>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Filter by Status</label>
              <select
                className="form-select"
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
              >
                <option value="">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">&nbsp;</label>
              <button
                className="btn btn-primary w-100"
                onClick={() => fetchRefunds()}
              >
                <i className="fas fa-sync me-2"></i>
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Refunds Table */}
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
                  <th>Original Amount</th>
                  <th>Refund Amount</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {refunds.map((refund) => (
                  <tr key={refund.id}>
                    <td>
                      {refund.payment?.patient?.user?.firstName}{' '}
                      {refund.payment?.patient?.user?.lastName}
                    </td>
                    <td>{refund.payment?.patient?.patientId}</td>
                    <td>{refund.payment?.patientTest?.testType?.name || 'N/A'}</td>
                    <td>LKR {parseFloat(refund.payment?.amount || 0).toFixed(2)}</td>
                    <td>LKR {parseFloat(refund.amount).toFixed(2)}</td>
                    <td>
                      <div className="text-truncate" style={{ maxWidth: '200px' }} title={refund.reason}>
                        {refund.reason}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadge(refund.status)}`}>
                        {refund.status}
                      </span>
                    </td>
                    <td>{new Date(refund.createdAt).toLocaleDateString()}</td>
                    <td>
                      {refund.status === 'PENDING' && (
                        <div className="btn-group btn-group-sm" role="group">
                          <button
                            className="btn btn-success"
                            onClick={() => handleApprove(refund.id)}
                            title="Approve Refund"
                          >
                            <i className="fas fa-check"></i> Approve
                          </button>
                          <button
                            className="btn btn-danger"
                            onClick={() => handleRejectClick(refund)}
                            title="Reject Refund"
                          >
                            <i className="fas fa-times"></i> Reject
                          </button>
                        </div>
                      )}
                      {refund.status !== 'PENDING' && (
                        <button
                          className="btn btn-sm btn-info"
                          onClick={() => alert(`Processed by: ${refund.processor?.username || 'System'}\nNotes: ${refund.notes || 'N/A'}`)}
                        >
                          <i className="fas fa-info-circle"></i> Details
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {refunds.length === 0 && !loading && (
              <div className="text-center py-5 text-muted">
                <i className="fas fa-inbox fa-3x mb-3"></i>
                <p>No refund requests found</p>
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

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title">Reject Refund Request</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowRejectModal(false)}
                ></button>
              </div>
              <form onSubmit={handleRejectSubmit}>
                <div className="modal-body">
                  <div className="alert alert-warning">
                    <i className="fas fa-exclamation-triangle me-2"></i>
                    You are about to reject this refund request. Please provide a reason.
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Patient</label>
                    <input
                      type="text"
                      className="form-control"
                      value={`${selectedRefund?.payment?.patient?.user?.firstName} ${selectedRefund?.payment?.patient?.user?.lastName}`}
                      disabled
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Refund Amount</label>
                    <input
                      type="text"
                      className="form-control"
                      value={`LKR ${parseFloat(selectedRefund?.amount || 0).toFixed(2)}`}
                      disabled
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Rejection Reason *</label>
                    <textarea
                      className="form-control"
                      rows="4"
                      value={rejectNotes}
                      onChange={(e) => setRejectNotes(e.target.value)}
                      placeholder="Enter reason for rejection..."
                      required
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowRejectModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-danger">
                    <i className="fas fa-times me-2"></i>
                    Reject Refund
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

export default RefundManagement;