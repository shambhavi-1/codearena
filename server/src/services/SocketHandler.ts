import { Socket, Server } from 'socket.io';
import { socketService } from './SocketService';
import { attackEngine } from '../engines/AttackEngine';
import { bossEngine } from '../engines/BossEngine';
import { questionEngine } from '../engines/QuestionEngine';
import Player from '../models/Player';
import Team from '../models/Team';
import Tournament from '../models/Tournament';
import BossState from '../models/BossState';
import { timerEngine } from '../engines/TimerEngine';

export const setupSocketHandlers = (io: Server, socket: Socket) => {
  // Join Room Handlers
  socket.on('join:tournament', async (tournamentId: string) => {
    socket.join(`tournament:${tournamentId}`);

    // Guard against placeholder / non-ObjectId values (e.g. "current" from spectators)
    if (!tournamentId || !/^[a-f\d]{24}$/i.test(tournamentId)) return;

    // Fetch and send current state
    const [tournament, teams, allPlayers, boss] = await Promise.all([
      Tournament.findById(tournamentId),
      Team.find({ tournamentId }),
      Player.find({ tournamentId }),
      BossState.findOne({ tournamentId })
    ]);

    if (tournament) {
      const teamsWithPlayers = teams.map(t => ({
        ...t.toObject(),
        players: allPlayers.filter(p => p.teamId.toString() === t._id.toString())
      }));

      socket.emit('game:state', {
        status: tournament.status,
        currentRound: tournament.currentRound,
        currentPhase: tournament.currentPhase,
        isPaused: tournament.isPaused,
        roundTimer: timerEngine.getRemaining(tournamentId),
        bossHp: boss ? {
          hp: boss.hp,
          maxHp: boss.maxHp,
          ragePhase: boss.ragePhase,
          isDead: boss.isDead
        } : null,
        teams: teamsWithPlayers
      });
    }
  });

  socket.on('join:team', async (teamId: string) => {
    socket.join(`team:${teamId}`);

    // Guard against placeholder / non-ObjectId values (e.g. "global" from spectators)
    if (!teamId || !/^[a-f\d]{24}$/i.test(teamId)) return;

    // ── P0-3: Send active effects on join ────────────────────────
    const effects = await attackEngine.getActiveEffects(teamId);
    socket.emit('active:effects', effects);
  });

  socket.on('join:player', (playerId: string) => {
    socket.join(`player:${playerId}`);
  });

  // Round 2 - Boss Attack Logic
  socket.on('boss:attack', async (data: {
    playerId: string,
    teamId: string,
    attackType: 'code_submission' | 'mcq_answer',
    answer?: string,
    questionId?: string,
    code?: string
  }) => {
    try {
      const player = await Player.findById(data.playerId).populate('tournamentId');
      if (!player) return;

      const tournamentId = (player.tournamentId as any)._id.toString();
      const isMage = player.characterClass === 'Mage';

      let damageAmount = 0;
      let isCorrect = false;

      if (data.attackType === 'mcq_answer' && data.questionId && data.answer) {
        // Support/Warrior MCQ Logic
        const result = await questionEngine.submitAnswer(data.playerId, data.questionId, data.answer);
        isCorrect = result.isCorrect;
        damageAmount = isCorrect ? 500 : 0; // Base damage for MCQ
      } else if (data.attackType === 'code_submission' && data.code) {
        // Mage Coding Logic (Mocking evaluation for now, in real case would use a sandbox)
        isCorrect = true; // Assume correct for now
        damageAmount = 1500; // Base damage for Code
      }

      if (isCorrect) {
        // Notify player of success
        socket.emit('player:update', {
          tokens: player.tokensEarned,
          message: `BOSS DAMAGED!`
        });
      } else if (!isMage && data.attackType === 'mcq_answer') {
        // Notify the Mage (teammate) that support failed
        socketService.sendToTeam(data.teamId, 'battle:feed', {
          time: new Date().toLocaleTimeString(),
          type: 'error',
          message: `CRITICAL: Support failed decryption! Mage must solve logic core without intel.`
        });

        // Also send a direct notification to the team to show a specific message
        socketService.sendToTeam(data.teamId, 'hint:received', {
          text: "WARRIOR FAILED TO ATTEMPT THE QUESTION. YOU ARE SOLELY RESPONSIBLE TO SOLVE THIS QUESTION. NO HINTS AVAILABLE.",
          category: "SYSTEM_FAILURE",
          isFalse: false
        });
      }
    } catch (err) {
      console.error('Boss attack error:', err);
    }
  });

  // Player vs Player Attacks
  socket.on('player:attack', async (data: {
    attackerId: string,
    teamId: string,
    targetTeamId?: string,
    attackType: string
  }) => {
    try {
      const attacker = await Player.findById(data.attackerId);
      const attackerTeam = await Team.findById(data.teamId);
      if (!attacker || !attackerTeam) return;

      // Define costs (from PRD)
      const costs: Record<string, number> = {
        // Dominant
        memory_wipe: 5,
        logical_fallacy: 4,
        execution_halt: 5,
        mirror_logic: 6,
        cursed_keymap: 4,
        // Support
        puzzle_lock: 2,
        hint_poison: 3,
        puzzle_swap: 2,
        cursed_keymap_lite: 3,
      };

      const cost = costs[data.attackType] || 0;
      if (attackerTeam.tokens < cost) {
        socket.emit('error', 'Insufficient tokens');
        return;
      }

      // If no target specified, pick a random rival team
      let targetId = data.targetTeamId;
      if (!targetId) {
        const teams = await Team.find({
          tournamentId: attacker.tournamentId,
          _id: { $ne: data.teamId }
        });
        if (teams.length > 0) {
          targetId = teams[Math.floor(Math.random() * teams.length)]._id.toString();
        }
      }

      if (targetId) {
        await attackEngine.initiateAttack(
          data.teamId,
          targetId,
          data.attackType as any,
          cost
        );
      }
    } catch (err) {
      console.error('Player attack error:', err);
    }
  });
};
