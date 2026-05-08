import { Server } from 'socket.io';

class SocketService {
  private io: Server | null = null;

  init(io: Server) {
    this.io = io;
  }

  // Broadcast to all clients in a specific room (usually tournamentId)
  broadcastToTournament(tournamentId: string, event: string, data: any) {
    if (!this.io) return;
    this.io.to(`tournament:${tournamentId}`).emit(event, data);
  }

  // Send to a specific team's room
  sendToTeam(teamId: string, event: string, data: any) {
    if (!this.io) return;
    this.io.to(`team:${String(teamId)}`).emit(event, data);
  }

  // Send to a specific player's room
  sendToPlayer(playerId: string, event: string, data: any) {
    if (!this.io) return;
    this.io.to(`player:${playerId}`).emit(event, data);
  }

  // Broadcast to all connected clients (spectators, etc.)
  broadcastGlobal(event: string, data: any) {
    if (!this.io) return;
    this.io.emit(event, data);
  }
}

export const socketService = new SocketService();
