import Player from '../models/Player';
import Team from '../models/Team';
import Tournament from '../models/Tournament';
import BossState from '../models/BossState';
import ActiveEffect from '../models/ActiveEffect';
import { socketService } from '../services/SocketService';
import { timerEngine } from './TimerEngine';
import { bossEngine } from './BossEngine';

export class GameEngine {
  // Start Round 1 Phase A
  async startR1A(tournamentId: string): Promise<void> {
    await Tournament.findByIdAndUpdate(tournamentId, {
      status: 'r1a_active',
      currentRound: 1,
      currentPhase: 'A',
      r1aStart: new Date(),
    });

    socketService.broadcastToTournament(tournamentId, 'game:status', { 
      status: 'r1a_active',
      round: 1,
      phase: 'A' 
    });

    // 30 minute timer for R1A
    timerEngine.startTimer(tournamentId, 30 * 60, () => {
      this.endR1A(tournamentId);
    });
  }

  // End Round 1 Phase A and assign characters
  async endR1A(tournamentId: string): Promise<void> {
    const teams = await Team.find({ tournamentId });
    for (const team of teams) {
      const players = await Player.find({ teamId: team._id });
      if (players.length < 2) continue;

      const [p1, p2] = players;
      
      // Dominant = higher score in R1A
      const dominant = p1.r1aScore >= p2.r1aScore ? p1 : p2;
      const support = dominant._id.toString() === p1._id.toString() ? p2 : p1;

      // Mage = higher logic score
      const p1Logic = p1.r1aPythonScore + p1.r1aCScore + p1.r1aIqScore;
      const p2Logic = p2.r1aPythonScore + p2.r1aCScore + p2.r1aIqScore;

      const mage = p1Logic >= p2Logic ? p1 : p2;
      const warrior = mage._id.toString() === p1._id.toString() ? p2 : p1;

      await Player.findByIdAndUpdate(mage._id, {
        characterClass: 'Mage',
        isDominant: mage._id.toString() === dominant._id.toString()
      });
      socketService.sendToPlayer(mage._id.toString(), 'character:assigned', {
        characterClass: 'Mage',
        isDominant: mage._id.toString() === dominant._id.toString()
      });

      await Player.findByIdAndUpdate(warrior._id, {
        characterClass: 'Warrior',
        isDominant: warrior._id.toString() === dominant._id.toString()
      });
      socketService.sendToPlayer(warrior._id.toString(), 'character:assigned', {
        characterClass: 'Warrior',
        isDominant: warrior._id.toString() === dominant._id.toString()
      });
    }

    await Tournament.findByIdAndUpdate(tournamentId, {
      status: 'r1a_ended',
      r1aEnd: new Date(),
    });

    socketService.broadcastToTournament(tournamentId, 'game:status', { 
      status: 'r1a_ended',
    });
  }

  // Start Round 1 Phase B
  async startR1B(tournamentId: string): Promise<void> {
    await Tournament.findByIdAndUpdate(tournamentId, {
      status: 'r1b_active',
      currentRound: 1,
      currentPhase: 'B',
      r1bStart: new Date(),
    });

    socketService.broadcastToTournament(tournamentId, 'game:status', { 
      status: 'r1b_active',
      round: 1,
      phase: 'B' 
    });

    // 30 minute timer for R1B
    timerEngine.startTimer(tournamentId, 30 * 60, () => {
      this.endR1B(tournamentId);
    });
  }

  // End Round 1 Phase B
  async endR1B(tournamentId: string): Promise<void> {
    await Tournament.findByIdAndUpdate(tournamentId, {
      status: 'r1b_ended',
      r1bEnd: new Date(),
    });

    socketService.broadcastToTournament(tournamentId, 'game:status', { 
      status: 'r1b_ended',
    });
  }

