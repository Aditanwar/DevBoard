const express = require('express');
const http = require('http');
const socketio = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./src/config/db');
const { notFound, errorHandler } = require('./src/middleware/errorMiddleware');

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();
const server = http.createServer(app);

// Configure Socket.io with CORS
const io = socketio(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// Attach Socket.io to request so controllers can use it
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Basic route to check API health
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the DevBoard API' });
});

// Mount Routes
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/projects', require('./src/routes/projectRoutes'));
app.use('/api/tasks', require('./src/routes/taskRoutes'));

// Error Middleware
app.use(notFound);
app.use(errorHandler);

// Socket.io Real-Time Synchronization
io.on('connection', (socket) => {
  console.log(`New Socket Client Connected: ${socket.id}`);

  // Join a project room to isolate live updates
  socket.on('join_project', (projectId) => {
    if (projectId) {
      socket.join(projectId);
      console.log(`Socket ${socket.id} joined project room: ${projectId}`);
    }
  });

  // Leave a project room
  socket.on('leave_project', (projectId) => {
    if (projectId) {
      socket.leave(projectId);
      console.log(`Socket ${socket.id} left project room: ${projectId}`);
    }
  });

  socket.on('disconnect', () => {
    console.log(`Socket Client Disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
