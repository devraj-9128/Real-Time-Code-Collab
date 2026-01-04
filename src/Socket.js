// src/socket.js
import { io } from 'socket.io-client';

let socket = null;

export const initSocket = () => {
  const backendURL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

  if (socket) {
    socket.disconnect(); // cleanup old socket if already exists
  }

  socket = io(backendURL, {
    forceNew: true,
    reconnectionAttempts: Infinity,
    timeout: 10000,
    transports: ['websocket'], // optional but recommended for real-time performance
  });

  return socket;
};

export const getSocket = () => {
  if (!socket) {
    throw new Error("Socket not initialized. Call initSocket() first.");
  }
  return socket;
};