  // Reveal characters phase
  async revealCharacters(tournamentId: string): Promise<void> {
    await Tournament.findByIdAndUpdate(tournamentId, {
      status: 'reveal',
    });

    socketService.broadcastToTournament(tournamentId, 'game:status', { 
      status: 'reveal',
      round: 1,
      phase: null 
    });

    socketService.broadcastToTournament(tournamentId, 'battle:feed', {
      time: new Date().toLocaleTimeString(),
      message: "SYSTEM: All character classes have been revealed. Synchronize with your partner!"
    });
  }

  // Start Round 2 (Boss Raid)
  async startRound2(tournamentId: string): Promise<void> {
    // ── P0-1: Token carry-forward R1→R2 = 100% (tokens already in DB, no change needed) ──
    // Tokens persist as-is from Round 1 into Round 2

    await Tournament.findByIdAndUpdate(tournamentId, {
      status: 'r2_active',
      currentRound: 2,
      currentPhase: null,
      r2Start: new Date(),
    });

    // ── CLEAR STALE EFFECTS ──
    await ActiveEffect.deleteMany({ tournamentId });

    // Initialize Boss State
    await BossState.findOneAndUpdate(
      { tournamentId },
      {
        hp: 50000,
        maxHp: 50000,
        ragePhase: 0,
        isDead: false,
      },
      { upsert: true, new: true }
    );

    // Start automated boss attacks
    await bossEngine.startAttackLoop(tournamentId);

    socketService.broadcastToTournament(tournamentId, 'game:status', { 
      status: 'r2_active',
      round: 2,
      phase: null 
    });

    // 60 minute timer for R2
    timerEngine.startTimer(tournamentId, 60 * 60, async () => {
      await this.endRound2(tournamentId);
    });
  }

  async endRound2(tournamentId: string): Promise<void> {
    await bossEngine.stopAttackLoop(tournamentId);
    await bossEngine.distributeLoot(tournamentId); // Distribute rewards based on damage
    await Tournament.findByIdAndUpdate(tournamentId, { status: 'r2_ended' });
    socketService.broadcastToTournament(tournamentId, 'game:status', { 
      status: 'r2_ended',
      round: 2
    });
  }

  // Start Round 3 (The Colosseum)
  async startRound3(tournamentId: string): Promise<void> {
    // ── P0-1: Token carry-forward R2→R3 = 50% ──────────────────
    const teams = await Team.find({ tournamentId });
    const teamsSortedByDamage = [...teams].sort((a, b) => (b.bossDamage || 0) - (a.bossDamage || 0));

    for (let i = 0; i < teams.length; i++) {
      const team = teams[i];
      const halfTokens = Math.floor((team.tokens || 0) / 2);
      const updates: any = { tokens: halfTokens };

      // ── P1-6: R3 starting buffs ──────────────────────────────
      const damageRank = teamsSortedByDamage.findIndex(t => t._id.toString() === team._id.toString());
      if (damageRank === 0) {
        updates.shieldActive = true; // Highest damage → pre-activated shield
        socketService.sendToTeam(team._id.toString(), 'r3:starting_buff', {
          buff: 'shield', message: 'SHIELD pre-activated for highest boss damage!' });
      } else if (damageRank === 1) {
        updates.tokens = halfTokens + 5; // 2nd highest → +5 bonus tokens
        socketService.sendToTeam(team._id.toString(), 'r3:starting_buff', {
          buff: 'bonus_tokens', message: '+5 bonus tokens for 2nd highest boss damage!' });
      }

      await Team.findByIdAndUpdate(team._id, updates);
    }

    await Tournament.findByIdAndUpdate(tournamentId, {
      status: 'r3_active',
      currentRound: 3,
      currentPhase: null,
      r3Start: new Date(),
      finaleMode: false,
    });

    socketService.broadcastToTournament(tournamentId, 'game:status', { 
      status: 'r3_active',
      round: 3,
      phase: null 
    });

    // 60 minute timer for R3 — trigger finale at 50 min mark
    timerEngine.startTimer(tournamentId, 60 * 60, async () => {
      await this.endRound3(tournamentId);
    }, async (remaining: number) => {
      if (remaining === 10 * 60) { // 10 minutes left
        await this.triggerFinaleMode(tournamentId);
      }
    });
  }

