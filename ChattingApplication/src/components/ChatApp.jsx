// src/components/ChatApp/ChatApp.jsx
import React, { useState, useCallback, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import useWebSocket from '../hooks/useWebSocket';
import useLocalStorage from '../hooks/useLocalStorage';
import { useAuth } from '../utils/constants';
import MessageList from './MessageList';
import InputArea from './InputArea';
import TypingIndicator from './TypingIndicator';
import { CHAT_STORAGE_KEY } from '../utils/constants';
import '../styles/ChatApp.scss';

const ChatApp = () => {
  const [messages, setMessages] = useLocalStorage(CHAT_STORAGE_KEY, []);
  const [typingUsers, setTypingUsers] = useState({});
  const [connectionStatus, setConnectionStatus] = useState('Connecting...');
  const { currentUser, serverUrl, logout } = useAuth();
  const { username } = useParams(); // Get username from URL params

  // Verify URL username matches logged-in user
  useEffect(() => {
    if (username && currentUser && username !== currentUser) {
      console.warn('URL username does not match logged-in user');
      // You might want to handle this mismatch appropriately
    }
  }, [username, currentUser]);

  // Handle different types of WebSocket messages
  const handleWebSocketMessage = useCallback((message) => {
    
    console.log('Received message:', message);
    
    switch (message.type) {
      case 'typing':
        if (message.sender !== currentUser) {
          setTypingUsers(prev => ({
            ...prev,
            [message.sender]: true
          }));
          
          setTimeout(() => {
            setTypingUsers(prev => ({
              ...prev,
              [message.sender]: false
            }));
          }, 2000);
        }
        break;
      
      case 'text':
      case 'image':
      case 'file':
      case 'system':
        setMessages(prev => [...prev, message]);
        break;
      
      case 'user_joined':
      case 'user_left':
        setMessages(prev => [...prev, {
          id: Date.now(),
          type: 'system',
          content: `${message.username} ${message.type === 'user_joined' ? 'joined' : 'left'} the chat`,
          timestamp: Date.now()
        }]);
        break;
      
      case 'error':
        console.error('Server error:', message.content);
        break;
      
      default:
        console.warn('Unknown message type:', message.type);
    }
  }, [setMessages, currentUser]);

  const { sendMessage, isConnected } = useWebSocket(serverUrl, handleWebSocketMessage);

  useEffect(() => {
    setConnectionStatus(isConnected ? 'Connected' : 'Disconnected');
  }, [isConnected]);

  const handleSendMessage = useCallback((messageData) => {
    const message = {
      id: Date.now(),
      type: messageData.type,
      sender: currentUser,
      content: messageData.content,
      timestamp: Date.now(),
      ...(messageData.fileName && { fileName: messageData.fileName }),
      ...(messageData.fileSize && { fileSize: messageData.fileSize })
    };

    setMessages(prev => [...prev, message]);
    
    const sent = sendMessage(message);
    
    if (!sent) {
      console.warn('Message could not be sent via WebSocket, but is saved locally');
    }
  }, [sendMessage, setMessages, currentUser]);

  const handleTyping = useCallback((isTyping) => {
    if (isTyping) {
      sendMessage({
        type: 'typing',
        sender: currentUser,
        timestamp: Date.now()
      });
    }
  }, [sendMessage, currentUser]);

  const activeTypingUsers = Object.entries(typingUsers)
    .filter(([user, isTyping]) => isTyping && user !== currentUser)
    .map(([user]) => user);

  return (
    <div className="chat-app">
      <div className="chat-header">
        <div className="header-left">
          <h1>Chat Room - {username}</h1>
          <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
            {connectionStatus}
          </div>
        </div>
        <div className="header-right">
          <span className="username">Logged in as: {currentUser}</span>
          <button onClick={logout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>
      
      <MessageList messages={messages} currentUser={currentUser} />
      
      {activeTypingUsers.length > 0 && (
        <TypingIndicator users={activeTypingUsers} />
      )}
      
      <InputArea 
        onSendMessage={handleSendMessage}
        onTyping={handleTyping}
        disabled={!isConnected}
      />
    </div>
  );
};

export default ChatApp;