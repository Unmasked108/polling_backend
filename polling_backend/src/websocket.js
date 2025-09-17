const WebSocket = require('ws');

let wss;
const pollRooms = new Map(); // pollId -> Set of WebSocket connections

const setupWebSocket = (webSocketServer) => {
  wss = webSocketServer;
  
  wss.on('connection', (ws) => {
    console.log('New WebSocket connection');
    
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message);
        
        switch (data.type) {
          case 'joinPoll':
            joinPollRoom(ws, data.pollId);
            break;
          case 'leavePoll':
            leavePollRoom(ws, data.pollId);
            break;
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });
    
    ws.on('close', () => {
      // Remove from all poll rooms
      pollRooms.forEach((clients, pollId) => {
        clients.delete(ws);
        if (clients.size === 0) {
          pollRooms.delete(pollId);
        }
      });
    });
  });
};

const joinPollRoom = (ws, pollId) => {
  if (!pollRooms.has(pollId)) {
    pollRooms.set(pollId, new Set());
  }
  pollRooms.get(pollId).add(ws);
  ws.currentPollId = pollId;
};

const leavePollRoom = (ws, pollId) => {
  if (pollRooms.has(pollId)) {
    pollRooms.get(pollId).delete(ws);
    if (pollRooms.get(pollId).size === 0) {
      pollRooms.delete(pollId);
    }
  }
  ws.currentPollId = null;
};

const broadcastPollUpdate = (pollId, pollData) => {
  if (pollRooms.has(pollId)) {
    const message = JSON.stringify({
      type: 'pollUpdate',
      pollId,
      data: pollData
    });
    
    pollRooms.get(pollId).forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(message);
      }
    });
  }
};

module.exports = { setupWebSocket, broadcastPollUpdate };