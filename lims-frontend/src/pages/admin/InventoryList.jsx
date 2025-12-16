import React, { useState, useEffect } from 'react';
import { inventoryAPI } from '../../api/inventoryApi';
import { supplierAPI } from '../../api/supplierApi';
import { useNavigate } from 'react-router-dom';
import './InventoryList.css';

const InventoryList = () => {
  console.log('🏥 InventoryList component mounted!');
  const navigate = useNavigate();
  const [inventory, setInventory] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    supplierId: '',
    search: '',
    lowStock: false,
    expiring: false
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  });

  useEffect(() => {
    fetchInventory();
    fetchSuppliers();
  }, [filters, pagination.page]);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const response = await inventoryAPI.getAllInventory({
        ...filters,
        page: pagination.page,
        limit: pagination.limit
      });
      
      if (response.data.success) {
        const items = response.data.data.items || [];
        const paginationData = response.data.data.pagination || {};
        
        setInventory(items);
        setPagination(prev => ({
          ...prev,
          total: paginationData.total || 0,
          totalPages: paginationData.totalPages || 0
        }));
      }
    } catch (error) {
      console.error('Error fetching inventory:', error);
      setInventory([]);
      alert('Failed to fetch inventory');
    } finally {
      setLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const response = await supplierAPI.getAllSuppliers({ isActive: 'true' });
      if (response.data.success) {
        setSuppliers(response.data.data.suppliers);
      }
    } catch (error) {
      console.error('Error fetching suppliers:', error);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleQuickAdjust = async (itemId, changeAmount) => {
    try {
      // Get current item to calculate new quantity
      const item = inventory.find(i => i.id === itemId);
      if (!item) return;

      // Prompt user for quantity to adjust
      const amount = prompt(
        changeAmount > 0 
          ? `Enter quantity to add (${item.unit}):` 
          : `Enter quantity to remove (${item.unit}):`,
        '1'
      );

      if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
        return;
      }

      const adjustAmount = changeAmount > 0 ? parseFloat(amount) : -parseFloat(amount);
      const newQuantity = parseFloat(item.quantity) + adjustAmount;
      
      if (newQuantity < 0) {
        alert('Cannot reduce stock below zero');
        return;
      }

      const transactionType = changeAmount > 0 ? 'PURCHASE' : 'USAGE';
      const notes = changeAmount > 0 
        ? `Quick add: +${amount} ${item.unit}` 
        : `Quick remove: ${amount} ${item.unit}`;

      await inventoryAPI.adjustInventory(itemId, {
        quantity: parseFloat(amount),  // Send the adjustment amount, not the final quantity
        transactionType,
        notes
      });

      // Refresh inventory list
      fetchInventory();
    } catch (error) {
      console.error('Error adjusting inventory:', error);
      alert('Failed to adjust inventory quantity');
    }
  };

  const handleDeleteInventory = async (item) => {
    if (!window.confirm(`Are you sure you want to delete "${item.name}"?\n\nThis action cannot be undone.`)) {
      return;
    }

    try {
      await inventoryAPI.deleteInventory(item.id);
      alert('Inventory item deleted successfully');
      fetchInventory();
    } catch (error) {
      console.error('Error deleting inventory:', error);
      alert(error.response?.data?.message || 'Failed to delete inventory item');
    }
  };

  const getStockStatus = (item) => {
    const quantity = parseFloat(item.quantity);
    const minimumStock = parseFloat(item.minimumStock);
    const reorderLevel = parseFloat(item.reorderLevel);

    if (quantity <= minimumStock) {
      return { status: 'critical', label: 'Critical', class: 'badge-danger' };
    } else if (quantity <= reorderLevel) {
      return { status: 'low', label: 'Low Stock', class: 'badge-warning' };
    }
    return { status: 'good', label: 'Good', class: 'badge-success' };
  };

  const getExpiryStatus = (expiryDate) => {
    if (!expiryDate) return null;
    
    const now = new Date();
    const expiry = new Date(expiryDate);
    const daysUntilExpiry = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));

    if (daysUntilExpiry < 0) {
      return { status: 'expired', label: 'Expired', class: 'badge-danger', days: Math.abs(daysUntilExpiry) };
    } else if (daysUntilExpiry <= 30) {
      return { status: 'expiring', label: `${daysUntilExpiry} days`, class: 'badge-warning', days: daysUntilExpiry };
    }
    return { status: 'good', label: 'Good', class: 'badge-success', days: daysUntilExpiry };
  };

  const getCategoryBadgeClass = (category) => {
    const classes = {
      CHEMICAL: 'badge-primary',
      REAGENT: 'badge-info',
      TEST_KIT: 'badge-purple',
      CONSUMABLE: 'badge-secondary',
      EQUIPMENT: 'badge-dark',
      OTHER: 'badge-light'
    };
    return classes[category] || 'badge-secondary';
  };

  return (
    <div className="inventory-list-container">
      <div className="page-header">
        <h2><i className="fas fa-boxes"></i> Inventory Management</h2>
        <button className="btn btn-primary" onClick={() => navigate('/admin/inventory/add')}>
          <i className="fas fa-plus"></i> Add Inventory Item
        </button>
      </div>

      {/* Filters */}
      <div className="filters-card">
        <div className="row">
          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Search by name or code..."
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
            />
          </div>
          <div className="col-md-2">
            <select
              className="form-control"
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
            >
              <option value="">All Categories</option>
              <option value="CHEMICAL">Chemical</option>
              <option value="REAGENT">Reagent</option>
              <option value="TEST_KIT">Test Kit</option>
              <option value="CONSUMABLE">Consumable</option>
              <option value="EQUIPMENT">Equipment</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div className="col-md-2">
            <select
              className="form-control"
              name="supplierId"
              value={filters.supplierId}
              onChange={handleFilterChange}
            >
              <option value="">All Suppliers</option>
              {suppliers.map(supplier => (
                <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <div className="form-check mt-2">
              <input
                type="checkbox"
                className="form-check-input"
                id="lowStock"
                name="lowStock"
                checked={filters.lowStock}
                onChange={handleFilterChange}
              />
              <label className="form-check-label" htmlFor="lowStock">
                Low Stock Only
              </label>
            </div>
          </div>
          <div className="col-md-2">
            <div className="form-check mt-2">
              <input
                type="checkbox"
                className="form-check-input"
                id="expiring"
                name="expiring"
                checked={filters.expiring}
                onChange={handleFilterChange}
              />
              <label className="form-check-label" htmlFor="expiring">
                Expiring Soon
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      ) : (
        <>
          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th style={{width: '8%'}}>Item Code</th>
                  <th style={{width: '12%'}}>Name</th>
                  <th style={{width: '7%'}}>Category</th>
                  <th style={{width: '10%'}}>Quantity</th>
                  <th style={{width: '8%'}}>Stock Control</th>
                  <th style={{width: '7%'}}>Stock Status</th>
                  <th style={{width: '10%'}}>Expiry Date</th>
                  <th style={{width: '10%'}}>Supplier</th>
                  <th style={{width: '5%'}}>Alerts</th>
                  <th style={{width: '13%'}}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {inventory.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="text-center">No inventory items found</td>
                  </tr>
                ) : (
                  inventory.map(item => {
                    const stockStatus = getStockStatus(item);
                    const expiryStatus = getExpiryStatus(item.expiryDate);
                    const activeAlerts = item.alerts?.filter(a => !a.isResolved) || [];

                    return (
                      <tr key={item.id}>
                        <td><strong style={{fontSize: '14px'}}>{item.itemCode}</strong></td>
                        <td style={{fontSize: '14px'}}>
                          {item.name}
                          {item.lotNumber && (
                            <small className="d-block text-muted">Lot: {item.lotNumber}</small>
                          )}
                        </td>
                        <td>
                          <span className={`badge ${getCategoryBadgeClass(item.category)}`}>
                            {item.category}
                          </span>
                        </td>
                        <td>
                          <strong style={{fontSize: '14px'}}>{parseFloat(item.quantity).toFixed(2)}</strong> <span style={{fontSize: '13px'}}>{item.unit}</span>
                          <small className="d-block text-muted">
                            Min: {parseFloat(item.minimumStock).toFixed(2)}
                          </small>
                        </td>
                        <td>
                          <div className="btn-group" role="group" style={{gap: '4px'}}>
                            <button
                              className="btn btn-outline-danger"
                              onClick={() => handleQuickAdjust(item.id, -1)}
                              title="Decrease"
                              style={{padding: '8px 16px', fontSize: '18px', fontWeight: 'bold'}}
                            >
                              −
                            </button>
                            <button
                              className="btn btn-outline-success"
                              onClick={() => handleQuickAdjust(item.id, 1)}
                              title="Increase"
                              style={{padding: '8px 16px', fontSize: '18px', fontWeight: 'bold'}}
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${stockStatus.class}`}>
                            {stockStatus.label}
                          </span>
                        </td>
                        <td>
                          {item.expiryDate ? (
                            <>
                              {new Date(item.expiryDate).toLocaleDateString()}
                              {expiryStatus && (
                                <span className={`badge ${expiryStatus.class} d-block mt-1`}>
                                  {expiryStatus.label}
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="text-muted">N/A</span>
                          )}
                        </td>
                        <td style={{maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '14px'}} title={item.supplier?.name}>{item.supplier?.name || 'N/A'}</td>
                        <td>
                          {activeAlerts.length > 0 && (
                            <span className="badge badge-danger">
                              <i className="fas fa-exclamation-triangle"></i> {activeAlerts.length}
                            </span>
                          )}
                        </td>
                        <td>
                          <div className="btn-group btn-group-sm" role="group" style={{display: 'flex', gap: '3px'}}>
                            <button
                              className="btn btn-info"
                              onClick={() => navigate(`/admin/InventoryList/${item.id}`)}
                              title="View"
                              style={{padding: '5px 10px', fontSize: '12px'}}
                            >
                              <i className="fas fa-eye"></i>
                            </button>
                            <button
                              className="btn btn-warning"
                              onClick={() => navigate(`/admin/inventory/edit/${item.id}`)}
                              title="Edit"
                              style={{padding: '5px 10px', fontSize: '12px'}}
                            >
                              <i className="fas fa-edit"></i>
                            </button>
                            <button
                              className="btn btn-danger"
                              onClick={() => handleDeleteInventory(item)}
                              title="Delete"
                              style={{padding: '5px 10px', fontSize: '12px'}}
                            >
                              <i className="fas fa-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="pagination-container">
              <button
                className="btn btn-sm btn-outline-primary"
                disabled={pagination.page === 1}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
              >
                Previous
              </button>
              <span className="mx-3">
                Page {pagination.page || 1} of {pagination.totalPages || 0} ({pagination.total || 0} items)
              </span>
              <button
                className="btn btn-sm btn-outline-primary"
                disabled={pagination.page === pagination.totalPages}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default InventoryList;
