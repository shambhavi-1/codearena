import BossState from '../models/BossState';
import Team from '../models/Team';
import Player from '../models/Player';
import { socketService } from '../services/SocketService';

export class BossEngine {
  // Apply damage to boss
  async damageBoss(
    tournamentId: string,
    teamId: string,
    type: 'logic' | 'exec',
    amount: number
  ): Promise<any> {
    // 1. Atomic HP deduction
    const boss = await BossState.findOneAndUpdate(
      { tournamentId, isDead: false },
      { $inc: { hp: -amount } },
      { new: true }
    );

    if (!boss) return null;

    // Ensure HP doesn't stay negative in DB (though we use Math.max(0) for UI)
    if (boss.hp < 0) {
      await BossState.updateOne({ _id: boss._id }, { $set: { hp: 0 } });
      boss.hp = 0;
    }

    const hpPercent = (boss.hp / boss.maxHp) * 100;
    const prevRagePhase = boss.ragePhase;

    // 2. Handle Rage Phases
    let newRagePhase = boss.ragePhase;
    if      (hpPercent < 25 && boss.ragePhase < 3) newRagePhase = 3;
    else if (hpPercent < 50 && boss.ragePhase < 2) newRagePhase = 2;
    else if (hpPercent < 70 && boss.ragePhase < 1) newRagePhase = 1;

    if (newRagePhase !== prevRagePhase) {
      const updatedRage = await BossState.findOneAndUpdate(
        { _id: boss._id, ragePhase: { $lt: newRagePhase } },
        { 
          $set: { 
            ragePhase: newRagePhase,
            tokenDrainActive: newRagePhase === 3,
            tokenDrainUntil: newRagePhase === 3 ? new Date(Date.now() + 2 * 60 * 1000) : boss.tokenDrainUntil
          } 
        },
        { new: true }
      );

      if (updatedRage) {
        const teams = await Team.find({ tournamentId }).sort({ bossDamage: -1 });
        const targetTeamId = teams[0]?._id?.toString();
        const secondTeamId = teams[1]?._id?.toString();

        const rageMessages: Record<number, string> = {
          1: "The Titan is agitated! Its gaze focuses heavily on the lead team...",
          2: "Fury ignites! The Titan is preparing a dual-strike on the top contenders!",
          3: "MAXIMUM RAGE! The Titan unleashes chaos upon everyone. Your tokens are bleeding out!",
        };

        socketService.broadcastToTournament(tournamentId, 'boss:rage_phase', {
          phase: newRagePhase,
          targetTeamId,
          secondTargetTeamId: newRagePhase >= 2 ? secondTeamId : null,
          allPlayers: newRagePhase === 3,
          message: rageMessages[newRagePhase],
        });
      }
    }

    // 3. Atomic Killing Blow Claim
    if (boss.hp === 0 && !boss.isDead) {
      const killer = await BossState.findOneAndUpdate(
        { _id: boss._id, isDead: false },
        { 
          $set: { 
            isDead: true, 
            killedAt: new Date(), 
            killingTeamId: teamId 
          } 
        },
        { new: true }
      );

      if (killer) {
        await Team.findByIdAndUpdate(teamId, {
          $inc: { tokens: 100, score: 2000 },
        });

        socketService.broadcastToTournament(tournamentId, 'boss:killed', {
          killingTeamId: teamId,
          message: `✨ THE TITAN FALLS! The terminal breach is complete. Victory is yours!`,
        });
        
        await this.stopAttackLoop(tournamentId);
        await this.distributeLoot(tournamentId);
      }
    } else if (hpPercent < 15) {
      socketService.broadcastToTournament(tournamentId, 'boss:killing_blow_ready', {
        message: 'Monster health critical (< 15%) — Execute final blow!',
      });
    }

    socketService.broadcastToTournament(tournamentId, 'boss:hp_update', {
      hp: boss.hp,
      maxHp: boss.maxHp,
      ragePhase: boss.ragePhase,
      isDead: boss.isDead,
      percentage: Math.max(0, hpPercent)
    });

    // 4. Reward for damage
    const tokensReward = Math.floor(amount / 500);
    const teamUpdate: any = { $inc: { bossDamage: amount } };
    if (tokensReward > 0) {
      teamUpdate.$inc.tokens = tokensReward;
      teamUpdate.$inc.score = 100;
    }

    const updatedTeam = await Team.findByIdAndUpdate(teamId, teamUpdate, { new: true });
    if (updatedTeam && tokensReward > 0) {
      socketService.sendToTeam(teamId, 'team:update', updatedTeam);
    }

    return boss;
  }

  // ── Distribute boss loot proportionally (P1-5) ────────────────
  async distributeLoot(tournamentId: string): Promise<void> {
    const LOOT_TOKENS = 30;
    const teams = await Team.find({ tournamentId });
    const totalDamage = teams.reduce((sum, t) => sum + (t.bossDamage || 0), 0);
    if (totalDamage === 0) return;

    for (const team of teams) {
      const share = Math.floor(((team.bossDamage || 0) / totalDamage) * LOOT_TOKENS);
      if (share > 0) {
        await Team.findByIdAndUpdate(team._id, { $inc: { tokens: share } });
        socketService.sendToTeam(team._id.toString(), 'team:loot', {
          tokens: share,
          message: `Boss loot distributed: +${share} tokens (based on damage dealt)`,
        });
      }
    }
  }

