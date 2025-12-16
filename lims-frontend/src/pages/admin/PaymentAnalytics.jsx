import React, { useState, useEffect } from 'react';
import { getPaymentStats, getDailyRevenueTrend, getAllPayments } from '../../api/paymentApi';
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';

const PaymentAnalytics = () => {
  const [stats, setStats] = useState(null);
  const [revenueTrend, setRevenueTrend] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: '',
  });
  const [trendDays, setTrendDays] = useState(30);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  useEffect(() => {
    fetchAnalytics();
  }, [dateRange, trendDays]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [statsResponse, trendResponse] = await Promise.all([
        getPaymentStats(dateRange),
        getDailyRevenueTrend(trendDays),
      ]);

      setStats(statsResponse.data);
      setRevenueTrend(trendResponse.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDateFilterChange = (e) => {
    const { name, value } = e.target;
    setDateRange((prev) => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    setDateRange({ startDate: '', endDate: '' });
    setTrendDays(30);
  };

  const exportToCSV = async () => {
    try {
      // Fetch all payments with full details
      const response = await getAllPayments(dateRange);
      const payments = response.data?.payments || response.data || [];

      if (payments.length === 0) {
        alert('No payment data available to export');
        return;
      }

      // Format payment data for CSV with all details
      const csvData = payments.map((payment, index) => ({
        'No.': index + 1,
        'Test ID': payment.patientTest?.testNumber || 'N/A',
        'Test Name': payment.patientTest?.testType?.name || 'N/A',
        'Patient Name': payment.patient 
          ? `${payment.patient.user.firstName} ${payment.patient.user.lastName}` 
          : 'N/A',
        'Patient ID': payment.patient?.patientId || 'N/A',
        'Amount (LKR)': parseFloat(payment.amount).toFixed(2),
        'Payment Method': payment.paymentMethod,
        'Payment Status': payment.status,
        'Transaction ID': payment.transactionId || 'N/A',
        'Payment Date': new Date(payment.paymentDate).toLocaleDateString('en-US'),
        'Notes': payment.notes || ''
      }));

      // Calculate total
      const totalAmount = payments.reduce((sum, payment) => sum + parseFloat(payment.amount), 0);

      // Build CSV content
      const headers = Object.keys(csvData[0]).join(',');
      const rows = csvData.map((row) => Object.values(row).map(val => 
        typeof val === 'string' && val.includes(',') ? `"${val}"` : val
      ).join(','));
      
      // Add summary rows
      const summaryRows = [
        '',
        '',
        `TOTAL PAYMENTS:,${payments.length}`,
        `TOTAL AMOUNT (LKR):,${totalAmount.toFixed(2)}`,
        '',
        `Report Generated:,${new Date().toLocaleString('en-US')}`,
        dateRange.startDate ? `Period:,"${dateRange.startDate} to ${dateRange.endDate}"` : ''
      ];

      const csv = [
        'PAYMENT REPORT',
        '',
        headers,
        ...rows,
        ...summaryRows
      ].join('\n');

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Payment-Report-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting to CSV:', error);
      alert('Failed to export payment report');
    }
  };

  if (loading && !stats) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // Prepare chart data
  const paymentMethodData = stats?.paymentsByMethod?.map((item) => ({
    name: item.paymentMethod,
    value: parseFloat(item._sum.amount || 0),
    count: item._count,
  })) || [];

  const paymentStatusData = [
    { name: 'Completed', value: stats?.completedPayments || 0 },
  ];

  return (
    <div className="container-fluid py-4">
      <div className="row mb-4">
        <div className="col">
          <h5 className="mb-0">
            <i className="fas fa-chart-line me-2"></i>
            Payment Analytics
          </h5>
        </div>
        <div className="col-auto">
          <button className="btn btn-success" onClick={exportToCSV}>
            <i className="fas fa-download me-2"></i>
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label">Start Date</label>
              <input
                type="date"
                className="form-control"
                name="startDate"
                value={dateRange.startDate}
                onChange={handleDateFilterChange}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">End Date</label>
              <input
                type="date"
                className="form-control"
                name="endDate"
                value={dateRange.endDate}
                onChange={handleDateFilterChange}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Trend Period (Days)</label>
              <select
                className="form-select"
                value={trendDays}
                onChange={(e) => setTrendDays(parseInt(e.target.value))}
              >
                <option value={7}>Last 7 Days</option>
                <option value={30}>Last 30 Days</option>
                <option value={60}>Last 60 Days</option>
                <option value={90}>Last 90 Days</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">&nbsp;</label>
              <button className="btn btn-secondary w-100" onClick={handleReset}>
                <i className="fas fa-redo me-2"></i>
                Reset Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card bg-success text-white">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 opacity-75">Total Revenue</h6>
              <h3 className="card-title mb-0">
                LKR {parseFloat(stats?.totalRevenue || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-info text-white">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 opacity-75">Completed Payments</h6>
              <h3 className="card-title mb-0">
                {stats?.completedPayments || 0}
              </h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-primary text-white">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 opacity-75">Average Payment</h6>
              <h3 className="card-title mb-0">
                LKR {parseFloat(stats?.averagePayment || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-secondary text-white">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 opacity-75">Payment Methods</h6>
              <h3 className="card-title mb-0">
                {stats?.paymentsByMethod?.length || 0}
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="row mb-4">
        <div className="col-lg-8">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="fas fa-chart-line me-2"></i>
                Revenue Trend (Last {trendDays} Days)
              </h5>
            </div>
            <div className="card-body">
              {revenueTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={revenueTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip
                      formatter={(value) => `LKR ${parseFloat(value).toFixed(2)}`}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="amount"
                      stroke="#0088FE"
                      strokeWidth={2}
                      name="Revenue"
                      dot={{ fill: '#0088FE', r: 5 }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-5 text-muted">
                  <i className="fas fa-chart-line fa-3x mb-3"></i>
                  <p>No revenue data available for this period</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="fas fa-credit-card me-2"></i>
                Payment Methods
              </h5>
            </div>
            <div className="card-body">
              {paymentMethodData.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={paymentMethodData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label={(entry) => `${entry.name}: LKR ${entry.value.toFixed(0)}`}
                      >
                        {paymentMethodData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => `LKR ${parseFloat(value).toFixed(2)}`}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="mt-3">
                    {paymentMethodData.map((item, index) => (
                      <div key={index} className="d-flex justify-content-between mb-2">
                        <span>
                          <i className="fas fa-circle me-2" style={{ color: COLORS[index % COLORS.length] }}></i>
                        </span>
                        <span className="fw-bold">{item.count} payments</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-5 text-muted">
                  <i className="fas fa-credit-card fa-3x mb-3"></i>
                  <p>No payment method data available</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="row">
        <div className="col-lg-6">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="fas fa-calendar-alt me-2"></i>
                Recent Payment Activity
              </h5>
            </div>
            <div className="card-body">
              {revenueTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={revenueTrend.slice(-7)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip
                      formatter={(value) => `LKR ${parseFloat(value).toFixed(2)}`}
                    />
                    <Legend />
                    <Bar dataKey="amount" name="Daily Revenue" fill="#0088FE" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-5 text-muted">
                  <i className="fas fa-calendar-alt fa-3x mb-3"></i>
                  <p>No recent payment data available</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="fas fa-info-circle me-2"></i>
                Summary Information
              </h5>
            </div>
            <div className="card-body">
              <div className="list-group list-group-flush">
                <div className="list-group-item d-flex justify-content-between align-items-center">
                  <span>
                    <i className="fas fa-check-circle text-success me-2"></i>
                    Completed Payments
                  </span>
                  <span className="badge bg-success rounded-pill">
                    {stats?.completedPayments || 0}
                  </span>
                </div>

                <div className="list-group-item d-flex justify-content-between align-items-center">
                  <span>
                    <i className="fas fa-money-bill-wave text-success me-2"></i>
                    Total Revenue
                  </span>
                  <span className="badge bg-success rounded-pill">
                    LKR {parseFloat(stats?.totalRevenue || 0).toFixed(2)}
                  </span>
                </div>

                <div className="list-group-item d-flex justify-content-between align-items-center">
                  <span>
                    <i className="fas fa-calculator text-primary me-2"></i>
                    Average Payment
                  </span>
                  <span className="badge bg-primary rounded-pill">
                    LKR {parseFloat(stats?.averagePayment || 0).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentAnalytics;