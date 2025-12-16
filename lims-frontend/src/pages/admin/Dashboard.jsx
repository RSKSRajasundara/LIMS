import React, { useState, useEffect } from 'react';
import { userAPI } from '../../api/userApi';
import { testAPI } from '../../api/testApi';
import { patientAPI } from '../../api/patientApi';
import { getPaymentStats } from '../../api/paymentApi';

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    totalPatients: 0,
    totalTests: 0,
    pendingTests: 0,
    totalStaff: 0,
    totalTestTypes: 0,
    recentActivity: [],
    systemStats: {
      activeUsers: 0,
      completedTestsToday: 0,
      pendingValidation: 0,
      processingTests: 0
    }
  });

  const [paymentStats, setPaymentStats] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
    fetchPaymentStats();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Fetch data from available endpoints
      const promises = [];
      const results = {};

      // Fetch users data
      try {
        const usersResponse = await userAPI.getAllUsers();
        results.users = usersResponse.data;
      } catch (err) {
        console.log('Users endpoint not available or error:', err.message);
        results.users = null;
      }

      // Fetch staff data
      try {
        const staffResponse = await userAPI.getAllStaff();
        results.staff = staffResponse.data;
      } catch (err) {
        console.log('Staff endpoint not available or error:', err.message);
        results.staff = null;
      }

      // Fetch test types
      try {
        const testTypesResponse = await testAPI.getAllTestTypes();
        results.testTypes = testTypesResponse.data;
      } catch (err) {
        console.log('Test types endpoint not available or error:', err.message);
        results.testTypes = null;
      }

      // Fetch patient tests - Updated to handle the correct response structure
      try {
        const patientTestsResponse = await testAPI.getAllPatientTests();
        console.log('Patient tests response structure:', patientTestsResponse);
        results.patientTests = patientTestsResponse.data;
      } catch (err) {
        console.log('Patient tests endpoint not available or error:', err.message);
        results.patientTests = null;
      }

      // Process the data
      let totalPatients = 0;
      let activeUsers = 0;
      let totalStaff = 0;
      let totalTestTypes = 0;
      let totalTests = 0;
      let pendingTests = 0;
      let processingTests = 0;
      let completedTestsToday = 0;
      let pendingValidation = 0;

      // Process users data
      if (results.users) {
        if (Array.isArray(results.users)) {
          totalPatients = results.users.filter(user => user.role === 'PATIENT').length;
          activeUsers = results.users.filter(user => user.status === 'ACTIVE').length;
        } else if (results.users.data) {
          totalPatients = results.users.data.filter(user => user.role === 'PATIENT').length;
          activeUsers = results.users.data.filter(user => user.status === 'ACTIVE').length;
        }
      }

      // Process staff data
      if (results.staff) {
        totalStaff = Array.isArray(results.staff) ? results.staff.length : 
                    (results.staff.data ? results.staff.data.length : 0);
      }

      // Process test types data - Updated to handle correct structure
      if (results.testTypes) {
        if (results.testTypes.success && results.testTypes.data?.testTypes) {
          totalTestTypes = results.testTypes.data.testTypes.length;
        } else if (Array.isArray(results.testTypes)) {
          totalTestTypes = results.testTypes.length;
        } else if (results.testTypes.data && Array.isArray(results.testTypes.data)) {
          totalTestTypes = results.testTypes.data.length;
        }
      }

      // Process patient tests data - Updated to handle correct structure
      if (results.patientTests) {
        console.log('Processing patient tests:', results.patientTests);
        
        let tests = [];
        
        // Handle different response structures from the backend
        if (results.patientTests.success && results.patientTests.data?.patientTests) {
          // Structure: { success: true, data: { patientTests: [...], pagination: {...} } }
          tests = results.patientTests.data.patientTests;
        } else if (results.patientTests.success && Array.isArray(results.patientTests.data)) {
          // Structure: { success: true, data: [...] }
          tests = results.patientTests.data;
        } else if (Array.isArray(results.patientTests)) {
          // Direct array structure
          tests = results.patientTests;
        } else if (results.patientTests.data && Array.isArray(results.patientTests.data)) {
          // Structure: { data: [...] }
          tests = results.patientTests.data;
        }
        
        console.log('Extracted tests array:', tests);
        
        // Add safety check to ensure tests is an array
        if (Array.isArray(tests)) {
          totalTests = tests.length;
          const today = new Date().toDateString();
          
          tests.forEach(test => {
            console.log('Processing test:', test.id, 'Status:', test.status);
            switch (test.status) {
              case 'PENDING':
                pendingTests++;
                break;
              case 'PROCESSING':
                processingTests++;
                break;
              case 'COMPLETED':
                if (!test.reportUrl) {
                  pendingValidation++;
                }
                if (test.completedAt && new Date(test.completedAt).toDateString() === today) {
                  completedTestsToday++;
                }
                break;
              case 'VALIDATED':
                if (test.completedAt && new Date(test.completedAt).toDateString() === today) {
                  completedTestsToday++;
                }
                break;
            }
          });
        } else {
          console.log('Patient tests data is not an array:', typeof tests, tests);
        }
      }

      // Generate recent activity based on available data
      const recentActivity = generateRecentActivity(results);

      console.log('Final dashboard stats:', {
        totalPatients,
        totalTests,
        pendingTests: pendingTests + processingTests,
        totalStaff,
        totalTestTypes
      });

      setDashboardData({
        totalPatients,
        totalTests,
        pendingTests: pendingTests + processingTests,
        totalStaff,
        totalTestTypes,
        recentActivity,
        systemStats: {
          activeUsers,
          completedTestsToday,
          pendingValidation,
          processingTests
        }
      });

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError(`Failed to load dashboard data: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPaymentStats = async () => {
    try {
      const response = await getPaymentStats();
      setPaymentStats(response.data);
    } catch (error) {
      console.error('Error fetching payment stats:', error);
    }
  };

  const generateRecentActivity = (results) => {
    const activities = [];
    let idCounter = 1;

    // Add activities based on available data
    if (results.users) {
      activities.push({
        id: idCounter++,
        type: 'user_created',
        message: `System has ${Array.isArray(results.users) ? results.users.length : (results.users.data?.length || 0)} registered users`,
        time: '1 hour ago'
      });
    }

    if (results.staff) {
      activities.push({
        id: idCounter++,
        type: 'user_created',
        message: `${Array.isArray(results.staff) ? results.staff.length : (results.staff.data?.length || 0)} staff members active`,
        time: '2 hours ago'
      });
    }

    if (results.patientTests) {
      // Updated to handle the correct structure
      let tests = [];
      
      if (results.patientTests.success && results.patientTests.data?.patientTests) {
        tests = results.patientTests.data.patientTests;
      } else if (results.patientTests.success && Array.isArray(results.patientTests.data)) {
        tests = results.patientTests.data;
      } else if (Array.isArray(results.patientTests)) {
        tests = results.patientTests;
      } else if (results.patientTests.data && Array.isArray(results.patientTests.data)) {
        tests = results.patientTests.data;
      }
      
      // Add safety check here too
      if (Array.isArray(tests)) {
        const completedToday = tests.filter(test => 
          test.status === 'COMPLETED' && 
          test.completedAt && 
          new Date(test.completedAt).toDateString() === new Date().toDateString()
        ).length;

        if (completedToday > 0) {
          activities.push({
            id: idCounter++,
            type: 'test_completed',
            message: `${completedToday} tests completed today`,
            time: '3 hours ago'
          });
        }
      }
    }

    if (results.testTypes) {
      let testTypesCount = 0;
      if (results.testTypes.success && results.testTypes.data?.testTypes) {
        testTypesCount = results.testTypes.data.testTypes.length;
      } else if (Array.isArray(results.testTypes)) {
        testTypesCount = results.testTypes.length;
      } else if (results.testTypes.data && Array.isArray(results.testTypes.data)) {
        testTypesCount = results.testTypes.data.length;
      }
      
      activities.push({
        id: idCounter++,
        type: 'system',
        message: `${testTypesCount} test types configured`,
        time: '4 hours ago'
      });
    }

    // Add default activity if no data
    if (activities.length === 0) {
      activities.push({
        id: 1,
        type: 'system',
        message: 'System is running normally',
        time: 'Just now'
      });
    }

    return activities;
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'user_created': return 'fas fa-user-plus text-success';
      case 'test_completed': return 'fas fa-check-circle text-primary';
      case 'test_validated': return 'fas fa-certificate text-warning';
      case 'system': return 'fas fa-cog text-info';
      default: return 'fas fa-info-circle text-muted';
    }
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        <i className="fas fa-exclamation-triangle me-2"></i>
        {error}
        <button className="btn btn-outline-danger btn-sm ms-3" onClick={fetchDashboardData}>
          Retry
        </button>
        <div className="mt-2">
          <small className="text-muted">
            Make sure the backend server is running and the API endpoints are accessible.
          </small>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in p-4">
      {/* Action Buttons */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-0">Welcome back, Administrator</h2>
          <p className="text-muted mb-0">Here's what's happening in your lab today</p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-primary" onClick={fetchDashboardData}>
            <i className="fas fa-sync-alt me-2"></i>Refresh
          </button>
        </div>
      </div>

        
    {/* Laboratory Banner Image */}
    <div className="mb-4">
      <img 
        src="/laboratory.jpg"
        alt="Laboratory" 
        className="img-fluid rounded shadow-sm"
        style={{ width: '100%', maxHeight: '250px', objectFit: 'cover' }}
      />
    </div>


      {/* Statistics Cards */}
      <div className="row g-3 mb-4">
        <div className="col-lg-3 col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-primary bg-opacity-10 p-3 rounded">
                    <i className="fas fa-users text-primary fs-4"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h3 className="mb-0">{dashboardData.totalPatients.toLocaleString()}</h3>
                  <p className="text-muted mb-0" style={{fontSize: '15px', fontWeight: '500'}}>Total Patient</p>
                  <small className="text-success" style={{fontSize: '13px'}}>
                    <i className="fas fa-user-check me-1"></i>
                    {dashboardData.systemStats.activeUsers} active users
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-success bg-opacity-10 p-3 rounded">
                    <i className="fas fa-vial text-success fs-4"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h3 className="mb-0">{dashboardData.totalTests.toLocaleString()}</h3>
                  <p className="text-muted mb-0" style={{fontSize: '15px', fontWeight: '500'}}>Total Tests</p>
                  <small className="text-info" style={{fontSize: '13px'}}>
                    <i className="fas fa-check-circle me-1"></i>
                    {dashboardData.systemStats.completedTestsToday} completed today
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-warning bg-opacity-10 p-3 rounded">
                    <i className="fas fa-clock text-warning fs-4"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h3 className="mb-0">{dashboardData.pendingTests}</h3>
                  <p className="text-muted mb-0" style={{fontSize: '15px', fontWeight: '500'}}>Pending Tests</p>
                  <small className="text-warning" style={{fontSize: '13px'}}>
                    <i className="fas fa-exclamation-triangle me-1"></i>
                    {dashboardData.systemStats.pendingValidation} need validation
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-info bg-opacity-10 p-3 rounded">
                    <i className="fas fa-user-md text-info fs-4"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h3 className="mb-0">{dashboardData.totalStaff}</h3>
                  <p className="text-muted mb-0" style={{fontSize: '15px', fontWeight: '500'}}>Staff Members</p>
                  <small className="text-muted" style={{fontSize: '13px'}}>
                    <i className="fas fa-flask me-1"></i>
                    {dashboardData.totalTestTypes} test types
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Areas */}
      <div className="row g-3">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm mb-3">
            <div className="card-header bg-white">
              <h5 className="card-title mb-0">Quick Stats</h5>
            </div>
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span style={{fontSize: '14px'}}><i className="fas fa-user-friends text-primary me-2"></i>Active Users</span>
                <span className="badge bg-primary" style={{fontSize: '13px', padding: '6px 12px'}}>{dashboardData.systemStats.activeUsers}</span>
              </div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span style={{fontSize: '14px'}}><i className="fas fa-check-double text-success me-2"></i>Completed Today</span>
                <span className="badge bg-success" style={{fontSize: '13px', padding: '6px 12px'}}>{dashboardData.systemStats.completedTestsToday}</span>
              </div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span style={{fontSize: '14px'}}><i className="fas fa-hourglass-half text-warning me-2"></i>Pending Validation</span>
                <span className="badge bg-warning" style={{fontSize: '13px', padding: '6px 12px'}}>{dashboardData.systemStats.pendingValidation}</span>
              </div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span style={{fontSize: '14px'}}><i className="fas fa-cogs text-info me-2"></i>Processing</span>
                <span className="badge bg-info" style={{fontSize: '13px', padding: '6px 12px'}}>{dashboardData.systemStats.processingTests}</span>
              </div>
              <hr />
              <div className="d-grid gap-2">
                <a href="/admin/users" className="btn btn-outline-primary btn-sm">
                  <i className="fas fa-users me-2"></i>Manage Users
                </a>
                <a href="/admin/tests" className="btn btn-outline-success btn-sm">
                  <i className="fas fa-vial me-2"></i>Manage Tests
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white">
              <h5 className="card-title mb-0">System Status</h5>
            </div>
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span style={{fontSize: '14px'}}>API Connection</span>
                <span className="badge bg-success" style={{fontSize: '13px', padding: '6px 12px'}}>Connected</span>
              </div>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span style={{fontSize: '14px'}}>Database</span>
                <span className="badge bg-success" style={{fontSize: '13px', padding: '6px 12px'}}>Online</span>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <span style={{fontSize: '14px'}}>Last Refresh</span>
                <small className="text-muted" style={{fontSize: '13px'}}>Just now</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;