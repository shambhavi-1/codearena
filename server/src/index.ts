import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import * as TournamentController from './controllers/TournamentController';
import * as AuthController from './controllers/AuthController';
import { socketService } from './services/SocketService';
import { gameEngine } from './engines/GameEngine';
import { authMiddleware } from './middleware/authMiddleware';

dotenv.config();

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

socketService.init(io);

app.use(cors());
app.use(express.json());

// Public Routes
app.post('/api/admin/login', AuthController.login);
app.post('/api/join', TournamentController.joinTournament);
app.get('/api/questions/next', TournamentController.getNextQuestion);
app.post('/api/attempts/submit', TournamentController.submitAnswer);
app.get('/api/tournaments', TournamentController.getTournaments);

// Admin Protected Routes
app.post('/api/tournaments', authMiddleware, TournamentController.createTournament);
app.get('/api/teams', authMiddleware, TournamentController.getTeams);
app.get('/api/players', authMiddleware, TournamentController.getPlayers);
app.get('/api/attempts', authMiddleware, TournamentController.getAttempts);
app.get('/api/teams/:teamId', TournamentController.getTeam);
app.get('/api/teams/:teamId/players', TournamentController.getTeamPlayers);
app.post('/api/teams', authMiddleware, TournamentController.createTeam);
app.post('/api/teams/:teamId/adjust', authMiddleware, TournamentController.adjustTeamData);
app.post('/api/boss/attack', authMiddleware, TournamentController.triggerBossAttack);
app.post('/api/tournaments/:id/start-r1a', authMiddleware, TournamentController.startR1A);
app.post('/api/tournaments/:id/end-r1a', authMiddleware, TournamentController.endR1A);
app.post('/api/tournaments/:id/start-r1b', authMiddleware, TournamentController.startR1B);
app.post('/api/tournaments/:id/end-r1b', authMiddleware, TournamentController.endR1B);
app.post('/api/tournaments/:id/reveal', authMiddleware, TournamentController.revealCharacters);
app.post('/api/tournaments/:id/start-r2', authMiddleware, TournamentController.startRound2);
app.post('/api/tournaments/:id/end-r2', authMiddleware, TournamentController.endRound2);
app.post('/api/tournaments/:id/start-r3', authMiddleware, TournamentController.startRound3);
app.post('/api/tournaments/:id/end', authMiddleware, TournamentController.endTournament);
app.post('/api/tournaments/:id/pause', authMiddleware, TournamentController.pauseTournament);
app.post('/api/tournaments/:id/resume', authMiddleware, TournamentController.resumeTournament);
app.post('/api/tournaments/:id/reset', authMiddleware, TournamentController.resetTournament);
app.post('/api/tournaments/:id/clear-storage', authMiddleware, TournamentController.clearStorage);
app.delete('/api/teams/:teamId', authMiddleware, TournamentController.deleteTeam);
app.get('/api/questions', authMiddleware, TournamentController.getQuestions);
app.put('/api/questions/:id', authMiddleware, TournamentController.updateQuestion);

// Admin Auth (Registration usually open or protected by initial secret)
app.post('/api/admin/register', AuthController.register);

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/codearena';
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    gameEngine.syncTimers();
  })
  .catch((err) => console.error('MongoDB connection error:', err));

// Basic Route
app.get('/', (req, res) => {
  res.send('Code Arena API is running');
});

import { setupSocketHandlers } from './services/SocketHandler';

// Socket.IO Logic
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  setupSocketHandlers(io, socket);
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('SERVER ERROR:', err);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
