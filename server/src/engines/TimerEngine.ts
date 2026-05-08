import { socketService } from '../services/SocketService';

interface TimerState {
  remaining: number;
  interval: NodeJS.Timeout | null;
  isPaused: boolean;
  onComplete?: () => void;
  onTick?: (remaining: number) => void; // P0-6: tick hook for finale trigger
}

class TimerEngine {
  private timers: Map<string, TimerState> = new Map();

  startTimer(
    tournamentId: string,
    durationSeconds: number,
    onComplete?: () => void,
    onTick?: (remaining: number) => void   // P0-5/P0-6: optional per-second callback
  ) {
    this.stopTimer(tournamentId);

    const state: TimerState = {
      remaining: durationSeconds,
      interval: null,
      isPaused: false,
      onComplete,
      onTick,
    };

    this.timers.set(tournamentId, state);
    console.log(`[TIMER_ENGINE] Started timer for tournament ${tournamentId}: ${durationSeconds}s`);
    this.runTimer(tournamentId);
  }

  private runTimer(tournamentId: string) {
    const state = this.timers.get(tournamentId);
    if (!state || state.isPaused) return;

    // Initial broadcast
    socketService.broadcastToTournament(tournamentId, 'timer:update', { remaining: state.remaining });

    state.interval = setInterval(() => {
      state.remaining--;

      if (state.remaining % 60 === 0 || state.remaining < 10) {
        console.log(`[TIMER_ENGINE] Tournament ${tournamentId} tick: ${state.remaining}s left`);
      }

      if (state.remaining <= 0) {
        this.stopTimer(tournamentId);
        socketService.broadcastToTournament(tournamentId, 'timer:update', { remaining: 0 });
        if (state.onComplete) state.onComplete();
        return;
      }

      socketService.broadcastToTournament(tournamentId, 'timer:update', { remaining: state.remaining });

      // Fire tick hook (used for finale mode trigger)
      if (state.onTick) state.onTick(state.remaining);
    }, 1000);
  }

  pauseTimer(tournamentId: string) {
    const state = this.timers.get(tournamentId);
    if (state && !state.isPaused) {
      if (state.interval) clearInterval(state.interval);
      state.isPaused = true;
      socketService.broadcastToTournament(tournamentId, 'timer:paused', { remaining: state.remaining });
    }
  }

  resumeTimer(tournamentId: string) {
    const state = this.timers.get(tournamentId);
    if (state && state.isPaused) {
      state.isPaused = false;
      this.runTimer(tournamentId);
      socketService.broadcastToTournament(tournamentId, 'timer:resumed', { remaining: state.remaining });
    }
  }

  stopTimer(tournamentId: string) {
    const state = this.timers.get(tournamentId);
    if (state) {
      if (state.interval) clearInterval(state.interval);
      this.timers.delete(tournamentId);
    }
  }

  getRemaining(tournamentId: string): number {
    return this.timers.get(tournamentId)?.remaining || 0;
  }
}

export const timerEngine = new TimerEngine();
