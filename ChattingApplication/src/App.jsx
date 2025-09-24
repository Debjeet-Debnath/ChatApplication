// src/App.js
import React from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider } from './utils/AuthContext';
import { useAuth } from './utils/constants';
import Login from './components/Login';
import ChatApp from './components/ChatApp';
import './App.scss';

// Protected Route component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, currentUser } = useAuth();
  console.log('ProtectedRoute - isAuthenticated:', isAuthenticated, 'currentUser:', currentUser);
  
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

// Main App Content with Routing
const AppContent = () => {
  const { isAuthenticated, currentUser, isLoading } = useAuth();
  const navigate = useNavigate();

  console.log('AppContent - isAuthenticated:', isAuthenticated, 'currentUser:', currentUser, 'isLoading:', isLoading);

  // Redirect to user's chat room if already authenticated and on login page
  React.useEffect(() => {
    if (isAuthenticated && currentUser && window.location.pathname === '/login') {
      console.log('Redirecting from login to chat room:', currentUser);
      navigate(`/${currentUser}`, { replace: true });
    }
  }, [isAuthenticated, currentUser, navigate]);

  if (isLoading) {
    console.log('App is loading...');
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="App">
      <Routes>
        {/* Login route */}
        <Route 
          path="/login" 
          element={
            !isAuthenticated ? (
              <Login />
            ) : (
              <Navigate to={`/${currentUser}`} replace />
            )
          } 
        />
        
        {/* User-specific chat route */}
        <Route 
          path="/:username" 
          element={
            <ProtectedRoute>
              <ChatApp />
            </ProtectedRoute>
          } 
        />
        
        {/* Default redirect */}
        <Route 
          path="/" 
          element={
            isAuthenticated ? (
              <Navigate to={`/${currentUser}`} replace />
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
        
        {/* Catch all route */}
        <Route 
          path="*" 
          element={
            <Navigate to={isAuthenticated ? `/${currentUser}` : '/login'} replace />
          } 
        />
      </Routes>
    </div>
  );
};

// Wrap with AuthProvider
const App = () => {
  return (
     <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
