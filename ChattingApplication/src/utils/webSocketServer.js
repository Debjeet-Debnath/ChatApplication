// utils/websocketServer.js
// This is a simple mock WebSocket server for development
// In production, you would use a real WebSocket server

class MockWebSocketServer {
  constructor() {
    this.clients = new Set();
    this.messageHandlers = new Set();
    this.connected = true;
    
    // Simulate connection delay
    setTimeout(() => {
      console.log('Mock WebSocket Server ready');
      this.connected = true;
    }, 1000);
  }

  // Simulate receiving a message
  receiveMessage(message) {
    try {
      
      // Broadcast to all clients
      this.clients.forEach(client => {
        if (client.readyState === 1) { // OPEN state
          setTimeout(() => {
            client.onmessage({ data: message });
          }, 100); // Small delay to simulate network
        }
      });
    } catch (error) {
      console.error('Error parsing message:', error);
    }
  }

  // Simulate WebSocket connection
  connect() {
    const mockSocket = {
      readyState: 1, // OPEN
      send: (message) => {
        console.log('Message sent to server:', message);
        // Simulate server receiving message after a short delay
        setTimeout(() => this.receiveMessage(message), 100);
      },
      close: () => {
        mockSocket.readyState = 3; // CLOSED
        this.clients.delete(mockSocket);
      },
      onmessage: null,
      onopen: null,
      onerror: null,
      onclose: null
    };

    // Simulate connection opening after a short delay
    setTimeout(() => {
      if (mockSocket.onopen) mockSocket.onopen();
    }, 500);

    this.clients.add(mockSocket);
    return mockSocket;
  }
}

// Create singleton instance
export const mockServer = new MockWebSocketServer();

// Mock WebSocket implementation for development
export const createMockWebSocket = (url) => {
  console.log('Creating mock WebSocket connection to:', url);
  return mockServer.connect();
};