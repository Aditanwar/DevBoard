import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useAuth();
  const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    let socketInstance = null;

    if (user && user.token) {
      // Connect to Socket server when user is authenticated
      socketInstance = io(BACKEND_URL, {
        transports: ['websocket'],
        upgrade: false,
      });

      setSocket(socketInstance);

      socketInstance.on('connect', () => {
        console.log('Real-Time WebSocket Sync Connected');
      });

      socketInstance.on('disconnect', () => {
        console.log('Real-Time WebSocket Sync Disconnected');
      });
    } else {
      // Disconnect socket if user logs out
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    }

    return () => {
      if (socketInstance) {
        socketInstance.disconnect();
      }
    };
  }, [user]);

  // Scoped project room joining methods
  const joinProject = (projectId) => {
    if (socket) {
      socket.emit('join_project', projectId);
    }
  };

  const leaveProject = (projectId) => {
    if (socket) {
      socket.emit('leave_project', projectId);
    }
  };

  return (
    <SocketContext.Provider value={{ socket, joinProject, leaveProject }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  return context;
};
