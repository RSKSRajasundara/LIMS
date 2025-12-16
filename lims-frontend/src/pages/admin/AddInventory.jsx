import React, { useState, useEffect } from 'react';
import { inventoryAPI } from '../../api/inventoryApi';
import { supplierAPI } from '../../api/supplierApi';
import { useNavigate, useParams } from 'react-router-dom';
import './InventoryForm.css';

const AddInventory = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // Get inventory ID from URL for editing
  const isEditMode = Boolean(id);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [supplierName, setSupplierName] = useState('');
  const [formData, setFormData] = useState({
    itemCode: '',
    name: '',
    description: '',
    category: 'CHEMICAL',
    manufacturer: '',
    catalogNumber: '',
    lotNumber: '',
    batchNumber: '',
    quantity: '',
    unit: '',
    minimumStock: '',
    reorderLevel: '',
    unitPrice: '',
    supplierId: '',
    purchaseDate: '',
    expiryDate: '',
    storageLocation: '',
    storageConditions: '',
    notes: ''
  });

  useEffect(() => {
    fetchSuppliers();
    if (isEditMode) {
      fetchInventoryItem();
    }
  }, [id]);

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

  const fetchInventoryItem = async () => {
    try {
      setLoading(true);
      const response = await inventoryAPI.getInventoryById(id);
      const item = response.data.data;
      
      // Format dates for input fields
      const formatDate = (dateString) => {
        if (!dateString) return '';
        return new Date(dateString).toISOString().split('T')[0];
      };

      setFormData({
        itemCode: item.itemCode || '',
        name: item.name || '',
        description: item.description || '',
        category: item.category || 'CHEMICAL',
        manufacturer: item.manufacturer || '',
        catalogNumber: item.catalogNumber || '',
        lotNumber: item.lotNumber || '',
        batchNumber: item.batchNumber || '',
        quantity: item.quantity || '',
        unit: item.unit || '',
        minimumStock: item.minimumStock || '',
        reorderLevel: item.reorderLevel || '',
        unitPrice: item.unitPrice || '',
        supplierId: item.supplierId || '',
        purchaseDate: formatDate(item.purchaseDate),
        expiryDate: formatDate(item.expiryDate),
        storageLocation: item.storageLocation || '',
        storageConditions: item.storageConditions || '',
        notes: item.notes || ''
      });
    } catch (error) {
      console.error('Error fetching inventory item:', error);
      alert('Failed to load inventory item');
      navigate('/admin/inventory');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.itemCode || !formData.name || !formData.quantity || !formData.unit || !formData.minimumStock) {
      alert('Please fill in all required fields');
      return;
    }

    // Find supplier ID from name if provided
    let supplierId = formData.supplierId;
    if (supplierName && !supplierId) {
      const matchingSupplier = suppliers.find(s => s.name === supplierName);
      if (matchingSupplier) {
        supplierId = matchingSupplier.id;
      }
    }

    try {
      setLoading(true);
      const payload = {
        ...formData,
        supplierId: supplierId || null
      };

      let response;
      if (isEditMode) {
        response = await inventoryAPI.updateInventory(id, payload);
        alert('Inventory item updated successfully!');
      } else {
        response = await inventoryAPI.createInventory(payload);
        alert('Inventory item added successfully!');
      }
      
      if (response.data.success || response.data) {
        navigate('/admin/inventory');
      }
    } catch (error) {
      console.error('Error creating inventory:', error);
      console.error('Error response:', error.response);
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          error.message || 
                          'Failed to add inventory item';
      alert(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="inventory-form-container">
      <div className="page-header">
        <h2>
          <i className={`fas ${isEditMode ? 'fa-edit' : 'fa-plus-circle'}`}></i>
          {isEditMode ? ' Edit Inventory Item' : ' Add New Inventory Item'}
        </h2>
        <button className="btn btn-secondary" onClick={() => navigate('/admin/inventory')}>
          <i className="fas fa-arrow-left"></i> Back to List
        </button>
      </div>

      <form onSubmit={handleSubmit} className="inventory-form">
        <div className="form-card">
          <h4>Basic Information</h4>
          <div className="row">
            <div className="col-md-4">
              <div className="form-group">
                <label>Item Code <span className="text-danger">*</span></label>
                <input
                  type="text"
                  className="form-control"
                  name="itemCode"
                  value={formData.itemCode}
                  onChange={handleChange}
                  placeholder="e.g., CHEM-001"
                  required
                />
              </div>
            </div>
            <div className="col-md-8">
              <div className="form-group">
                <label>Name <span className="text-danger">*</span></label>
                <input
                  type="text"
                  className="form-control"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g., Sodium Chloride (NaCl)"
                  required
                />
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-md-6">
              <div className="form-group">
                <label>Category <span className="text-danger">*</span></label>
                <select
                  className="form-control"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="CHEMICAL">Chemical</option>
                  <option value="REAGENT">Reagent</option>
                  <option value="TEST_KIT">Test Kit</option>
                  <option value="CONSUMABLE">Consumable</option>
                  <option value="EQUIPMENT">Equipment</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>
            <div className="col-md-6">
              <div className="form-group">
                <label>Supplier</label>
                <input
                  type="text"
                  className="form-control"
                  name="supplierName"
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  placeholder="Type supplier name"
                  list="suppliers-list"
                />
                <datalist id="suppliers-list">
                  {suppliers.map(supplier => (
                    <option key={supplier.id} value={supplier.name} data-id={supplier.id} />
                  ))}
                </datalist>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              className="form-control"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="2"
              placeholder="Brief description of the item"
            />
          </div>
        </div>

        <div className="form-card">
          <h4>Product Details</h4>
          <div className="row">
            <div className="col-md-4">
              <div className="form-group">
                <label>Manufacturer</label>
                <input
                  type="text"
                  className="form-control"
                  name="manufacturer"
                  value={formData.manufacturer}
                  onChange={handleChange}
                  placeholder="e.g., Sigma-Aldrich"
                />
              </div>
            </div>
            <div className="col-md-4">
              <div className="form-group">
                <label>Catalog Number</label>
                <input
                  type="text"
                  className="form-control"
                  name="catalogNumber"
                  value={formData.catalogNumber}
                  onChange={handleChange}
                  placeholder="e.g., S9888-500G"
                />
              </div>
            </div>
            <div className="col-md-4">
              <div className="form-group">
                <label>Lot Number</label>
                <input
                  type="text"
                  className="form-control"
                  name="lotNumber"
                  value={formData.lotNumber}
                  onChange={handleChange}
                  placeholder="e.g., SLCF1234"
                />
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-md-6">
              <div className="form-group">
                <label>Batch Number</label>
                <input
                  type="text"
                  className="form-control"
                  name="batchNumber"
                  value={formData.batchNumber}
                  onChange={handleChange}
                  placeholder="e.g., BATCH-2024-10"
                />
              </div>
            </div>
            <div className="col-md-6">
              <div className="form-group">
                <label>Unit Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-control"
                  name="unitPrice"
                  value={formData.unitPrice}
                  onChange={handleChange}
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="form-card">
          <h4>Stock Information</h4>
          <div className="row">
            <div className="col-md-4">
              <div className="form-group">
                <label>Initial Quantity <span className="text-danger">*</span></label>
                <input
                  type="number"
                  step="0.001"
                  className="form-control"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  placeholder="0"
                  required
                />
              </div>
            </div>
            <div className="col-md-4">
              <div className="form-group">
                <label>Unit <span className="text-danger">*</span></label>
                <input
                  type="text"
                  className="form-control"
                  name="unit"
                  value={formData.unit}
                  onChange={handleChange}
                  placeholder="e.g., g, mL, tests, tubes"
                  required
                />
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-md-6">
              <div className="form-group">
                <label>Minimum Stock Level <span className="text-danger">*</span></label>
                <input
                  type="number"
                  step="0.001"
                  className="form-control"
                  name="minimumStock"
                  value={formData.minimumStock}
                  onChange={handleChange}
                  placeholder="Critical level"
                  required
                />
                <small className="form-text text-muted">
                  Alert when stock reaches this level
                </small>
              </div>
            </div>
            <div className="col-md-6">
              <div className="form-group">
                <label>Reorder Level</label>
                <input
                  type="number"
                  step="0.001"
                  className="form-control"
                  name="reorderLevel"
                  value={formData.reorderLevel}
                  onChange={handleChange}
                  placeholder="Reorder point"
                />
                <small className="form-text text-muted">
                  Recommended reorder point (optional)
                </small>
              </div>
            </div>
          </div>
        </div>

        <div className="form-card">
          <h4>Dates & Storage</h4>
          <div className="row">
            <div className="col-md-6">
              <div className="form-group">
                <label>Purchase Date</label>
                <input
                  type="date"
                  className="form-control"
                  name="purchaseDate"
                  value={formData.purchaseDate}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="col-md-6">
              <div className="form-group">
                <label>Expiry Date</label>
                <input
                  type="date"
                  className="form-control"
                  name="expiryDate"
                  value={formData.expiryDate}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-md-6">
              <div className="form-group">
                <label>Storage Location</label>
                <input
                  type="text"
                  className="form-control"
                  name="storageLocation"
                  value={formData.storageLocation}
                  onChange={handleChange}
                  placeholder="e.g., Room 101, Shelf A3"
                />
              </div>
            </div>
            <div className="col-md-6">
              <div className="form-group">
                <label>Storage Conditions</label>
                <input
                  type="text"
                  className="form-control"
                  name="storageConditions"
                  value={formData.storageConditions}
                  onChange={handleChange}
                  placeholder="e.g., 2-8°C, protect from light"
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea
              className="form-control"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows="3"
              placeholder="Additional notes or special instructions"
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/admin/inventory')}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm mr-2"></span>
                {isEditMode ? 'Saving...' : 'Adding...'}
              </>
            ) : (
              <>
                <i className="fas fa-save"></i> {isEditMode ? 'Save Changes' : 'Add Inventory Item'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddInventory;
