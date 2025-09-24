const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8080 });

let activeUsers = new Set();

wss.on('connection', (ws) => {
  console.log('Client connected');
  
  ws.on('message', (message) => {
    const data = JSON.parse(message.toString());
    console.log('Received:', data);

    if (data.type === 'check_username') {
      if (activeUsers.has(data.username)) {
        ws.send(JSON.stringify({ type: 'username_taken' }));
      } else {
        activeUsers.add(data.username);
        ws.send(JSON.stringify({ type: 'username_available' }));
      }
    } else if (data.type === 'logout') {
      activeUsers.delete(data.username);
      console.log(`${data.username} logged out`);
    } else {
      // Broadcast chat messages to everyone else
      wss.clients.forEach((client) => {
        if (client !== ws && client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify(data));
        }
      });
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected');
    // Optional: you could remove user from activeUsers here if you tracked them per-connection
  });
});

console.log('WebSocket server running on ws://localhost:8080');
