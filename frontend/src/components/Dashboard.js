import React, { useState, useEffect } from 'react';
import { getDashboard } from '../api';
import './Dashboard.css';

const Dashboard = () => {
  const [filterType, setFilterType] = useState('single'); // 'single' or 'range'
  const [month, setMonth] = useState('');
  const [startMonth, setStartMonth] = useState('');
  const [endMonth, setEndMonth] = useState('');
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Set default month to current month
  useEffect(() => {
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    setMonth(currentMonth);
    setStartMonth(currentMonth);
    setEndMonth(currentMonth);
    fetchDashboard(currentMonth);
  }, []);

  const fetchDashboard = async (selectedMonth = null, start = null, end = null) => {
    setLoading(true);
    setError('');
    
    try {
      const data = await getDashboard(selectedMonth, start, end);
      setDashboardData(data);
    } catch (err) {
      // Handle authentication errors
      if (err.response?.status === 401) {
        localStorage.removeItem('adminToken');
        window.location.href = '/admin/login';
        return;
      }
      
      const errorMessage = err.response?.data?.error || 
                          err.response?.data || 
                          'Failed to load dashboard data.';
      setError(errorMessage);
      setDashboardData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterTypeChange = (e) => {
    const newType = e.target.value;
    setFilterType(newType);
    
    // Reset and fetch based on new filter type
    if (newType === 'single' && month) {
      fetchDashboard(month);
    } else if (newType === 'range' && startMonth && endMonth) {
      fetchDashboard(null, startMonth, endMonth);
    }
  };

  const handleMonthChange = (e) => {
    const selectedMonth = e.target.value;
    setMonth(selectedMonth);
    if (filterType === 'single') {
      fetchDashboard(selectedMonth);
    }
  };

  const handleStartMonthChange = (e) => {
    const selectedStart = e.target.value;
    setStartMonth(selectedStart);
    setError(''); // Clear any previous errors
    if (filterType === 'range' && selectedStart && endMonth) {
      if (selectedStart > endMonth) {
        setError('Start month must be less than or equal to end month');
        return;
      }
      fetchDashboard(null, selectedStart, endMonth);
    }
  };

  const handleEndMonthChange = (e) => {
    const selectedEnd = e.target.value;
    setEndMonth(selectedEnd);
    setError(''); // Clear any previous errors
    if (filterType === 'range' && startMonth && selectedEnd) {
      if (startMonth > selectedEnd) {
        setError('Start month must be less than or equal to end month');
        return;
      }
      fetchDashboard(null, startMonth, selectedEnd);
    }
  };

  const handleApplyRange = () => {
    if (startMonth && endMonth) {
      if (startMonth > endMonth) {
        setError('Start month must be less than or equal to end month');
        return;
      }
      setError('');
      fetchDashboard(null, startMonth, endMonth);
    } else {
      setError('Please select both start and end months');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-IN').format(num);
  };

  return (
    <div className="card">
      <h2>Admin Dashboard</h2>
      
      <div className="filter-container">
        <div className="filter-type-selector">
          <label>
            <input
              type="radio"
              value="single"
              checked={filterType === 'single'}
              onChange={handleFilterTypeChange}
            />
            Single Month
          </label>
          <label>
            <input
              type="radio"
              value="range"
              checked={filterType === 'range'}
              onChange={handleFilterTypeChange}
            />
            Date Range
          </label>
        </div>

        {filterType === 'single' ? (
          <div className="month-selector">
            <label htmlFor="month-select">Select Month:</label>
            <input
              type="month"
              id="month-select"
              value={month}
              onChange={handleMonthChange}
              className="month-input"
            />
          </div>
        ) : (
          <div className="range-selector">
            <div className="range-input-group">
              <label htmlFor="start-month">Start Month:</label>
              <input
                type="month"
                id="start-month"
                value={startMonth}
                onChange={handleStartMonthChange}
                className="month-input"
              />
            </div>
            <div className="range-input-group">
              <label htmlFor="end-month">End Month:</label>
              <input
                type="month"
                id="end-month"
                value={endMonth}
                onChange={handleEndMonthChange}
                className="month-input"
              />
            </div>
            <button 
              type="button" 
              className="btn btn-primary"
              onClick={handleApplyRange}
            >
              Apply Range
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading">Loading dashboard data...</div>
      ) : dashboardData ? (
        <>
          <div className="dashboard-stats">
            <div className="stat-card">
              <h3>Total NGOs Reporting</h3>
              <div className="stat-value">{formatNumber(dashboardData.total_ngos_reporting)}</div>
            </div>
            
            <div className="stat-card" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
              <h3>Total People Helped</h3>
              <div className="stat-value">{formatNumber(dashboardData.total_people_helped)}</div>
            </div>
            
            <div className="stat-card" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
              <h3>Total Events Conducted</h3>
              <div className="stat-value">{formatNumber(dashboardData.total_events_conducted)}</div>
            </div>
            
            <div className="stat-card" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
              <h3>Total Funds Utilized</h3>
              <div className="stat-value">{formatCurrency(dashboardData.total_funds_utilized)}</div>
            </div>
          </div>
          
          <div className="dashboard-summary">
            <p className="summary-text">
              Summary for <strong>{dashboardData.month}</strong>
            </p>
          </div>
        </>
      ) : null}
    </div>
  );
};

export default Dashboard;

