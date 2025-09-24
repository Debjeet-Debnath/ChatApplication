// src/components/TypingIndicator/TypingIndicator.jsx
import React from 'react';
import '../styles/TypingIndicator.scss';

const TypingIndicator = ({ users }) => {
  if (!users || users.length === 0) return null;
  
  const userText = users.length === 1 
    ? `${users[0]} is typing` 
    : `${users.join(' and ')} are typing`;
  
  return (
    <div className="typing-indicator">
      <span>{userText}</span>
      <div className="typing-dots">
        <div className="dot"></div>
        <div className="dot"></div>
        <div className="dot"></div>
      </div>
    </div>
  );
};

export default TypingIndicator;