import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { testAPI } from '../../api/testApi';

const TechnicianDashboard = () => {
  const { user } = useAuth();
  const { showError } = useNotification();
  const [dashboardData, setDashboardData] = useState({
    assignedTests: 0,
    completedToday: 0,
    pendingValidation: 0,
    samplesProcessed: 0
  });

  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    fetchDashboardData();
    
    // Update time every second
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Fetch technician's assigned tests
      const myTestsResponse = await testAPI.getMyTests();
      const tests = myTestsResponse.data.data || [];
      
      // Calculate dashboard statistics
      const stats = calculateDashboardStats(tests);
      setDashboardData(stats);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      showError('Failed to load dashboard data');
      
      // Set fallback data
      setDashboardData({
        assignedTests: 0,
        completedToday: 0,
        pendingValidation: 0,
        samplesProcessed: 0
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Time
  const formatTime = (date) => {
  return date.toLocaleTimeString('en-US', {
    hour12: true,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

const formatDate = (date) => {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

  const calculateDashboardStats = (tests) => {
  const today = new Date().toDateString();
  
  // Active tests - tests that are PENDING or PROCESSING (not yet completed)
  const assignedTests = tests.filter(test => 
    test.status === 'PENDING' || 
    test.status === 'PROCESSING'
  ).length;
  
  // Completed today - tests that have completedAt date today or status changed to COMPLETED today
  const completedToday = tests.filter(test => {
    if (test.status === 'COMPLETED' && test.completedAt) {
      return new Date(test.completedAt).toDateString() === today;
    }
    // If completedAt is null but status is COMPLETED, check updatedAt
    if (test.status === 'COMPLETED' && test.updatedAt) {
      return new Date(test.updatedAt).toDateString() === today;
    }
    return false;
  }).length;
  
  // Pending validation - tests that are COMPLETED but not yet VALIDATED
  const pendingValidation = tests.filter(test => 
    test.status === 'COMPLETED'
  ).length;
  
  // Samples processed - tests that are COMPLETED or VALIDATED
  const samplesProcessed = tests.filter(test => 
    test.status === 'COMPLETED' || test.status === 'VALIDATED'
  ).length;
  
  return {
    assignedTests,
    completedToday,
    pendingValidation,
    samplesProcessed
  };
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

return (
  <div className="fade-in p-4">
    {/* Welcome Section - Simplified */}
    <div className="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h5 className="text-muted mb-0">Welcome back, {user?.firstName || 'Technician'}</h5>
        <small className="text-muted">Your daily work overview</small>
      </div>
      <div className="d-flex gap-2">
        <button 
          className="btn btn-outline-primary"
          onClick={fetchDashboardData}
        >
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

    {/* Top Row: Clock, Notice, and Statistics */}
    <div className="row g-3 mb-4">
      {/* Left Column: Clock and Reminder */}
      <div className="col-lg-6 col-md-12">
        <div className="row g-3">
          {/* Clock Card */}
          <div className="col-12">
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white border-bottom">
                <h6 className="card-title mb-0">
                  <i className="fas fa-clock me-2 text-primary"></i>
                  Current Time & Date
                </h6>
              </div>
              <div className="card-body text-center">
                <div className="mb-3">
                  <h2 className="text-primary mb-2">
                    {formatTime(currentTime)}
                  </h2>
                  <h5 className="text-muted mb-0">
                    {formatDate(currentTime)}
                  </h5>
                </div>
                <hr className="my-3" />
                <div className="row">
                  <div className="col-6">
                    <div className="text-center">
                      <div className="text-success fw-bold">
                        {currentTime.getDay() === 5 ? 'Friday' : 'Work Day'}
                      </div>
                      <small className="text-muted">Day Type</small>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="text-center">
                      <div className="text-info fw-bold">
                        {currentTime.getHours() < 10 ? 'Morning Shift' : 
                         currentTime.getHours() < 18 ? 'Day Shift' : 'Evening Shift'}
                      </div>
                      <small className="text-muted">Current Shift</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Reminder Card */}
          <div className="col-12">
            <div className="card border-0 shadow-sm bg-light border-start border-warning border-4">
              <div className="card-body py-3">
                <div className="d-flex align-items-center">
                  <div className="me-3">
                    <i className="fas fa-clock text-warning fs-4"></i>
                  </div>
                  <div className="flex-grow-1">
                    <h6 className="mb-1 text-dark">
                      Important Reminder
                    </h6>
                    <p className="mb-0 text-muted small">
                      <strong>Friday Deadline:</strong> All tests must be completed by <strong>10:00 AM</strong>. 
                      Please report any incomplete tests to administration by <strong>2:00 PM</strong> for proper scheduling.
                    </p>
                  </div>
                  <div className="ms-3">
                    <i className="fas fa-calendar-check text-warning fs-5"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Statistics Cards */}
      <div className="col-lg-6 col-md-12">
        <div className="row g-3 h-100">
          <div className="col-lg-6 col-md-6">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body text-center">
                <div className="bg-warning bg-opacity-10 p-3 rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px' }}>
                  <i className="fas fa-tasks text-warning fs-4"></i>
                </div>
                <h3 className="mb-1">{dashboardData.assignedTests}</h3>
                <p className="text-muted mb-0 small">Active Tests</p>
              </div>
            </div>
          </div>

          <div className="col-lg-6 col-md-6">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body text-center">
                <div className="bg-success bg-opacity-10 p-3 rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px' }}>
                  <i className="fas fa-check-circle text-success fs-4"></i>
                </div>
                <h3 className="mb-1">{dashboardData.completedToday}</h3>
                <p className="text-muted mb-0 small">Completed Today</p>
              </div>
            </div>
          </div>

          <div className="col-lg-6 col-md-6">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body text-center">
                <div className="bg-info bg-opacity-10 p-3 rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px' }}>
                  <i className="fas fa-vial text-info fs-4"></i>
                </div>
                <h3 className="mb-1">{dashboardData.samplesProcessed}</h3>
                <p className="text-muted mb-0 small">Samples Processed</p>
              </div>
            </div>
          </div>

          <div className="col-lg-6 col-md-6">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body text-center">
                <div className="bg-danger bg-opacity-10 p-3 rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px' }}>
                  <i className="fas fa-hourglass-half text-danger fs-4"></i>
                </div>
                <h3 className="mb-1">{dashboardData.pendingValidation}</h3>
                <p className="text-muted mb-0 small">Pending Validation</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

};

export default TechnicianDashboard;