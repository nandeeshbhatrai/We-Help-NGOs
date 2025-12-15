import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import './App.css';
import ReportSubmission from './components/ReportSubmission';
import BulkUpload from './components/BulkUpload';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import ProtectedRoute from './components/ProtectedRoute';
import { adminLogout, checkAuth } from './api';

function Navbar() {
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const verifyAdmin = async () => {
      const token = localStorage.getItem('adminToken');
      if (token) {
        try {
          const response = await checkAuth();
          setIsAdmin(response.authenticated);
        } catch (error) {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
    };
    verifyAdmin();
    
    // Re-check auth when location changes
    const interval = setInterval(verifyAdmin, 5000);
    return () => clearInterval(interval);
  }, [location]);

  const handleLogout = async () => {
    await adminLogout();
    setIsAdmin(false);
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <h1 className="nav-title">WeDoGood</h1>
        <div className="nav-links">
          <Link to="/" className="nav-link">Submit Report</Link>
          <Link to="/upload" className="nav-link">Bulk Upload</Link>
          {isAdmin ? (
            <>
              <Link to="/dashboard" className="nav-link">Dashboard</Link>
              <button onClick={handleLogout} className="nav-link nav-button">
                Logout
              </button>
            </>
          ) : (
            <Link to="/admin/login" className="nav-link">Admin Dashboard</Link>
          )}
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<ReportSubmission />} />
            <Route path="/upload" element={<BulkUpload />} />
            <Route path="/admin/login" element={<Login />} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

