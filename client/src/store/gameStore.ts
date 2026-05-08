import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';

interface GameState {
  socket: Socket | null;
  connected: boolean;
  playerId: string | null;
  teamId: string | null;
  tournamentId: string | null;
  playerName: string | null;
  teamName: string | null;
  characterClass: 'Mage' | 'Warrior' | null;
  isDominant: boolean;
  status: 'setup' | 'r1a_active' | 'r1a_ended' | 'r1b_active' | 'r1b_ended' | 'reveal' | 'r2_active' | 'r2_ended' | 'r3_active' | 'r3_ended' | 'finished';
  currentRound: number;
  currentPhase: 'A' | 'B' | null;
  roundTimer: number;
  myScore: number;
  r1aScore: number;
  r1bScore: number;
  r2Score: number;
  r3Score: number;
  myTokens: number;
  energy: number;
  hearts: number;
  teamScore: number;
  bossHp: { hp: number; maxHp: number; ragePhase: number; isDead: boolean; percentage?: number } | null;
  battleFeed: any[];
  activeEffects: any[];
  logicBroadcast: { sender: string; output: string; isCorrect: boolean } | null;
  teams: any[];
  hints: any[];
  currentQuestion: any | null;

  // Actions
  connect: (userId: string, teamId: string, tournamentId: string) => void;
  setPlayer: (player: any) => void;
  updateTimer: (time: number) => void;
  setRound: (round: number, phase: 'A' | 'B' | null, status: any) => void;
  setTeams: (teams: any[]) => void;
  fetchNextQuestion: (playerId: string) => Promise<void>;
  submitAnswer: (playerId: string, questionId: string, answer: string) => Promise<any>;
  performAttack: (attackType: string, cost: number, targetTeamId?: string) => boolean;
}

