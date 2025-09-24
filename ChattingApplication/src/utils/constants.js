// export const WS_URL = 'ws://localhost:8080';
// export const CHAT_STORAGE_KEY = 'chatMessages';
// utils/constants.js
// Use mock WebSocket in development, real WebSocket in production
import { useContext, createContext } from 'react';

export const WS_URL = 'ws://localhost:8080';

export const CHAT_STORAGE_KEY = 'chatMessages';

// Fallback to mock WebSocket if real WebSocket fails
export const createWebSocket = (url) => {
  try {
    // Try to use real WebSocket first
    if (typeof WebSocket !== 'undefined') {
      return new WebSocket(url);
    }
    throw new Error('WebSocket not supported');
  } catch (error) {
    console.warn('Real WebSocket not available, using mock:', error);
    // Import mock only when needed
    import('./websocketServer').then(({ createMockWebSocket }) => {
      return createMockWebSocket(url);
    }).catch(() => {
      console.error('Failed to create mock WebSocket');
      throw error;
    });
  }
};


export const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) { // this checks if context is there or not
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
