import React, { useState, useEffect } from 'react';
import { Card, Table, Badge, Alert, Spinner } from 'react-bootstrap';
import { Clock, Package } from 'lucide-react';
import inventoryApi from '../../api/inventoryApi';

const TestInventoryUsageHistory = ({ patientTestId }) => {
  const [usageHistory, setUsageHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (patientTestId) {
      fetchUsageHistory();
    }
  }, [patientTestId]);

  const fetchUsageHistory = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await inventoryApi.getTestInventoryUsage(patientTestId);
      setUsageHistory(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch usage history');
      console.error('Error fetching usage history:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Card className="mb-3">
        <Card.Body className="text-center">
          <Spinner animation="border" size="sm" className="me-2" />
          Loading usage history...
        </Card.Body>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert variant="danger" className="mb-3">
        {error}
      </Alert>
    );
  }

  if (!usageHistory || usageHistory.length === 0) {
    return (
      <Alert variant="info" className="mb-3">
        <Package className="me-2" size={18} />
        No inventory items were used for this test.
      </Alert>
    );
  }

  return (
    <Card>
      <Card.Header className="d-flex align-items-center justify-content-between">
        <h5 className="mb-0">
          <Package className="me-2" size={20} />
          Inventory Usage History
        </h5>
        <Badge bg="primary">{usageHistory.length} item(s) used</Badge>
      </Card.Header>
      <Card.Body className="p-0">
        <Table responsive hover className="mb-0">
          <thead className="table-light">
            <tr>
              <th>Item Code</th>
              <th>Item Name</th>
              <th>Category</th>
              <th>Quantity Used</th>
              <th>Date & Time</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {usageHistory.map((usage) => (
              <tr key={usage.id}>
                <td>
                  <code>{usage.inventory.itemCode}</code>
                </td>
                <td>{usage.inventory.name}</td>
                <td>
                  <Badge bg="secondary">{usage.inventory.category}</Badge>
                </td>
                <td>
                  <strong>{parseFloat(usage.quantityUsed).toFixed(3)}</strong> {usage.inventory.unit}
                </td>
                <td>
                  <div className="d-flex align-items-center">
                    <Clock className="me-2 text-muted" size={16} />
                    <small>{formatDate(usage.loggedAt)}</small>
                  </div>
                </td>
                <td>
                  <small className="text-muted">{usage.notes || '-'}</small>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card.Body>
      <Card.Footer className="bg-light">
        <small className="text-muted">
          <strong>Total items deducted:</strong> {usageHistory.length} | 
          <strong className="ms-2">Last update:</strong> {formatDate(usageHistory[0]?.loggedAt)}
        </small>
      </Card.Footer>
    </Card>
  );
};

export default TestInventoryUsageHistory;
