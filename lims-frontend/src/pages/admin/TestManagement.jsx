import React, { useState, useEffect } from 'react';
import { testAPI } from '../../api/testApi';
import { userAPI } from '../../api/userApi';
import { reportAPI } from '../../api/reportApi';
import { inventoryAPI } from '../../api/inventoryApi';


const TestManagement = () => {
  // State management
  const [activeTab, setActiveTab] = useState('testTypes');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [showResultModal, setShowResultModal] = useState(false);
  const [editingTestResult, setEditingTestResult] = useState(null);
  const [resultRows, setResultRows] = useState([{ parameter: '', result: '' }]);
  const [activeResultIndex, setActiveResultIndex] = useState(-1);


  // Test Types State
  const [testTypes, setTestTypes] = useState([]);
  const [showTestTypeModal, setShowTestTypeModal] = useState(false);
  const [editingTestType, setEditingTestType] = useState(null);
  const [testTypeForm, setTestTypeForm] = useState({
    name: '',
    description: '',
    price: '',
    unit: 'units',
    referenceRange: 'TBD',
    resultFormat: '',
    inventoryLinks: []
  });
  
  // Inventory State for Test Types
  const [inventoryItems, setInventoryItems] = useState([]);
  const [selectedInventory, setSelectedInventory] = useState([]);
  const [loadingInventory, setLoadingInventory] = useState(false);

  // Patient Tests State
  const [patientTests, setPatientTests] = useState([]);
  const [showPatientTestModal, setShowPatientTestModal] = useState(false);
  const [editingPatientTest, setEditingPatientTest] = useState(null);
  const [patientTestForm, setPatientTestForm] = useState({
    patientId: '',
    testTypeId: '',
    technicianId: '',
    referredBy: '',
    status: 'PENDING',
    orderDate: '',
    notes: ''
});

  // Filter and pagination state
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    category: '',
    page: 1,
    limit: 10
  });

  const [patients, setPatients] = useState([]);
  const [technicians, setTechnicians] = useState([]);

  useEffect(() => {
    fetchInitialData();
    // Also fetch data for the initial active tab
    if (activeTab === 'testTypes') {
      fetchTestTypes();
    } else if (activeTab === 'patientTests') {
      fetchPatientTests();
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'testTypes') {
      fetchTestTypes();
    } else if (activeTab === 'patientTests') {
      fetchPatientTests();
    }
  }, [activeTab, filters]);

  const fetchInitialData = async () => {
    try {
      console.log('Fetching initial data...');
      // Fetch patients and technicians for dropdowns
      const usersResponse = await userAPI.getAllUsers();
      console.log('Users response:', usersResponse);
      
      const users = usersResponse.data?.data || usersResponse.data || [];
      console.log('Users array:', users);
      
      setPatients(users.filter(user => user.role === 'PATIENT'));
      setTechnicians(users.filter(user => user.role === 'TECHNICIAN'));
      
      // Fetch inventory items in background (non-blocking)
      fetchInventoryItems();
      
      // Fetch both test types and patient tests on initial load
      await Promise.all([
        fetchTestTypes(),
        fetchPatientTests()
      ]);
    } catch (error) {
      console.error('Error fetching initial data:', error);
      setError('Failed to fetch initial data: ' + (error.response?.data?.message || error.message));
    }
  };

  const fetchInventoryItems = async () => {
    // Don't fetch if already loaded or loading
    if (inventoryItems.length > 0 || loadingInventory) return;
    
    try {
      setLoadingInventory(true);
      console.log('Fetching inventory items...');
      const inventoryResponse = await inventoryAPI.getAllInventory();
      console.log('Inventory response:', inventoryResponse);
      
      // Backend returns { success: true, data: { items: [...], pagination: {...} } }
      let inventoryData = [];
      if (inventoryResponse.data?.data?.items) {
        inventoryData = inventoryResponse.data.data.items;
      } else if (Array.isArray(inventoryResponse.data?.data)) {
        inventoryData = inventoryResponse.data.data;
      } else if (Array.isArray(inventoryResponse.data)) {
        inventoryData = inventoryResponse.data;
      }
      
      console.log('Processed inventory data:', inventoryData, 'Count:', inventoryData.length);
      setInventoryItems(inventoryData);
      
      if (inventoryData.length === 0) {
        console.warn('No inventory items found. Please add inventory items first.');
      }
    } catch (error) {
      console.error('Error fetching inventory:', error);
      console.error('Error details:', error.response?.data);
      setInventoryItems([]); // Set empty array on error
    } finally {
      setLoadingInventory(false);
    }
  };

  const fetchTestTypes = async () => {
    try {
      setIsLoading(true);
      setError(null);
      console.log('Fetching test types with filters:', filters);
      
      // Remove empty filter values to avoid issues
      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v !== '' && v !== null && v !== undefined)
      );
      
      const response = await testAPI.getAllTestTypes(cleanFilters);
      console.log('Test types response:', response);
      
      // Handle the specific response structure for test types
      let data;
      if (response.data?.success && response.data?.data?.testTypes) {
        // This handles the nested structure: { success: true, data: { testTypes: [...] } }
        data = response.data.data.testTypes;
      } else if (response.data?.success && Array.isArray(response.data?.data)) {
        // This handles: { success: true, data: [...] }
        data = response.data.data;
      } else if (response.data?.testTypes) {
        // This handles: { testTypes: [...] }
        data = response.data.testTypes;
      } else if (Array.isArray(response.data)) {
        // This handles direct array: [...]
        data = response.data;
      } else {
        data = [];
      }
      
      console.log('Processed test types data:', data);
      setTestTypes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching test types:', error);
      setError('Failed to fetch test types: ' + (error.response?.data?.message || error.message));
      setTestTypes([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPatientTests = async () => {
    try {
      setIsLoading(true);
      setError(null);
      console.log('Fetching patient tests with filters:', filters);
      
      // Remove empty filter values to avoid issues
      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v !== '' && v !== null && v !== undefined)
      );
      
      const response = await testAPI.getAllPatientTests(cleanFilters);
      console.log('Patient tests response:', response);
      
      // Handle different response structures for patient tests
      let data;
      if (response.data?.success && response.data?.data?.tests) {
        // This handles: { success: true, data: { tests: [...] } }
        data = response.data.data.tests;
      } else if (response.data?.success && response.data?.data?.patientTests) {
        // This handles: { success: true, data: { patientTests: [...] } }
        data = response.data.data.patientTests;
      } else if (response.data?.success && Array.isArray(response.data?.data)) {
        // This handles: { success: true, data: [...] }
        data = response.data.data;
      } else if (response.data?.tests) {
        // This handles: { tests: [...] }
        data = response.data.tests;
      } else if (response.data?.patientTests) {
        // This handles: { patientTests: [...] }
        data = response.data.patientTests;
      } else if (Array.isArray(response.data)) {
        // This handles direct array: [...]
        data = response.data;
      } else {
        data = [];
      }
      
      console.log('Processed patient tests data:', data);
      setPatientTests(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching patient tests:', error);
      setError('Failed to fetch patient tests: ' + (error.response?.data?.message || error.message));
      setPatientTests([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to format currency
  const formatCurrency = (amount) => {
    if (!amount) return 'LKR 0.00';
    const numAmount = parseFloat(amount);
    return `LKR ${numAmount.toFixed(2)}`;
  };

  // Helper function to format date safely
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'N/A';
      return date.toLocaleDateString();
    } catch (error) {
      return 'N/A';
    }
  };

  // Helper function to get patient name
  const getPatientName = (test) => {
    // Check for different possible patient data structures
    if (test.patient?.user) {
      return `${test.patient.user.firstName || ''} ${test.patient.user.lastName || ''}`.trim();
    }
    if (test.Patient?.user) {
      return `${test.Patient.user.firstName || ''} ${test.Patient.user.lastName || ''}`.trim();
    }
    if (test.patient?.firstName) {
      return `${test.patient.firstName || ''} ${test.patient.lastName || ''}`.trim();
    }
    if (test.Patient?.firstName) {
      return `${test.Patient.firstName || ''} ${test.Patient.lastName || ''}`.trim();
    }
    // If we have patientId but no patient object, try to find in patients array
    if (test.patientId) {
      const patient = patients.find(p => p.id === test.patientId);
      if (patient) {
        return `${patient.firstName || ''} ${patient.lastName || ''}`.trim();
      }
    }
    return 'Unknown Patient';
  };

  // Add a helper function to get patient ID for display
  const getPatientId = (test) => {
    if (test.patient?.patientId) return test.patient.patientId;
    if (test.Patient?.patientId) return test.Patient.patientId;
    if (test.patientId) {
      const patient = patients.find(p => p.id === test.patientId);
      return patient?.patientId || test.patientId.substring(0, 8);
    }
    return 'N/A';
  };

  // Helper function to get patient email
  const getPatientEmail = (test) => {
    if (test.Patient?.email) return test.Patient.email;
    if (test.patient?.email) return test.patient.email;
    if (test.patientId) {
      const patient = patients.find(p => p.id === test.patientId);
      return patient?.email || '';
    }
    return '';
  };

  // Helper function to get test type name
  const getTestTypeName = (test) => {
    if (test.TestType?.name) return test.TestType.name;
    if (test.testType?.name) return test.testType.name;
    if (test.testTypeId) {
      const testType = testTypes.find(tt => tt.id === test.testTypeId);
      return testType?.name || 'N/A';
    }
    return 'N/A';
  };

  // Add this helper function after the other helper functions
  const getTechnicianName = (test) => {
    // Check for different possible technician data structures
    if (test.technician?.user) {
      return `${test.technician.user.firstName || ''} ${test.technician.user.lastName || ''}`.trim();
    }
    if (test.Technician?.user) {
      return `${test.Technician.user.firstName || ''} ${test.Technician.user.lastName || ''}`.trim();
    }
    if (test.technician?.firstName) {
      return `${test.technician.firstName || ''} ${test.technician.lastName || ''}`.trim();
    }
    if (test.Technician?.firstName) {
      return `${test.Technician.firstName || ''} ${test.Technician.lastName || ''}`.trim();
    }
    // If we have technicianId but no technician object, try to find in technicians array
    if (test.technicianId) {
      const technician = technicians.find(t => t.id === test.technicianId);
      if (technician) {
        return `${technician.firstName || ''} ${technician.lastName || ''}`.trim();
      }
    }
    return 'Not assigned';
  };

    // Update the handleTestTypeSubmit function
    const handleTestTypeSubmit = async (e) => {
    e.preventDefault();
    try {
        setIsLoading(true);
        setError(null);
        
        console.log('Submitting test type:', testTypeForm);
        
        // Map the form fields to match the backend expected format
        const testTypeData = {
        name: testTypeForm.name,
        description: testTypeForm.description,
        fee: parseFloat(testTypeForm.price),
        unit: testTypeForm.unit,
        referenceRange: testTypeForm.referenceRange,
        resultFormat: testTypeForm.resultFormat || null
        };
        
        let createdTestType;
        if (editingTestType) {
        const updateResponse = await testAPI.updateTestType(editingTestType.id, testTypeData);
        createdTestType = updateResponse.data?.data || updateResponse.data || editingTestType;
        setSuccessMessage('Test type updated successfully');
        } else {
        const response = await testAPI.createTestType(testTypeData);
        createdTestType = response.data.data || response.data;
        setSuccessMessage('Test type created successfully');
        }
        
        console.log('✅ Test type saved:', createdTestType);
        
        // Always update inventory links (for both create and edit)
        if (selectedInventory.length > 0) {
          console.log('📦 Linking inventory to test type:', createdTestType.id);
          console.log('   Selected inventory:', selectedInventory);
          
          const inventoryLinks = selectedInventory.map(item => ({
            inventoryId: item.inventoryId,
            quantityPerTest: parseFloat(item.quantityPerTest),
            isRequired: item.isRequired !== false,
            notes: item.notes || ''
          }));
          
          console.log('   Formatted inventory links:', inventoryLinks);
          
          try {
            const linkResponse = await inventoryAPI.linkToTest(createdTestType.id, inventoryLinks);
            console.log('✅ Inventory linked successfully:', linkResponse.data);
            setSuccessMessage(editingTestType ? 'Test type and inventory links updated successfully' : 'Test type and inventory links saved successfully');
          } catch (linkError) {
            console.error('❌ Error linking inventory:', linkError);
            console.error('   Response:', linkError.response?.data);
            setError('Test type saved but failed to link inventory: ' + (linkError.response?.data?.message || linkError.message));
          }
        } else {
          console.log('ℹ️  No inventory items selected for this test type');
        }
        
        setShowTestTypeModal(false);
        resetTestTypeForm();
        fetchTestTypes();
    } catch (error) {
        console.error('Error saving test type:', error);
        setError(error.response?.data?.message || 'Failed to save test type');
    } finally {
        setIsLoading(false);
    }
    };



  const handleDeleteTestType = async (testTypeId) => {
    if (!window.confirm('Are you sure you want to delete this test type?')) return;
    
    try {
      setIsLoading(true);
      await testAPI.deleteTestType(testTypeId);
      setSuccessMessage('Test type deleted successfully');
      fetchTestTypes();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to delete test type');
    } finally {
      setIsLoading(false);
    }
  };

  // Update the resetTestTypeForm function to ensure clean state
  const resetTestTypeForm = () => {
    setTestTypeForm({
      name: '',
      description: '',
      price: '',
      unit: 'units',
      referenceRange: 'TBD',
      resultFormat: '',
      inventoryLinks: []
    });
    setSelectedInventory([]);
    setEditingTestType(null);
  };

  // Inventory/Chemical Management Functions
  const handleAddInventoryItem = () => {
    // Fetch inventory if not already loaded
    if (inventoryItems.length === 0 && !loadingInventory) {
      fetchInventoryItems();
    }
    
    setSelectedInventory([...selectedInventory, {
      inventoryId: '',
      quantityPerTest: '',
      isRequired: true,
      notes: ''
    }]);
  };

  const handleRemoveInventoryItem = (index) => {
    setSelectedInventory(selectedInventory.filter((_, i) => i !== index));
  };

  const handleInventoryItemChange = (index, field, value) => {
    const updated = [...selectedInventory];
    updated[index] = { ...updated[index], [field]: value };
    setSelectedInventory(updated);
  };

  // Patient Test Management Functions
  const handlePatientTestSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      setError(null);
      
      console.log('Submitting patient test:', patientTestForm);
      
      // Prepare the form data with completedAt logic
      const submitData = { ...patientTestForm };
      
      // Set completedAt based on status
      if (submitData.status === 'COMPLETED') {
        // Set completedAt to current timestamp if status is COMPLETED
        submitData.completedAt = new Date().toISOString();
      } else {
        // Reset completedAt if status is not COMPLETED
        submitData.completedAt = null;
      }
      
      if (editingPatientTest) {
        // Use updatePatientTest instead of updateTestStatus to handle completedAt
        await testAPI.updatePatientTest(editingPatientTest.id, submitData);
        setSuccessMessage('Patient test updated successfully');
      } else {
        await testAPI.createPatientTest(submitData);
        setSuccessMessage('Patient test created successfully');
      }
      
      setShowPatientTestModal(false);
      resetPatientTestForm();
      fetchPatientTests();
    } catch (error) {
      console.error('Error saving patient test:', error);
      setError(error.response?.data?.message || 'Failed to save patient test');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateTestStatus = async (testId, newStatus) => {
    try {
      setIsLoading(true);
      
      // For status updates from action buttons (not from edit form),
      // use the status endpoint since we can't modify backend
      await testAPI.updateTestStatus(testId, newStatus);
      setSuccessMessage('Test status updated successfully');
      fetchPatientTests();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update test status');
    } finally {
      setIsLoading(false);
    }
  };

  const handleValidateTest = async (testId) => {
    try {
      setIsLoading(true);
      await testAPI.validateTestResult(testId);
      setSuccessMessage('Test validated successfully');
      fetchPatientTests();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to validate test');
    } finally {
      setIsLoading(false);
    }
  };

  // Dunction to handle result updates
  const handleUpdateResult = async (testId, resultData) => {
    try {
      setIsLoading(true);
      setError(null);
      
      console.log('Updating test result:', testId, resultData);
      
      await testAPI.enterTestResult(testId, resultData);
      setSuccessMessage('Test result updated successfully');
      setShowResultModal(false);
      resetResultForm();
      fetchPatientTests();
    } catch (error) {
      console.error('Error updating test result:', error);
      setError(error.response?.data?.message || 'Failed to update test result');
    } finally {
      setIsLoading(false);
    }
  };

  // Function to open result modal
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


  const handleGenerateReport = async (testId) => {
    try {
      setIsLoading(true);
      const response = await reportAPI.generateTestReport(testId);
      
      if (response.success && response.data?.reportUrl) {
        // Extract filename from the report URL
        const filename = response.data.reportUrl.split('/').pop();
        
        // Trigger download
        await handleDownloadReport(filename);
        
        setSuccessMessage('Report generated and download started');
      }
    } catch (error) {
      console.error('Error generating report:', error);
      setError(error.response?.data?.message || 'Failed to generate report');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadReport = async (filename) => {
    try {
      const response = await reportAPI.downloadReport(filename);
      
      // Create blob and download
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      setSuccessMessage('Report downloaded successfully');
    } catch (error) {
      console.error('Error downloading report:', error);
      setError('Failed to download report');
    }
  };

  const resetPatientTestForm = () => {
    setPatientTestForm({
      patientId: '',
      testTypeId: '',
      technicianId: '',
      referredBy: '',
      status: 'PENDING',
      orderDate: new Date().toISOString().split('T')[0], // Set default to today
      notes: ''
    });
    setEditingPatientTest(null);
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'PENDING': return 'bg-warning text-dark';
      case 'PROCESSING': return 'bg-info text-white';
      case 'COMPLETED': return 'bg-success text-white';
      case 'VALIDATED': return 'bg-primary text-white';
      case 'CANCELLED': return 'bg-danger text-white';
      default: return 'bg-secondary text-white';
    }
  };

  const dismissMessages = () => {
    setError(null);
    setSuccessMessage('');
  };

    return (
    <div className="fade-in p-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-0"><i className="fas fa-vials me-2"></i>Test Management</h2>
          <p className="text-muted mb-0">Manage test types and patient tests</p>
        </div>
        <div className="d-flex gap-2">
          <button 
            className="btn btn-outline-primary"
            onClick={activeTab === 'testTypes' ? fetchTestTypes : fetchPatientTests}
            disabled={isLoading}
          >
            <i className="fas fa-sync-alt me-2"></i>Refresh
          </button>
          <button 
            className="btn btn-primary"
            onClick={() => {
              if (activeTab === 'testTypes') {
                resetTestTypeForm();
                setShowTestTypeModal(true);
              } else {
                resetPatientTestForm();
                setShowPatientTestModal(true);
              }
            }}
          >
            <i className="fas fa-plus me-2"></i>
            Add {activeTab === 'testTypes' ? 'Test Type' : 'Patient Test'}
          </button>
        </div>
      </div>

      {/* Debug Info - Remove this in production */}
      {/* <div className="alert alert-info mb-3">
        <small>
          <strong>Debug Info:</strong> 
          Test Types: {testTypes.length} | 
          Patient Tests: {patientTests.length} | 
          Patients: {patients.length} | 
          Loading: {isLoading ? 'Yes' : 'No'}
        </small>
      </div> */}

      {/* Alert Messages */}
      {(error || successMessage) && (
        <div className={`alert ${error ? 'alert-danger' : 'alert-success'} alert-dismissible fade show`} role="alert">
          <i className={`fas ${error ? 'fa-exclamation-triangle' : 'fa-check-circle'} me-2`}></i>
          {error || successMessage}
          <button type="button" className="btn-close" onClick={dismissMessages}></button>
        </div>
      )}

      {/* Tabs */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white">
          <ul className="nav nav-tabs card-header-tabs">
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'testTypes' ? 'active' : ''}`}
                onClick={() => setActiveTab('testTypes')}
              >
                <i className="fas fa-vial me-2"></i>Test Types ({testTypes.length})
              </button>
            </li>
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'patientTests' ? 'active' : ''}`}
                onClick={() => setActiveTab('patientTests')}
              >
                <i className="fas fa-user-injured me-2"></i>Patient Tests ({patientTests.length})
              </button>
            </li>
          </ul>
        </div>

        <div className="card-body">
          {/* Filters */}
          <div className="row mb-3">
            <div className="col-md-4">
              <input
                type="text"
                className="form-control"
                placeholder="Search..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              />
            </div>
            {activeTab === 'patientTests' && (
              <div className="col-md-3">
                <select
                  className="form-select"
                  value={filters.status}
                  onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                >
                  <option value="">All Statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="PROCESSING">Processing</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="VALIDATED">Validated</option>
                  {/* <option value="CANCELLED">Cancelled</option> */}
                </select>
              </div>
            )}
          </div>

          {/* Content based on active tab */}
          {activeTab === 'testTypes' && (
            <div className="table-responsive">
              <table className="table table-hover" style={{fontSize: '14px'}}>
                <thead className="table-light">
                  <tr>
                    <th style={{width: '15%'}}>Name</th>
                    <th style={{width: '20%'}}>Description</th>
                    <th style={{width: '10%'}}>Fee</th>
                    <th style={{width: '8%'}}>Unit</th>
                    <th style={{width: '12%'}}>Reference Range</th>
                    <th style={{width: '10%'}}>Result Format</th>
                    <th style={{width: '10%'}}>Created Date</th>
                    <th style={{width: '15%'}}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan="8" className="text-center py-4">
                        <div className="spinner-border text-primary" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                        <div className="mt-2">Loading test types...</div>
                      </td>
                    </tr>
                  ) : testTypes.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="text-center py-4 text-muted">
                        <div className="mb-2">
                          <i className="fas fa-vial fa-3x text-muted mb-3"></i>
                        </div>
                        <div>No test types found</div>
                        <div className="small">Click "Add Test Type" to create your first test type</div>
                      </td>
                    </tr>
                  ) : (
                    testTypes.map(testType => (
                      <tr key={testType.id}>
                        <td>
                          <strong style={{fontSize: '14px'}}>{testType.name}</strong>
                        </td>
                        <td style={{fontSize: '13px'}}>{testType.description || '-'}</td>
                        <td><strong style={{fontSize: '14px'}}>{formatCurrency(testType.fee)}</strong></td>
                        <td style={{fontSize: '13px'}}>{testType.unit || '-'}</td>
                        <td style={{fontSize: '13px'}}>{testType.referenceRange || '-'}</td>
                        <td>
                          {testType.resultFormat && (
                            <span className="badge bg-secondary" style={{fontSize: '12px', padding: '6px 10px'}}>{testType.resultFormat}</span>
                          )}
                        </td>
                        <td style={{fontSize: '13px'}}>{formatDate(testType.createdAt)}</td>
                        <td>
                          <div className="btn-group" role="group" style={{gap: '4px'}}>
                            <button
                              className="btn btn-outline-primary"
                              style={{padding: '6px 10px', fontSize: '13px'}}
                              onClick={async () => {
                                console.log('Editing test type:', testType); // Debug log
                                setTestTypeForm({
                                  name: testType.name || '',
                                  description: testType.description || '',
                                  price: testType.fee ? testType.fee.toString() : '',
                                  unit: testType.unit || 'units',
                                  referenceRange: testType.referenceRange || 'TBD',
                                  resultFormat: testType.resultFormat || ''
                                });
                                setEditingTestType(testType);
                                
                                // Load existing inventory links for this test type
                                try {
                                  console.log('📥 Loading inventory links for test type:', testType.id);
                                  const reqResponse = await inventoryAPI.getTestTypeRequirements(testType.id);
                                  console.log('   API Response:', reqResponse);
                                  
                                  const requirements = reqResponse.data?.data || reqResponse.data || [];
                                  console.log('   Found', requirements.length, 'inventory links:', requirements);
                                  
                                  // Convert requirements to selectedInventory format
                                  const inventoryLinks = requirements.map(req => ({
                                    inventoryId: req.inventoryId,
                                    quantityPerTest: req.quantityPerTest.toString(),
                                    isRequired: req.isRequired !== false,
                                    notes: req.notes || ''
                                  }));
                                  
                                  console.log('   Mapped to selectedInventory:', inventoryLinks);
                                  setSelectedInventory(inventoryLinks);
                                  
                                  if (inventoryLinks.length === 0) {
                                    console.warn('   ⚠️  No inventory requirements found for this test type');
                                  }
                                } catch (error) {
                                  console.error('❌ Error loading inventory links:', error);
                                  console.error('   Error details:', error.response?.data);
                                  setSelectedInventory([]);
                                }
                                
                                setShowTestTypeModal(true);
                              }}
                            >
                              <i className="fas fa-edit"></i>
                            </button>
                            <button
                              className="btn btn-outline-danger"
                              style={{padding: '6px 10px', fontSize: '13px'}}
                              onClick={() => handleDeleteTestType(testType.id)}
                            >
                              <i className="fas fa-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'patientTests' && (
            <div className="table-responsive">
              <table className="table table-hover" style={{fontSize: '14px'}}>
                <thead className="table-light">
                  <tr>
                    <th style={{width: '15%'}}>Patient</th>
                    <th style={{width: '12%'}}>Test Type</th>
                    <th style={{width: '8%'}}>Status</th>
                    <th style={{width: '15%'}}>Result</th>
                    <th style={{width: '10%'}}>Order Date</th>
                    <th style={{width: '10%'}}>Completed Date</th>
                    <th style={{width: '10%'}}>Technician</th>
                    <th style={{width: '20%'}}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan="8" className="text-center py-4">
                        <div className="spinner-border text-primary" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                        <div className="mt-2">Loading patient tests...</div>
                      </td>
                    </tr>
                  ) : patientTests.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="text-center py-4 text-muted">
                        <div className="mb-2">
                          <i className="fas fa-user-injured fa-3x text-muted mb-3"></i>
                        </div>
                        <div>No patient tests found</div>
                        <div className="small">Click "Add Patient Test" to create your first patient test</div>
                      </td>
                    </tr>
                  ) : (
                    patientTests.map(test => {
                      console.log('Test object:', test);
                      console.log('Patient data:', test.patient);
                      console.log('Technician data:', test.technician);
                      
                      // Format result for display
                      const formatResult = (result) => {
                        if (!result) return <span className="text-muted">No result</span>;
                        if (typeof result === 'object') {
                          const entries = Object.entries(result);
                          if (entries.length === 0) return <span className="text-muted">No result</span>;
                          return (
                            <div className="small">
                              {entries.slice(0, 2).map(([param, value], idx) => (
                                <div key={idx}><strong>{param}:</strong> {value}</div>
                              ))}
                              {entries.length > 2 && <div className="text-muted">+{entries.length - 2} more...</div>}
                            </div>
                          );
                        }
                        return <div className="small">{result.toString()}</div>;
                      };
                      
                      return (
                        <tr key={test.id}>
                          <td>
                            <div>
                              <strong style={{fontSize: '14px'}}>{getPatientName(test)}</strong>
                              <div className="text-muted" style={{fontSize: '12px'}}>ID: {getPatientId(test)}</div>
                            </div>
                          </td>
                          <td>
                            <strong style={{fontSize: '14px'}}>{getTestTypeName(test)}</strong>
                          </td>
                          <td>
                            <span className={`badge ${getStatusBadgeClass(test.status)}`} style={{fontSize: '12px', padding: '6px 10px'}}>
                              {test.status}
                            </span>
                          </td>
                          <td>{formatResult(test.result)}</td>
                          <td>{formatDate(test.createdAt)}</td>
                          <td>{formatDate(test.completedAt)}</td>
                          <td>
                            {getTechnicianName(test)}
                          </td>
                          <td>
                            <div className="btn-group" role="group" style={{gap: '4px', flexWrap: 'wrap'}}>
                              <button
                                className="btn btn-outline-primary"
                                style={{padding: '6px 10px', fontSize: '13px'}}
                                onClick={() => {
                                  setPatientTestForm({
                                    patientId: test.patientId,
                                    testTypeId: test.testTypeId,
                                    technicianId: test.technicianId || '',
                                    referredBy: test.referredBy || '',
                                    status: test.status,
                                    orderDate: test.createdAt ? new Date(test.createdAt).toISOString().split('T')[0] : '',
                                    notes: test.notes || ''
                                  });
                                  setEditingPatientTest(test);
                                  setShowPatientTestModal(true);
                                }}
                                title="Edit Test"
                              >
                                <i className="fas fa-edit"></i>
                              </button>
                              
                              {/* View/Update Results Button - Show for PROCESSING and COMPLETED tests */}
                              {(test.status === 'PROCESSING' || test.status === 'COMPLETED') && (
                                <button
                                  className={`btn ${test.result ? 'btn-outline-info' : 'btn-outline-warning'}`}
                                  style={{padding: '6px 10px', fontSize: '13px'}}
                                  onClick={() => openResultModal(test)}
                                  title={test.result ? 'View/Edit Results' : 'Add Results'}
                                >
                                  <i className={`fas ${test.result ? 'fa-eye' : 'fa-flask'}`}></i>
                                </button>
                              )}
                              
                              {/* Status transition buttons */}
                              {test.status === 'PENDING' && (
                                <button
                                  className="btn btn-outline-info"
                                  style={{padding: '6px 10px', fontSize: '13px'}}
                                  onClick={() => handleUpdateTestStatus(test.id, 'PROCESSING')}
                                  title="Start Processing"
                                >
                                  <i className="fas fa-play"></i>
                                </button>
                              )}
                              {test.status === 'PROCESSING' && (
                                <button
                                  className="btn btn-outline-success"
                                  style={{padding: '6px 10px', fontSize: '13px'}}
                                  onClick={() => handleUpdateTestStatus(test.id, 'COMPLETED')}
                                  title="Mark as Completed"
                                >
                                  <i className="fas fa-check"></i>
                                </button>
                              )}
                              {test.status === 'COMPLETED' && (
                                <button
                                  className="btn btn-outline-primary"
                                  style={{padding: '6px 10px', fontSize: '13px'}}
                                  onClick={() => handleValidateTest(test.id)}
                                  title="Validate Test"
                                >
                                  <i className="fas fa-clipboard-check"></i>
                                </button>
                              )}
                              
                              {/* Report generation button - only show for VALIDATED tests */}
                              {test.status === 'VALIDATED' && (
                                <button
                                  className="btn btn-outline-success"
                                  style={{padding: '6px 10px', fontSize: '13px'}}
                                  onClick={() => handleGenerateReport(test.id)}
                                  disabled={isLoading}
                                  title="Generate & Download Report"
                                >
                                  {isLoading ? (
                                    <span className="spinner-border spinner-border-sm" role="status"></span>
                                  ) : (
                                    <i className="fas fa-file-download"></i>
                                  )}
                                </button>
                              )}
                              
                              {/* Existing report download button - if reportUrl exists */}
                              {test.status === 'VALIDATED' && test.reportUrl && (
                                <button
                                  className="btn btn-outline-info"
                                  style={{padding: '6px 10px', fontSize: '13px'}}
                                  onClick={() => {
                                    const filename = test.reportUrl.split('/').pop();
                                    handleDownloadReport(filename);
                                  }}
                                  title="Download Existing Report"
                                >
                                  <i className="fas fa-download"></i>
                                </button>
                              )}
                              
                              <button
                                className="btn btn-outline-danger"
                                style={{padding: '6px 10px', fontSize: '13px'}}
                                onClick={() => {
                                  if (window.confirm('Are you sure you want to cancel this test?')) {
                                    handleUpdateTestStatus(test.id, 'CANCELLED');
                                  }
                                }}
                                title="Cancel Test"
                              >
                                <i className="fas fa-times"></i>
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
          )}
        </div>
      </div>

      {/* Test Type Modal */}
        {showTestTypeModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editingTestType ? `Edit Test Type: ${editingTestType.name}` : 'Add New Test Type'}
                </h5>
                <button type="button" className="btn-close" onClick={() => {
                  setShowTestTypeModal(false);
                  resetTestTypeForm();
                }}></button>
              </div>
              <form onSubmit={handleTestTypeSubmit}>
                <div className="modal-body">
                  {/* Debug info - remove in production */}
                  {/* {editingTestType && (
                    <div className="alert alert-info mb-3">
                      <small>
                        <strong>Editing:</strong> {editingTestType.name} (ID: {editingTestType.id})
                      </small>
                    </div>
                  )} */}
                  
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Test Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={testTypeForm.name}
                        onChange={(e) => setTestTypeForm(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Enter test name"
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Fee (LKR) *</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        className="form-control"
                        value={testTypeForm.price}
                        onChange={(e) => setTestTypeForm(prev => ({ ...prev, price: e.target.value }))}
                        placeholder="0.00"
                        required
                      />
                    </div>
                    <div className="col-md-12 mb-3">
                      <label className="form-label">Description</label>
                      <textarea
                        className="form-control"
                        rows="3"
                        value={testTypeForm.description}
                        onChange={(e) => setTestTypeForm(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Brief description of the test..."
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Unit *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={testTypeForm.unit}
                        onChange={(e) => setTestTypeForm(prev => ({ ...prev, unit: e.target.value }))}
                        placeholder="mg/dL, mmol/L, units, etc."
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Reference Range *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={testTypeForm.referenceRange}
                        onChange={(e) => setTestTypeForm(prev => ({ ...prev, referenceRange: e.target.value }))}
                        placeholder="e.g., 70-100 mg/dL"
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Result Format</label>
                      <select
                        className="form-select"
                        value={testTypeForm.resultFormat}
                        onChange={(e) => setTestTypeForm(prev => ({ ...prev, resultFormat: e.target.value }))}
                      >
                        <option value="">Select Format (Optional)</option>
                        <option value="JSON">JSON</option>
                        <option value="PDF">PDF</option>
                        <option value="XML">XML</option>
                        <option value="TEXT">TEXT</option>
                        <option value="CSV">CSV</option>
                      </select>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Created Date</label>
                      <input
                        type="text"
                        className="form-control"
                        value={editingTestType ? formatDate(editingTestType.createdAt) : 'New'}
                        disabled
                        style={{ backgroundColor: '#f8f9fa' }}
                      />
                    </div>
                  </div>

                  {/* Required Chemicals/Inventory Section */}
                  <hr className="my-4" />
                  <div className="row">
                    <div className="col-12 mb-3">
                      <div className="d-flex justify-content-between align-items-center">
                        <h6 className="mb-0">Required Chemicals / Inventory</h6>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          onClick={handleAddInventoryItem}
                        >
                          + Add Chemical
                        </button>
                      </div>
                      <small className="text-muted">
                        Specify chemicals and doses required for this test (optional)
                      </small>
                    </div>
                    
                    {selectedInventory.length > 0 && (
                      <div className="col-12">
                        {loadingInventory ? (
                          <div className="alert alert-info">
                            <div className="d-flex align-items-center">
                              <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                              <small>Loading inventory items...</small>
                            </div>
                          </div>
                        ) : !Array.isArray(inventoryItems) || inventoryItems.length === 0 ? (
                          <div className="alert alert-warning">
                            <small>No inventory items available. Please add inventory items first.</small>
                          </div>
                        ) : (
                        <div className="table-responsive">
                          <table className="table table-sm table-bordered">
                            <thead className="table-light">
                              <tr>
                                <th style={{ width: '35%' }}>Chemical/Inventory Item *</th>
                                <th style={{ width: '20%' }}>Dose/Quantity *</th>
                                <th style={{ width: '15%' }}>Required</th>
                                <th style={{ width: '25%' }}>Notes</th>
                                <th style={{ width: '5%' }}></th>
                              </tr>
                            </thead>
                            <tbody>
                              {selectedInventory.map((item, index) => (
                                <tr key={index}>
                                  <td>
                                    <select
                                      className="form-select form-select-sm"
                                      value={item.inventoryId}
                                      onChange={(e) => {
                                        handleInventoryItemChange(index, 'inventoryId', e.target.value);
                                        // Auto-populate notes with unit if not set
                                        if (Array.isArray(inventoryItems)) {
                                          const selectedInv = inventoryItems.find(inv => inv.id === e.target.value);
                                          if (selectedInv && !item.notes) {
                                            handleInventoryItemChange(index, 'notes', `Unit: ${selectedInv.unit}`);
                                          }
                                        }
                                      }}
                                      required
                                    >
                                      <option value="">Select Chemical/Item</option>
                                      {Array.isArray(inventoryItems) && inventoryItems.map(inv => (
                                        <option key={inv.id} value={inv.id}>
                                          {inv.name} ({inv.itemCode}) - Stock: {inv.quantity}{inv.unit}
                                        </option>
                                      ))}
                                    </select>
                                  </td>
                                  <td>
                                    <div className="input-group input-group-sm">
                                      <input
                                        type="number"
                                        step="0.001"
                                        min="0"
                                        className="form-control"
                                        value={item.quantityPerTest}
                                        onChange={(e) => handleInventoryItemChange(index, 'quantityPerTest', e.target.value)}
                                        placeholder="5.0"
                                        required
                                      />
                                      <span className="input-group-text">
                                        {item.inventoryId && Array.isArray(inventoryItems)
                                          ? inventoryItems.find(inv => inv.id === item.inventoryId)?.unit || 'unit'
                                          : 'unit'
                                        }
                                      </span>
                                    </div>
                                  </td>
                                  <td>
                                    <div className="form-check form-switch">
                                      <input
                                        className="form-check-input"
                                        type="checkbox"
                                        checked={item.isRequired !== false}
                                        onChange={(e) => handleInventoryItemChange(index, 'isRequired', e.target.checked)}
                                      />
                                    </div>
                                  </td>
                                  <td>
                                    <input
                                      type="text"
                                      className="form-control form-control-sm"
                                      value={item.notes || ''}
                                      onChange={(e) => handleInventoryItemChange(index, 'notes', e.target.value)}
                                      placeholder="Optional notes"
                                    />
                                  </td>
                                  <td>
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-outline-danger"
                                      onClick={() => handleRemoveInventoryItem(index)}
                                    >
                                      ×
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        )}
                      </div>
                    )}
                    
                    {selectedInventory.length === 0 && (
                      <div className="col-12">
                        <div className="alert alert-info">
                          <small>
                            No chemicals added yet. Click "Add Chemical" to specify inventory requirements for this test.
                          </small>
                        </div>
                      </div>
                    )}
                  </div>
                  
                </div>
                <div className="modal-footer">
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => {
                      setShowTestTypeModal(false);
                      resetTestTypeForm();
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        {editingTestType ? 'Updating...' : 'Creating...'}
                      </>
                    ) : (
                      editingTestType ? 'Update Test Type' : 'Create Test Type'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Patient Test Modal */}
      {showPatientTestModal && (
      <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <div className="modal-dialog modal-lg">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">
                {editingPatientTest ? `Edit Patient Test: ${getTestTypeName(editingPatientTest)}` : 'Add New Patient Test'}
              </h5>
              <button type="button" className="btn-close" onClick={() => {
                setShowPatientTestModal(false);
                resetPatientTestForm();
              }}></button>
            </div>
            <form onSubmit={handlePatientTestSubmit}>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Patient *</label>
                    <select
                      className="form-select"
                      value={patientTestForm.patientId}
                      onChange={(e) => setPatientTestForm(prev => ({ ...prev, patientId: e.target.value }))}
                      required
                    >
                      <option value="">Select Patient</option>
                      {patients.map(patient => (
                        <option key={patient.id} value={patient.id}>
                          {patient.firstName} {patient.lastName} - {patient.email}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Test Type *</label>
                    <select
                      className="form-select"
                      value={patientTestForm.testTypeId}
                      onChange={(e) => setPatientTestForm(prev => ({ ...prev, testTypeId: e.target.value }))}
                      required
                    >
                      <option value="">Select Test Type</option>
                      {testTypes.map(testType => (
                        <option key={testType.id} value={testType.id}>
                          {testType.name} - {formatCurrency(testType.fee)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Assigned Technician</label>
                    <select
                      className="form-select"
                      value={patientTestForm.technicianId}
                      onChange={(e) => setPatientTestForm(prev => ({ ...prev, technicianId: e.target.value }))}
                    >
                      <option value="">Not Assigned</option>
                      {technicians.map(technician => (
                        <option key={technician.id} value={technician.id}>
                          {technician.firstName} {technician.lastName} - {technician.email}
                        </option>
                      ))}
                    </select>
                  </div>
                  {/* Only show Test Status field when editing an existing test */}
                  {editingPatientTest && (
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Test Status</label>
                      <select
                        className="form-select"
                        value={patientTestForm.status}
                        onChange={(e) => {
                          const newStatus = e.target.value;
                          setPatientTestForm(prev => ({ 
                            ...prev, 
                            status: newStatus
                          }));
                        }}
                      >
                        <option value="PENDING">Pending</option>
                        <option value="PROCESSING">Processing</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="VALIDATED">Validated</option>
                      </select>
                      {/* Show info about completion time */}
                      {/* {patientTestForm.status === 'COMPLETED' && (
                        <div className="form-text text-info">
                          <i className="fas fa-info-circle me-1"></i>
                          Manually setting status to Completed won’t update the date. Use table action buttons for correct tracking.
                          </div>
                      )} */}
                    </div>
                  )}
            <div className="col-md-6 mb-3">
              <label className="form-label">Referred By</label>
              <input
                type="text"
                className="form-control"
                value={patientTestForm.referredBy}
                onChange={(e) => setPatientTestForm(prev => ({ ...prev, referredBy: e.target.value }))}
                placeholder="Doctor/Hospital name"
              />
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Order Date *</label>
              <input
                type="date"
                className="form-control"
                value={patientTestForm.orderDate}
                onChange={(e) => setPatientTestForm(prev => ({ ...prev, orderDate: e.target.value }))}
                required
              />
            </div>
            {editingPatientTest && (
              <>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Test ID</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editingPatientTest.id}
                    disabled
                    style={{ backgroundColor: '#f8f9fa' }}
                  />
                </div>
                {/* Show current completion time if exists */}
                {editingPatientTest.completedAt && (
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Current Completion Time</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formatDate(editingPatientTest.completedAt) + ' ' + new Date(editingPatientTest.completedAt).toLocaleTimeString()}
                      disabled
                      style={{ backgroundColor: '#f8f9fa' }}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
        <div className="modal-footer">
          <button 
            type="button" 
            className="btn btn-secondary" 
            onClick={() => {
              setShowPatientTestModal(false);
              resetPatientTestForm();
            }}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={isLoading}>
            {isLoading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                {editingPatientTest ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              editingPatientTest ? 'Update Patient Test' : 'Create Patient Test'
            )}
          </button>
        </div>
      </form>
    </div>
  </div>
</div>
)}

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
                                    // Don't immediately clear the active index to allow unit buttons to work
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
                              // Prevent the button click from removing focus from the input
                              e.preventDefault();
                            }}
                            onClick={() => {
                              // Only insert if we have an active result field
                              if (activeResultIndex !== -1) {
                                const currentValue = resultRows[activeResultIndex].result;
                                
                                // Get the currently focused input to get cursor position
                                const focusedInput = document.activeElement;
                                let cursorPosition = currentValue.length; // Default to end
                                
                                // If the focused element is the correct input, get its cursor position
                                if (focusedInput && focusedInput.tagName === 'INPUT' && 
                                    focusedInput.placeholder.includes('250,000/μL')) {
                                  cursorPosition = focusedInput.selectionStart || focusedInput.selectionEnd || currentValue.length;
                                }
                                
                                // Insert the unit at cursor position
                                const beforeCursor = currentValue.slice(0, cursorPosition);
                                const afterCursor = currentValue.slice(cursorPosition);
                                
                                // Add space before unit if needed
                                const needsSpace = beforeCursor.trim() && !beforeCursor.endsWith(' ');
                                const newValue = beforeCursor + (needsSpace ? ' ' : '') + unit + afterCursor;
                                
                                // Update the specific row
                                updateResultRow(activeResultIndex, 'result', newValue);
                                
                                // Restore focus and cursor position after React update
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
                    disabled={isLoading || resultRows.every(row => !row.parameter.trim() || !row.result.trim())}
                  >
                    {isLoading ? (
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

export default TestManagement;