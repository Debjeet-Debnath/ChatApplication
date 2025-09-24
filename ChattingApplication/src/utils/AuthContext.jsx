import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext }  from './constants';

// This is basically a large object(context) that information of all the logins and logouts are stored here and it is global to the entire app
export const AuthProvider = ({ children }) => {

  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

useEffect(() => {
  const savedUser = localStorage.getItem('chatUser');

  if (savedUser && !currentUser) {
    // Restore user from localStorage if available
    setCurrentUser(savedUser);
    
  }

  // Always redirect if a user is logged in
  if (currentUser) {
    navigate(`/${currentUser}`, { replace: true });
  }

  setIsLoading(false);
}, [currentUser, navigate]);

  const login = (username) => {
    console.log('Logging in user:', username);
    setCurrentUser(username);
    localStorage.setItem('chatUser', username);
    // Redirect to user's chat room
    navigate(`/${username}`, { replace: true });
  };

  const logout = () => {
    console.log('Logging out user');
    setCurrentUser(null);
    localStorage.removeItem('chatUser');
    // Redirect to login page
    navigate('/login', { replace: true });
  };

  const value = {
    currentUser,
    login,
    logout,
    isAuthenticated: !!currentUser,
    isLoading,
    serverUrl: 'ws://localhost:8080'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
