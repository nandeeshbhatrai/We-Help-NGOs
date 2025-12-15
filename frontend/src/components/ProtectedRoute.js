import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { checkAuth } from '../api';

const ProtectedRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyAuth = async () => {
      const token = localStorage.getItem('adminToken');
      
      if(!token){
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }

      try {
        const response = await checkAuth();
        if(response.authenticated){
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem('adminToken');
          setIsAuthenticated(false);
        }
      } catch (error){
        // Token is invalid, remove it
        localStorage.removeItem('adminToken');
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    verifyAuth();
  }, []);

  if(loading){
    return (
      <div className="loading" style={{ padding: '2rem', textAlign: 'center' }}>
        Verifying authentication...
      </div>
    );
  }

  if(!isAuthenticated){
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

export default ProtectedRoute;

