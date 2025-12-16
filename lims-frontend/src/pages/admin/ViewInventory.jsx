import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { inventoryAPI } from '../../api/inventoryApi';

const ViewInventory = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInventoryItem();
  }, [id]);

  const fetchInventoryItem = async () => {
    try {
      setLoading(true);
      const response = await inventoryAPI.getInventoryById(id);
      if (response.data.success) {
        setItem(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching inventory item:', error);
      alert('Failed to load inventory item');
    } finally {
      setLoading(false);
    }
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

  if (!item) {
    return (
      <div className="container-fluid py-4">
        <div className="alert alert-danger">Inventory item not found</div>
        <button className="btn btn-secondary" onClick={() => navigate('/admin/inventory')}>
          <i className="fas fa-arrow-left me-2"></i>Back to List
        </button>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      <div className="row mb-4">
        <div className="col">
          <h5 className="mb-0">
            <i className="fas fa-eye me-2"></i>
            Inventory Item Details
          </h5>
        </div>
        <div className="col-auto">
          <button className="btn btn-secondary me-2" onClick={() => navigate('/admin/inventory')}>
            <i className="fas fa-arrow-left me-2"></i>Back to List
          </button>
          <button className="btn btn-warning me-2" onClick={() => navigate(`/admin/inventory/edit/${item.id}`)}>
            <i className="fas fa-edit me-2"></i>Edit
          </button>
          <button className="btn btn-success" onClick={() => navigate(`/admin/inventory/adjust/${item.id}`)}>
            <i className="fas fa-exchange-alt me-2"></i>Adjust Stock
          </button>
        </div>
      </div>

      <div className="row">
        <div className="col-md-6">
          <div className="card mb-4">
            <div className="card-header">
              <h6 className="mb-0">Basic Information</h6>
            </div>
            <div className="card-body">
              <table className="table table-borderless">
                <tbody>
                  <tr>
                    <th width="40%">Item Code:</th>
                    <td><strong>{item.itemCode}</strong></td>
                  </tr>
                  <tr>
                    <th>Name:</th>
                    <td>{item.name}</td>
                  </tr>
                  <tr>
                    <th>Category:</th>
                    <td><span className="badge bg-primary">{item.category}</span></td>
                  </tr>
                  <tr>
                    <th>Description:</th>
                    <td>{item.description || 'N/A'}</td>
                  </tr>
                  <tr>
                    <th>Manufacturer:</th>
                    <td>{item.manufacturer || 'N/A'}</td>
                  </tr>
                  <tr>
                    <th>Catalog Number:</th>
                    <td>{item.catalogNumber || 'N/A'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card mb-4">
            <div className="card-header">
              <h6 className="mb-0">Stock Information</h6>
            </div>
            <div className="card-body">
              <table className="table table-borderless">
                <tbody>
                  <tr>
                    <th width="40%">Current Quantity:</th>
                    <td><strong className="text-primary">{parseFloat(item.quantity).toFixed(2)} {item.unit}</strong></td>
                  </tr>
                  <tr>
                    <th>Minimum Stock:</th>
                    <td>{parseFloat(item.minimumStock).toFixed(2)} {item.unit}</td>
                  </tr>
                  <tr>
                    <th>Reorder Level:</th>
                    <td>{item.reorderLevel ? `${parseFloat(item.reorderLevel).toFixed(2)} ${item.unit}` : 'N/A'}</td>
                  </tr>
                  <tr>
                    <th>Unit Price:</th>
                    <td>{item.unitPrice ? `LKR ${parseFloat(item.unitPrice).toFixed(2)}` : 'N/A'}</td>
                  </tr>
                  <tr>
                    <th>Lot Number:</th>
                    <td>{item.lotNumber || 'N/A'}</td>
                  </tr>
                  <tr>
                    <th>Batch Number:</th>
                    <td>{item.batchNumber || 'N/A'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card mb-4">
            <div className="card-header">
              <h6 className="mb-0">Dates & Storage</h6>
            </div>
            <div className="card-body">
              <table className="table table-borderless">
                <tbody>
                  <tr>
                    <th width="40%">Purchase Date:</th>
                    <td>{item.purchaseDate ? new Date(item.purchaseDate).toLocaleDateString() : 'N/A'}</td>
                  </tr>
                  <tr>
                    <th>Expiry Date:</th>
                    <td>{item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : 'N/A'}</td>
                  </tr>
                  <tr>
                    <th>Storage Location:</th>
                    <td>{item.storageLocation || 'N/A'}</td>
                  </tr>
                  <tr>
                    <th>Storage Conditions:</th>
                    <td>{item.storageConditions || 'N/A'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card mb-4">
            <div className="card-header">
              <h6 className="mb-0">Supplier Information</h6>
            </div>
            <div className="card-body">
              <table className="table table-borderless">
                <tbody>
                  <tr>
                    <th width="40%">Supplier:</th>
                    <td>{item.supplier?.name || 'N/A'}</td>
                  </tr>
                  {item.supplier && (
                    <>
                      <tr>
                        <th>Contact:</th>
                        <td>{item.supplier.contactPerson || 'N/A'}</td>
                      </tr>
                      <tr>
                        <th>Phone:</th>
                        <td>{item.supplier.phoneNumber || 'N/A'}</td>
                      </tr>
                      <tr>
                        <th>Email:</th>
                        <td>{item.supplier.email || 'N/A'}</td>
                      </tr>
                    </>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {item.notes && (
          <div className="col-12">
            <div className="card mb-4">
              <div className="card-header">
                <h6 className="mb-0">Notes</h6>
              </div>
              <div className="card-body">
                <p className="mb-0">{item.notes}</p>
              </div>
            </div>
          </div>
        )}

        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h6 className="mb-0">System Information</h6>
            </div>
            <div className="card-body">
              <table className="table table-borderless mb-0">
                <tbody>
                  <tr>
                    <th width="20%">Status:</th>
                    <td>
                      <span className={`badge ${item.isActive ? 'bg-success' : 'bg-secondary'}`}>
                        {item.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <th>Created:</th>
                    <td>{new Date(item.createdAt).toLocaleString()}</td>
                  </tr>
                  <tr>
                    <th>Last Updated:</th>
                    <td>{new Date(item.updatedAt).toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewInventory;