  // ── Manual rage trigger (admin) ────────────────────────────────
  async triggerRagePhase(tournamentId: string, phase: 1 | 2 | 3): Promise<void> {
    await BossState.findOneAndUpdate({ tournamentId }, { ragePhase: phase });
    socketService.broadcastToTournament(tournamentId, 'boss:rage_phase', {
      phase,
      allPlayers: phase === 3,
      message: `Admin triggered Boss Rage Phase ${phase}!`,
    });
  }

  // ── Automated Boss Attacks (P1-10) ───────────────────────────
  private attackIntervals: Record<string, NodeJS.Timeout> = {};

  async startAttackLoop(tournamentId: string): Promise<void> {
    if (this.attackIntervals[tournamentId]) clearInterval(this.attackIntervals[tournamentId]);

    // Attack every 45 seconds to keep the pressure up, but logic handles HP thresholds
    this.attackIntervals[tournamentId] = setInterval(async () => {
      await this.performAutomatedAttack(tournamentId);
    }, 45 * 1000);
  }

  async stopAttackLoop(tournamentId: string): Promise<void> {
    if (this.attackIntervals[tournamentId]) {
      clearInterval(this.attackIntervals[tournamentId]);
      delete this.attackIntervals[tournamentId];
    }
  }

  async performAutomatedAttack(tournamentId: string): Promise<void> {
    const boss = await BossState.findOne({ tournamentId });
    if (!boss || boss.isDead) {
      this.stopAttackLoop(tournamentId);
      return;
    }

    const hpPercent = (boss.hp / boss.maxHp) * 100;
    console.log(`[BOSS_ATTACK] Current HP: ${boss.hp}/${boss.maxHp} (${hpPercent.toFixed(1)}%) - Target Threshold: 75%`);
    
    // NO ATTACK if HP > 75%
    if (hpPercent >= 75) return;

    const effects = ['logic_bomb', 'memory_wipe', 'execution_halt'];
    const randomEffect = effects[Math.floor(Math.random() * effects.length)];
    
    // Select targets based on PRD Phase Triggers
    let targetTeams: any[] = [];
    
    if (hpPercent < 25) {
      // Phase 3: ALL players
      targetTeams = await Team.find({ tournamentId });
    } else if (hpPercent < 50) {
      // Phase 2: Top 2 teams
      targetTeams = await Team.find({ tournamentId }).sort({ bossDamage: -1 }).limit(2);
    } else if (hpPercent < 75) {
      // Phase 1: Team with highest damage
      targetTeams = await Team.find({ tournamentId }).sort({ bossDamage: -1 }).limit(1);
    }

    // Duration: 1 minute (60s)
    const attackDuration = 60;

    for (const team of targetTeams) {
      const effectMessages: Record<string, string> = {
        'logic_bomb': "The Titan fractures your logic! Your keys are acting strange...",
        'memory_wipe': "A digital fog rolls in! Your memory of the terminal is fading...",
        'execution_halt': "The Titan's presence is crushing! Your system is slowing to a crawl..."
      };

      // 1. Send visual effect / debuff
      socketService.sendToTeam(team._id.toString(), 'attack:received', {
        type: randomEffect,
        duration: attackDuration,
        message: effectMessages[randomEffect] || "The Titan strikes your system!"
      });

      // 2. Drain Vitality (-10% Energy, -1 Heart) ONLY for system_meltdown
      if (randomEffect === 'system_meltdown') {
        const players = await Player.find({ teamId: team._id });
        for (const p of players) {
          p.energy = Math.max(0, (p.energy || 50) - 10);
          p.hearts = Math.max(0, (p.hearts || 10) - 1);
          await p.save();

          socketService.sendToPlayer(p._id.toString(), 'player:update', {
            energy: p.energy,
            hearts: p.hearts,
            message: `CRITICAL: System Meltdown is draining your vitality!`
          });
        }
      }

      socketService.sendToTeam(team._id.toString(), 'battle:feed', {
        time: new Date().toLocaleTimeString(),
        type: 'error',
        message: `The Titan unleashed ${randomEffect.replace('_', ' ')}! System integrity is failing.`
      });
    }
  }

  async triggerManualAttack(tournamentId: string, teamId: string, type: string) {
    const effectMessages: Record<string, string> = {
      'logic_bomb': "ADMIN OVERRIDE: The system is being manually compromised!",
      'memory_wipe': "ADMIN OVERRIDE: Neural fog is being manually deployed!",
      'execution_halt': "ADMIN OVERRIDE: Static burst manually initiated!"
    };

    const attackDuration = 60; // 1 minute

    // 1. Send visual effect / debuff
    socketService.sendToTeam(teamId, 'attack:received', {
      type: type,
      duration: attackDuration,
      message: effectMessages[type] || "An Admin has triggered a System Breach!"
    });

    // 2. Drain Vitality ONLY for system_meltdown
    if (type === 'system_meltdown') {
      const players = await Player.find({ teamId });
      for (const p of players) {
        p.energy = Math.max(0, (p.energy || 50) - 10);
        p.hearts = Math.max(0, (p.hearts || 10) - 1);
        await p.save();

        socketService.sendToPlayer(p._id.toString(), 'player:update', {
          energy: p.energy,
          hearts: p.hearts,
          message: `Admin Override: Vitality drained by System Meltdown!`
        });
      }
    }

    // Single battle feed message to avoid duplicates
    socketService.sendToTeam(teamId, 'battle:feed', {
      time: new Date().toLocaleTimeString(),
      type: 'error',
      message: `SYSTEM: Admin triggered ${type.replace('_', ' ').toUpperCase()} on your team!`
    });
  }
}

export const bossEngine = new BossEngine();