  async endRound3(tournamentId: string): Promise<void> {
    await Tournament.findByIdAndUpdate(tournamentId, {
      status: 'r3_ended',
    });

    socketService.broadcastToTournament(tournamentId, 'game:status', { 
      status: 'r3_ended',
      round: 3,
      phase: null 
    });

    socketService.broadcastToTournament(tournamentId, 'battle:feed', {
      time: new Date().toLocaleTimeString(),
      message: "SYSTEM: The Colosseum is sealed! Calculating final combat data..."
    });
  }

  // ── P0-5: Finale Mode ──────────────────────────────────────────
  async triggerFinaleMode(tournamentId: string): Promise<void> {
    await Tournament.findByIdAndUpdate(tournamentId, { finaleMode: true });
    socketService.broadcastToTournament(tournamentId, 'game:finale_mode', {
      message: '🔥 FINALE MODE — All attacks now cost 1 token! Relics auto-activating!',
    });
  }
  async pauseRound(tournamentId: string) {
    await Tournament.findByIdAndUpdate(tournamentId, { isPaused: true });
    timerEngine.pauseTimer(tournamentId);
    socketService.broadcastToTournament(tournamentId, 'timer:pause', { message: 'Tournament Paused' });
    socketService.broadcastToTournament(tournamentId, 'game:status_update', { isPaused: true });
  }

  async resumeRound(tournamentId: string) {
    await Tournament.findByIdAndUpdate(tournamentId, { isPaused: false });
    timerEngine.resumeTimer(tournamentId);
    socketService.broadcastToTournament(tournamentId, 'timer:resume', { message: 'Tournament Resumed' });
    socketService.broadcastToTournament(tournamentId, 'game:status_update', { isPaused: false });
  }

  async resetTournament(tournamentId: string) {
    await Tournament.findByIdAndUpdate(tournamentId, {
      status: 'setup',
      currentRound: 1,
      currentPhase: 'A',
      roundTimer: 0,
      startTime: null,
      endTime: null
    });
    // Reset all teams in this tournament
    await Team.updateMany({ tournamentId }, { score: 0, tokens: 0, status: 'LOBBY' });
    socketService.broadcastToTournament(tournamentId, 'game:status', { status: 'setup', round: 1, phase: 'A' });
  }

  async syncTimers() {
    const tournaments = await Tournament.find({ 
      status: { $in: ['r1a_active', 'r1b_active', 'r2_active', 'r3_active'] } 
    });

    for (const t of tournaments) {
      const now = new Date().getTime();
      let duration = 0;
      let start: Date | undefined;

      if (t.status === 'r1a_active') { duration = 30 * 60; start = t.r1aStart; }
      else if (t.status === 'r1b_active') { duration = 30 * 60; start = t.r1bStart; }
      else if (t.status === 'r2_active') { duration = 60 * 60; start = t.r2Start; }
      else if (t.status === 'r3_active') { duration = 60 * 60; start = t.r3Start; }

      if (start) {
        const elapsed = Math.floor((now - start.getTime()) / 1000);
        const remaining = Math.max(0, duration - elapsed);
        if (remaining > 0) {
          timerEngine.startTimer(t._id.toString(), remaining, () => {
            if (t.status === 'r1a_active') this.endR1A(t._id.toString());
            else if (t.status === 'r1b_active') this.endR1B(t._id.toString());
          });
        }
      }
        if (t.status === 'r2_active') {
          const { bossEngine } = await import('./BossEngine');
          bossEngine.startAttackLoop(t._id.toString());
        }
      }
    }
}

export const gameEngine = new GameEngine();
