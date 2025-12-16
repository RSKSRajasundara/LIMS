import React, { useState, useEffect } from 'react';
import { Card, Table, Badge, Alert, Spinner } from 'react-bootstrap';
import { CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import inventoryApi from '../../api/inventoryApi';

const TestInventoryRequirements = ({ testTypeId, testTypeName }) => {
  const [requirements, setRequirements] = useState([]);
  const [validation, setValidation] = useState(null);
  const [maxTests, setMaxTests] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (testTypeId) {
      fetchInventoryData();
    }
  }, [testTypeId]);

  const fetchInventoryData = async () => {
    try {
      setLoading(true);
      setError('');

      const [reqData, validationData, maxTestsData] = await Promise.all([
        inventoryApi.getTestTypeRequirements(testTypeId),
        inventoryApi.validateInventoryForTest(testTypeId),
        inventoryApi.calculateMaxTests(testTypeId)
      ]);

      setRequirements(reqData.data);
      setValidation(validationData.data);
      setMaxTests(maxTestsData.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch inventory data');
      console.error('Error fetching inventory data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStockStatusBadge = (item) => {
    const stockPercentage = (item.currentStock / item.minimumStock) * 100;
    
    if (stockPercentage <= 50) {
      return <Badge bg="danger">Critical</Badge>;
    } else if (stockPercentage <= 100) {
      return <Badge bg="warning" text="dark">Low</Badge>;
    } else {
      return <Badge bg="success">Sufficient</Badge>;
    }
  };

  const getAvailabilityIcon = (testsAvailable) => {
    if (testsAvailable === Infinity) {
      return <CheckCircle className="text-success" size={20} />;
    } else if (testsAvailable > 10) {
      return <CheckCircle className="text-success" size={20} />;
    } else if (testsAvailable > 0) {
      return <AlertTriangle className="text-warning" size={20} />;
    } else {
      return <XCircle className="text-danger" size={20} />;
    }
  };

  if (loading) {
    return (
      <Card className="mb-3">
        <Card.Body className="text-center">
          <Spinner animation="border" size="sm" className="me-2" />
          Loading inventory requirements...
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

  if (!requirements || requirements.length === 0) {
    return (
      <Alert variant="info" className="mb-3">
        <CheckCircle className="me-2" size={18} />
        No inventory items required for this test type.
      </Alert>
    );
  }

  return (
    <>
      {/* Overall Status Alert */}
      {validation && (
        <Alert 
          variant={validation.sufficient ? 'success' : 'danger'} 
          className="mb-3 d-flex align-items-center"
        >
          {validation.sufficient ? (
            <CheckCircle className="me-2" size={20} />
          ) : (
            <XCircle className="me-2" size={20} />
          )}
          <div className="flex-grow-1">
            <strong>{validation.message}</strong>
            {!validation.sufficient && validation.insufficientItems && (
              <div className="mt-2">
                <small>
                  Insufficient items:
                  <ul className="mb-0 mt-1">
                    {validation.insufficientItems.map((item, idx) => (
                      <li key={idx}>
                        {item.itemName}: Need {item.required}{item.unit}, Available {item.available}{item.unit}
                      </li>
                    ))}
                  </ul>
                </small>
              </div>
            )}
          </div>
        </Alert>
      )}

      {/* Max Tests Card */}
      {maxTests && maxTests.maxTests !== Infinity && (
        <Card className="mb-3 border-primary">
          <Card.Body>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <h6 className="mb-1">Maximum Tests Available</h6>
                <p className="text-muted mb-0">{maxTests.message}</p>
              </div>
              <div className="text-end">
                <h3 className={`mb-0 ${maxTests.maxTests === 0 ? 'text-danger' : maxTests.maxTests < 5 ? 'text-warning' : 'text-success'}`}>
                  {maxTests.maxTests}
                </h3>
                <small className="text-muted">tests</small>
              </div>
            </div>
            {maxTests.limitingFactor && (
              <Alert variant="warning" className="mt-3 mb-0">
                <small>
                  <strong>Limiting factor:</strong> {maxTests.limitingFactor.itemName} ({maxTests.limitingFactor.itemCode})
                  <br />
                  Current stock: {maxTests.limitingFactor.currentStock}{maxTests.limitingFactor.unit}, 
                  Required per test: {maxTests.limitingFactor.requiredPerTest}{maxTests.limitingFactor.unit}
                </small>
              </Alert>
            )}
          </Card.Body>
        </Card>
      )}

      {/* Inventory Requirements Table */}
      <Card>
        <Card.Header>
          <h5 className="mb-0">Inventory Requirements for {testTypeName}</h5>
        </Card.Header>
        <Card.Body className="p-0">
          <Table responsive hover className="mb-0">
            <thead className="table-light">
              <tr>
                <th>Item Code</th>
                <th>Item Name</th>
                <th>Category</th>
                <th>Required/Test</th>
                <th>Current Stock</th>
                <th>Tests Available</th>
                <th>Status</th>
                <th>Required</th>
              </tr>
            </thead>
            <tbody>
              {requirements.map((item) => (
                <tr key={item.inventoryId}>
                  <td>
                    <code>{item.itemCode}</code>
                  </td>
                  <td>{item.itemName}</td>
                  <td>
                    <Badge bg="secondary">{item.category}</Badge>
                  </td>
                  <td>
                    <strong>{item.quantityPerTest}</strong> {item.unit}
                  </td>
                  <td>
                    <strong className={item.currentStock <= item.minimumStock ? 'text-danger' : ''}>
                      {item.currentStock}
                    </strong> {item.unit}
                    <br />
                    <small className="text-muted">Min: {item.minimumStock}{item.unit}</small>
                  </td>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      {getAvailabilityIcon(item.testsAvailable)}
                      <span className={item.testsAvailable === 0 ? 'text-danger fw-bold' : ''}>
                        {item.testsAvailable === Infinity ? '∞' : item.testsAvailable}
                      </span>
                    </div>
                  </td>
                  <td>
                    {getStockStatusBadge(item)}
                  </td>
                  <td>
                    {item.isRequired ? (
                      <Badge bg="danger">Required</Badge>
                    ) : (
                      <Badge bg="secondary">Optional</Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
        {requirements.some(r => r.notes) && (
          <Card.Footer className="bg-light">
            <small className="text-muted">
              <strong>Notes:</strong>
              <ul className="mb-0 mt-1">
                {requirements
                  .filter(r => r.notes)
                  .map((r, idx) => (
                    <li key={idx}>
                      {r.itemName}: {r.notes}
                    </li>
                  ))}
              </ul>
            </small>
          </Card.Footer>
        )}
      </Card>
    </>
  );
};

export default TestInventoryRequirements;