export const useGameStore = create<GameState>((set, get) => ({
  socket: null,
  connected: false,
  playerId: localStorage.getItem('playerId'),
  teamId: localStorage.getItem('teamId'),
  teamName: localStorage.getItem('teamName'),
  tournamentId: localStorage.getItem('tournamentId'),
  playerName: localStorage.getItem('playerName'),
  characterClass: localStorage.getItem('characterClass') as 'Mage' | 'Warrior' | null,
  isDominant: localStorage.getItem('isDominant') === 'true',
  status: 'setup',
  currentRound: 0,
  currentPhase: null,
  roundTimer: 0,
  myScore: 0,
  r1aScore: 0,
  r1bScore: 0,
  r2Score: 0,
  r3Score: 0,
  myTokens: 0,
  energy: 50,
  hearts: 5,
  teamScore: 0,
  bossHp: null,
  battleFeed: [],
  activeEffects: [],
  logicBroadcast: null,
  teams: [],
  hints: [],
  currentQuestion: null,

  connect: (userId, teamId, tournamentId) => {
    const { socket: existingSocket } = get();

    if (existingSocket?.connected) {
      // If already connected, update IDs and re-emit join events
      set({ playerId: userId, teamId, tournamentId });
      localStorage.setItem('teamId', teamId || '');
      localStorage.setItem('tournamentId', tournamentId || '');

      existingSocket.emit('join:player', userId);
      existingSocket.emit('join:team', teamId);
      if (tournamentId) existingSocket.emit('join:tournament', tournamentId);
      return;
    }

    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000');

    socket.on('connect', () => {
      set({ connected: true, playerId: userId, teamId, tournamentId });
      localStorage.setItem('playerId', userId);
      localStorage.setItem('teamId', teamId);
      localStorage.setItem('tournamentId', tournamentId);

      socket.emit('join:player', userId);
      socket.emit('join:team', teamId);
      if (tournamentId) socket.emit('join:tournament', tournamentId);

      // Initial sync of tournament status
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      fetch(`${apiUrl}/api/tournaments`)
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (data?.success && data.data?.length > 0) {
            const current = data.data[0];
            set({ status: current.status, currentRound: current.currentRound || 0, currentPhase: current.currentPhase || null });
          }
        })
        .catch(() => {/* handle gracefully */ });
    });

    socket.on('logic:broadcast', (data) => {
      set({ logicBroadcast: data });
    });

    socket.on('trial:passed', () => {
      set({ logicBroadcast: null, currentQuestion: null }); // Reset and clear current question to trigger refetch
    });

    socket.on('disconnect', () => {
      set({ connected: false });
    });

    socket.on('timer:update', ({ remaining }) => {
      set({ roundTimer: remaining });
    });

    socket.on('game:status', ({ round, phase, status }) => {
      set({ currentRound: round, currentPhase: phase, status });
    });

    socket.on('player:update', (data: any) => {
      set({
        myScore: data.score ?? get().myScore,
        myTokens: data.tokens ?? get().myTokens,
        energy: data.energy ?? get().energy,
        hearts: data.hearts ?? get().hearts
      });
    });

    socket.on('team:update', (updatedTeam) => {
      set((state) => {
        const isMyTeam = updatedTeam._id === state.teamId;
        return {
          teams: state.teams.map((t) => t._id === updatedTeam._id ? updatedTeam : t),
          ...(isMyTeam && { teamScore: updatedTeam.score, myTokens: updatedTeam.tokens })
        };
      });
    });

    socket.on('boss:hp_update', (hpState) => {
      set({ bossHp: hpState });
    });

    socket.on('attack:received', (data) => {
      const effectId = data.id || Math.random().toString(36).substr(2, 9);
      const newEffect = { ...data, effectId };

      set(state => ({
        activeEffects: [...state.activeEffects, newEffect],
        battleFeed: [{ time: new Date().toLocaleTimeString(), message: data.message }, ...state.battleFeed].slice(0, 50)
      }));

      // Auto-remove effect after duration
      if (data.duration) {
        setTimeout(() => {
          set(state => ({
            activeEffects: state.activeEffects.filter(e => e.effectId !== effectId)
          }));
        }, data.duration * 1000);
      }
    });

    socket.on('active:effects', (effects: any[]) => {
      const formattedEffects = effects.map(e => {
        const remaining = Math.max(0, (new Date(e.expiresAt).getTime() - new Date().getTime()) / 1000);
        const effectId = e._id || Math.random().toString(36).substr(2, 9);

        // Schedule removal
        if (remaining > 0) {
          setTimeout(() => {
            set(state => ({
              activeEffects: state.activeEffects.filter(eff => eff.effectId !== effectId)
            }));
          }, remaining * 1000);
        }

        const effectNames: Record<string, string> = {
          'memory_wipe': 'NEURAL FOG',
          'logic_bomb': 'TOTAL BLACKOUT',
          'execution_halt': 'STATIC BURST',
          'freeze': 'RESOURCE SIPHON',
          'shield': 'SHIELD'
        };

        return {
          type: e.effectType,
          duration: remaining,
          effectId,
          effect: e.effectType,
          message: `${effectNames[e.effectType] || e.effectType} is still active!`
        };
      }).filter(e => e.duration > 0);

      set({ activeEffects: formattedEffects });
    });

    socket.on('hint:received', (hint) => {
      set(state => {
        // Prevent duplicate hints by checking the unique ID
        const exists = state.hints.some(h => h.id === hint.id);
        if (exists) return state;

        return {
          hints: [...state.hints, hint],
          battleFeed: [{ time: new Date().toLocaleTimeString(), message: `INTEL UNLOCKED: ${hint.category.toUpperCase()} data received!` }, ...state.battleFeed].slice(0, 50)
        };
      });
    });

    socket.on('battle:feed', (item) => {
      set(state => ({ battleFeed: [item, ...state.battleFeed].slice(0, 50) }));
    });

    socket.on('game:state', (state: any) => {
      const { playerId, teamId } = get();

      // Find current player in the teams/players data to restore score/tokens
      let myData = { score: 0, tokens: 0, r1aScore: 0, r1bScore: 0, r2Score: 0, r3Score: 0, characterClass: null as any, isDominant: false };
      let currentTeamScore = 0;

      if (state.teams) {
        state.teams.forEach((t: any) => {
          if (String(t._id) === String(teamId)) {
            currentTeamScore = t.score;
            const p = t.players?.find((p: any) => String(p._id) === String(playerId));
            if (p) {
              myData = {
                score: p.totalScore || 0,
                r1aScore: p.r1aScore || 0,
                r1bScore: p.r1bScore || 0,
                r2Score: p.r2Score || 0,
                r3Score: p.r3Score || 0,
                tokens: p.tokensEarned || 0,
                characterClass: p.characterClass,
                isDominant: p.isDominant
              };
            }
          }
        });
      }

      set({
        ...state,
        myScore: myData.score,
        r1aScore: myData.r1aScore || 0,
        r1bScore: myData.r1bScore || 0,
        r2Score: myData.r2Score || 0,
        r3Score: myData.r3Score || 0,
        myTokens: myData.tokens,
        teamScore: currentTeamScore,
        ...(myData.characterClass && { characterClass: myData.characterClass, isDominant: myData.isDominant })
      });
    });

    socket.on('character:assigned', (data) => {
      set({ characterClass: data.characterClass, isDominant: data.isDominant });
      localStorage.setItem('characterClass', data.characterClass);
      localStorage.setItem('isDominant', data.isDominant.toString());
    });

    socket.on('system:clear_storage', () => {
      console.log('ADMIN COMMAND: Clearing LocalStorage and Reloading...');
      localStorage.clear();
      window.location.href = '/';
    });

    set({ socket });
  },

  setPlayer: (player) => {
    set({
      playerId: player.id,
      playerName: player.name,
      teamId: player.teamId,
      teamName: player.teamName,
      characterClass: player.characterClass,
      isDominant: player.isDominant,
    });
    localStorage.setItem('playerId', player.id);
    localStorage.setItem('teamId', player.teamId);
    localStorage.setItem('teamName', player.teamName || '');
    localStorage.setItem('playerName', player.name || '');
    if (player.characterClass) localStorage.setItem('characterClass', player.characterClass);
    localStorage.setItem('isDominant', player.isDominant?.toString() || 'false');
  },

  updateTimer: (time) => set({ roundTimer: time }),

  setRound: (round, phase) => set({ currentRound: round, currentPhase: phase }),

  setTeams: (teams) => set({ teams }),

  fetchNextQuestion: async (playerId) => {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    try {
      const response = await fetch(`${apiUrl}/api/questions/next?playerId=${playerId}`);
      const data = await response.json();
      if (data.success) {
        const isMage = get().characterClass === 'Mage';
        set({
          currentQuestion: data.data,
          ...(isMage && { hints: [] }) // Clear hints when Mage gets a new question
        });
      }
    } catch (error) {
      console.error('Error fetching next question:', error);
    }
  },

  submitAnswer: async (playerId, questionId, answer) => {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    try {
      const response = await fetch(`${apiUrl}/api/attempts/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId, questionId, answer }),
      });
      const data = await response.json();
      if (data.success) {
        return {
          ...data.data,
          message: data.data.feedback || 'System Response Received'
        };
      }
      return { isCorrect: false, message: data.message || 'System Error' };
    } catch (error) {
      console.error('Error submitting answer:', error);
      return { isCorrect: false, feedback: 'Network Error' };
    }
  },

  performAttack: (attackType: string, cost: number, targetTeamId?: string) => {
    const { socket, teamId, playerId, myTokens } = get();
    if (myTokens < cost) return false;

    if (socket) {
      socket.emit('player:attack', {
        attackerId: playerId,
        teamId,
        targetTeamId,
        attackType
      });
      return true;
    }
    return false;
  }
}));
