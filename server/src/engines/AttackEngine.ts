import Attack from '../models/Attack';
import Player from '../models/Player';
import Team from '../models/Team';
import ActiveEffect from '../models/ActiveEffect';
import { socketService } from '../services/SocketService';

// Human-readable attack descriptions that explain the MECHANIC, not just the name
const ATTACK_INFO: Record<string, { victim: string; feed: string }> = {
  // Dominant
  memory_wipe: { victim: "MEMORY WIPE — Code editor cleared!", feed: "launched MEMORY WIPE!" },
  logical_fallacy: { victim: "LOGICAL FALLACY — Beware of false hints!", feed: "launched LOGICAL FALLACY!" },
  execution_halt: { victim: "EXECUTION HALT — Glitch storm incoming! System integrity failing!", feed: "launched EXECUTION HALT!" },
  mirror_logic: { victim: "MIRROR LOGIC — Everything is backwards!", feed: "launched MIRROR LOGIC!" },
  cursed_keymap: { victim: "CURSED KEYMAP — Keyboard input scrambled!", feed: "launched CURSED KEYMAP!" },
  // Support
  puzzle_lock: { victim: "PUZZLE LOCK — Your current puzzle is locked!", feed: "launched PUZZLE LOCK!" },
  hint_poison: { victim: "HINT POISON — Next hint is corrupted!", feed: "launched HINT POISON!" },
  puzzle_swap: { victim: "PUZZLE SWAP — Puzzle replaced with harder difficulty!", feed: "launched PUZZLE SWAP!" },
  cursed_keymap_lite: { victim: "CURSED KEYMAP (LITE) — Keyboard input scrambled!", feed: "launched CURSED KEYMAP (LITE)!" }
};

export class AttackEngine {
  async initiateAttack(
    fromTeamId: string,
    toTeamId: string,
    type: string,
    cost: number,
    round?: number
  ): Promise<any> {
    const fromTeam = await Team.findById(fromTeamId);
    if (!fromTeam || fromTeam.tokens < cost) {
      throw new Error('Insufficient tokens');
    }

    // Deduct tokens from attacker
    const updatedAttackerCost = await Team.findByIdAndUpdate(fromTeamId, { $inc: { tokens: -cost } }, { new: true });
    if (updatedAttackerCost) {
      await Player.updateMany({ teamId: fromTeamId }, { $set: { tokensEarned: updatedAttackerCost.tokens } });
    }

    const durationSeconds = this.getAttackDuration(type);
    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + durationSeconds);

    // Save to Attack History
    const attack = new Attack({
      tournamentId: fromTeam.tournamentId,
      round: round || 0,
      attackerTeamId: fromTeamId,
      targetTeamId: toTeamId,
      attackType: type,
      tokensSpent: cost,
      effectDurationMs: durationSeconds * 1000,
      effectStart: new Date(),
      effectEnd: expiresAt,
      firedAt: new Date(),
      isBossAttack: false,
      isCombo: false,
      wasBlocked: false,
      wasDodged: false,
      reflected: false,
    });
    await attack.save();

    // ── Persist Active Effect ─────────
    const activeEffect = new ActiveEffect({
      tournamentId: fromTeam.tournamentId,
      targetTeamId: toTeamId,
      effectType: type,
      startsAt: new Date(),
      expiresAt: expiresAt,
      cleared: false
    });
    await activeEffect.save();

    const info = ATTACK_INFO[type];
    socketService.sendToTeam(toTeamId, 'attack:received', {
      id: activeEffect._id,
      type: type,
      message: info?.victim || `You are under attack!`,
      duration: durationSeconds
    });

    // Global battle feed
    const feedInfo = ATTACK_INFO[type];
    socketService.broadcastToTournament(fromTeam.tournamentId.toString(), 'battle:feed', {
      type: 'attack',
      fromTeamId,
      toTeamId,
      attackType: type,
      message: `Team ${fromTeam.name} ${feedInfo?.feed || 'launched an attack!'}`
    });

    return attack;
  }

  getAttackDuration(type: string): number {
    switch (type) {
      case 'memory_wipe': return 10;
      case 'logical_fallacy': return 30;
      case 'execution_halt': return 45;
      case 'mirror_logic': return 60;
      case 'cursed_keymap': return 30;
      case 'puzzle_lock': return 20;
      case 'hint_poison': return 40;
      case 'puzzle_swap': return 10;
      case 'cursed_keymap_lite': return 15;
      default: return 20;
    }
  }

  async getActiveEffects(teamId: string): Promise<any[]> {
    if (!teamId || !/^[a-f\d]{24}$/i.test(teamId)) return [];
    return await ActiveEffect.find({
      targetTeamId: teamId,
      expiresAt: { $gt: new Date() },
      cleared: false
    });
  }
}

export const attackEngine = new AttackEngine();
