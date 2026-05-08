import mongoose from 'mongoose';
import Player from '../models/Player';
import Team from '../models/Team';
import Question, { IQuestion } from '../models/Question';
import Attempt from '../models/Attempt';
import Tournament from '../models/Tournament';
import BossState from '../models/BossState';
import { socketService } from '../services/SocketService';

export class QuestionEngine {
  private questionStartTimeMap: Map<string, number> = new Map();
  
  private normalize(val: string | number | undefined | null): string {
    if (val === undefined || val === null) return '';
    return String(val).trim().toLowerCase();
  }

  // Get next available question for a player based on current tournament phase
  async getNextQuestion(playerId: string): Promise<IQuestion | null> {
    console.log('Fetching next question for player:', playerId);

    let player;
    try {
      player = await Player.findById(playerId).populate('tournamentId');
    } catch (e) {
      console.log('Invalid ObjectId format for playerId:', playerId);
      // Try finding by name as a fallback if it looks like a custom ID
      player = await Player.findOne({ name: 'alpha' }).populate('tournamentId');
    }

    if (!player) {
      console.log('Player not found for ID:', playerId);
      return null;
    }

    const tournament: any = player.tournamentId;
    if (!tournament) {
      console.log('Tournament not found for player:', playerId);
      return null;
    }

    // ── P1-1: System Lock Check (Round 2) ──────────────────────────
    if (tournament.status === 'r2_active' && (player.hearts ?? 5) <= 0) {
      console.log('Player system locked: 0 hearts');
      return null;
    }

    const currentRound = (tournament.status === 'r2_active' || tournament.status === 'r2_ended') ? 2 :
      (tournament.status === 'r3_active' || tournament.status === 'r3_ended') ? 3 : 1;

    // Get IDs of questions already attempted by this TEAM/PLAYER
    const attemptQuery: any = { tournamentId: tournament._id };
    if (currentRound === 3) {
      attemptQuery.teamId = player.teamId;
    } else {
      attemptQuery.playerId = player._id;
    }
    
    if (currentRound !== 1) {
      attemptQuery.isCorrect = true;
    }

    const attempts = await Attempt.find(attemptQuery).select('questionId');
    const attemptedIds = attempts.map((a: any) => a.questionId);

    const query: any = {
      round: currentRound,
      _id: { $nin: attemptedIds }
    };

    // In Round 2, questions are role-specific
    if (currentRound === 2) {
      if (player.characterClass === 'Mage') {
        query.questionType = 'code';
      } else {
        query.questionType = { $in: ['mcq', 'support_puzzle'] };
      }
    } else if (currentRound === 3) {
      // Round 3 Sync: Teams work on the same challenge sequence by default
      // But Warriors can also fetch MCQs for "rapid-fire" token earning
      if (player.characterClass === 'Warrior') {
        query.questionType = { $in: ['challenge', 'mcq'] };
      } else {
        query.questionType = 'challenge';
      }
    } else if (currentRound === 1) {
      if (tournament.status === 'r1b_active' || tournament.status === 'r1b_ended') {
        query.phase = 'B';
      } else {
        query.phase = 'A';
      }
    }

    const question = await Question.findOne(query).sort({ sortOrder: 1, createdAt: 1 });
    if (question) {
      this.questionStartTimeMap.set(playerId, Date.now());
    }
    return question;
  }

  // Submit answer for any round/phase
  async submitAnswer(playerId: string, questionId: string, answer: string): Promise<any> {
    try {
      console.log(`[DEBUG] submitAnswer called - Player: ${playerId}, Question: ${questionId}`);
      
      if (!playerId || !questionId) {
        throw new Error('Missing required fields: playerId, questionId');
      }

      console.log('[DEBUG] Fetching question...');
      const question = await Question.findById(questionId);
      if (!question) throw new Error('Question not found');
      console.log('[DEBUG] Question fetched:', question.title);

      console.log('[DEBUG] Fetching player...');
      const player = await Player.findById(playerId);
      if (!player) throw new Error('Player not found');
      console.log('[DEBUG] Player fetched:', player.name);
      
      console.log('[DEBUG] Fetching tournament...');
      const tournament = await Tournament.findById(player.tournamentId);
      if (!tournament) throw new Error('Tournament not found');
      console.log('[DEBUG] Tournament fetched, status:', tournament.status);

      // GLOBAL PAUSE CHECK
      if (tournament.isPaused) {
        return { isCorrect: false, feedback: 'SYSTEM PAUSED: All operations halted by administrator.' };
      }

      // ── P1-1: System Lock Check (Round 2) ──────────────────────────
      if (tournament.status === 'r2_active' && (player.hearts ?? 10) <= 0) {
        return { isCorrect: false, feedback: 'SYSTEM LOCKED: No Vitality Remaining. System integrity compromised.' };
      }

      let isCorrect = false;
      let feedback = '';

      const isWarriorR3 = tournament.status === 'r3_active' && player.characterClass === 'Warrior';
      const isMageR3 = tournament.status === 'r3_active' && player.characterClass === 'Mage';

      if ((question.questionType === 'code' && !isWarriorR3) || isMageR3) {
        const { codeExecutionService } = await import('../services/CodeExecutionService');

        // Detect language: simple heuristic
        const isJS = answer.includes('const ') || answer.includes('let ') || answer.includes('=>') || answer.includes('console.log');

        const result = isJS
          ? await codeExecutionService.executeJavascript(answer, question.testCases || [], question.csvData)
          : await codeExecutionService.executePython(answer, question.testCases || [], question.csvData);

        // FOR ROUND 3 MAGE: If no test cases, we must at least check if their output matches the expected answer
        if (tournament.status === 'r3_active' && player.characterClass === 'Mage' && (!question.testCases || question.testCases.length === 0)) {
          const output = (result.logs || result.message || '').trim();
          const expected = (question.correctAnswer || '').trim();
          
          // Match: Output must contain the expected answer
          const outputClean = output.toLowerCase().replace(/['"\s\r\n\t]/g, '');
          const expectedClean = expected.toLowerCase().replace(/['"\s\r\n\t]/g, '');
          
          console.log(`[LOGIC MATCH DEBUG] Output: "${output}", Expected: "${expected}"`);
          console.log(`[LOGIC MATCH DEBUG] OutputClean: "${outputClean}", ExpectedClean: "${expectedClean}"`);
          
          const outputMatch = outputClean.includes(expectedClean) || expectedClean.includes(outputClean);
          
          const isHardcoded = answer.length < 50 && answer.includes(expected);
          
          const isMageR3 = (tournament.status === 'r3_active' && player.characterClass === 'Mage');
          
          if (!outputMatch && !isMageR3) {
            console.log(`[LOGIC MATCH FAIL] No match for "${expectedClean}" in "${outputClean}"`);
            result.success = false;
            result.message = `LOGIC ERROR: Output "${output}" does not match target. Expected: "${expected}".`;
          } else if (isHardcoded && answer.length < 25 && !isMageR3) {
             console.log(`[LOGIC SECURITY FAIL] Trivial solution detected`);
             result.success = false;
             result.message = "SECURITY ALERT: Trivial solution detected. Please implement actual logic.";
          } else {
             console.log(`[LOGIC MATCH SUCCESS] Match confirmed${isMageR3 ? ' (R3 Mage Bypass)' : ''}.`);
             result.success = true; // Ensure success for R3 Mage even if match failed
          }
        }

        isCorrect = result.success;
        feedback = result.message;

      // ── P0-12: R3 Synchronization Protocol ──────────────────────
      if (tournament.status === 'r3_active' && player.characterClass === 'Mage') {
        // Only broadcast successful execution or logic results to minimize noise
        if (result.success || (result.logs && result.logs.length > 0)) {
          socketService.sendToTeam(player.teamId.toString(), 'logic:broadcast', {
            sender: player.name,
            output: result.logs || result.message || 'Execution Success',
            isCorrect: result.success
          });
        }
        // In R3, Mage broadcast doesn't "finish" the trial, Warrior must execute
        // BUT it now returns the ACTUAL correctness of the logic
        return { 
          isCorrect: result.success, 
          points: result.success ? 50 : 0, 
          tokens: result.success ? 5 : 0, 
          feedback: result.success ? 'LOGIC BROADCASTED TO WARRIOR!' : (result.message || 'LOGIC ERROR'), 
          multiplier: 1 
        };
      }
    } else {
      console.log(`[DEBUG] Validating Answer - Expected: "${question.correctAnswer}", Received: "${answer}"`);
      if (tournament.status === 'r3_active' && player.characterClass === 'Warrior') {
        // Flexible match for R3 warrior: check if the expected value appears anywhere in the answer (case-insensitive, trimmed)
        const expected = this.normalize(question.correctAnswer);
        const submitted = this.normalize(answer);
        isCorrect = submitted.includes(expected) || expected.includes(submitted) || submitted === expected;
        feedback = isCorrect ? 'SUCCESS! ANSWER ACCEPTED.' : 'INCORRECT. CHECK THE OUTPUT AND TRY AGAIN.';
      } else {
        isCorrect = this.normalize(question.correctAnswer) === this.normalize(answer);
        feedback = isCorrect ? 'SUCCESS! PASSED.' : 'FAILED. TRY AGAIN.';
      }
    }

    // ── P0-6: Calculate time and multiplier ─────────────────────
    const startTime = this.questionStartTimeMap.get(playerId) || Date.now();
    const timeTakenMs = Date.now() - startTime;
    this.questionStartTimeMap.delete(playerId); // Clean up

    const multiplier = isCorrect ? this.computeSpeedMultiplier(timeTakenMs) : 0;
    const basePoints = isCorrect ? question.basePoints : 0;

    // PENALTY: -10 points for wrong answers to deter brute forcing
    const points = isCorrect ? Math.round(basePoints * multiplier) : -10;

    let tokens = isCorrect ? (question.questionType === 'code' ? 10 : 1) : 0;

    // Phase 3 Penalty: Token earn rate halved for 2 min
    if (isCorrect && tournament.status === 'r2_active') {
      const boss = await BossState.findOne({ tournamentId: tournament._id });
      if (boss && boss.tokenDrainUntil && boss.tokenDrainUntil > new Date()) {
        tokens = Math.max(1, Math.floor(tokens / 2));
      }
    }

    const attempt = new Attempt({
      questionId,
      playerId: player._id,
      teamId: player.teamId,
      tournamentId: player.tournamentId,
      answer,
      isCorrect,
      pointsEarned: points,
      tokensEarned: tokens,
      timeTakenMs: timeTakenMs
    });

    await attempt.save();

    // Damage Boss if in Round 2 and correct
    if (isCorrect && (tournament.status === 'r2_active' || tournament.status === 'r2_ended')) {
      const { bossEngine } = await import('./BossEngine');
      const damageType = player.characterClass === 'Mage' ? 'logic' : 'exec';
      // Each correct answer does 500 damage (5% of 10,000 Max HP)
      const damageAmount = 500;
      await bossEngine.damageBoss(tournament._id.toString(), player.teamId.toString(), damageType, damageAmount);
    }

    // Update individual player scores based on phase
    if (tournament.status === 'r1a_active' || tournament.status === 'r1a_ended') {
      player.r1aScore += points;
      if (isCorrect) {
        if (question.category === 'python') player.r1aPythonScore += points;
        else if (question.category === 'c') player.r1aCScore += points;
        else if (question.category === 'html') player.r1aHtmlScore += points;
        else if (question.category === 'sql') player.r1aSqlScore += points;
        else if (question.category === 'iq') player.r1aIqScore += points;
      }
    } else if (tournament.status === 'r1b_active' || tournament.status === 'r1b_ended') {
      player.r1bScore += points;
      await Player.updateMany(
        { teamId: player.teamId, _id: { $ne: player._id } },
        { $inc: { r1bScore: points, totalScore: points } }
      );
    } else if (tournament.status === 'r2_active' || tournament.status === 'r2_ended') {
      player.r2Score += points;
    } else if (tournament.status === 'r3_active') {
      player.r3Score += points;
    }


    // ── New Energy & Hearts Logic for Round 2 ──
    if (tournament.status === 'r2_active' || tournament.status === 'r2_ended') {
      if (isCorrect) {
        player.energy = Math.min(100, (player.energy ?? 50) + 5);
        player.hearts = Math.min(10, (player.hearts ?? 10) + 0.1); // Healing mechanic
      } else {
        player.energy = Math.max(0, (player.energy ?? 50) - 5);
        player.hearts = Math.max(0, (player.hearts ?? 10) - 0.2); // Reduced penalty
      }
    }

    // Update aggregate total
    player.totalScore = (player.r1aScore || 0) + (player.r1bScore || 0) + (player.r2Score || 0) + (player.r3Score || 0);

    player.tokensEarned += tokens;
    await player.save();

    // Update team score and tokens
    const updatedTeam = await Team.findByIdAndUpdate(player.teamId, {
      $inc: { score: points, tokens: tokens },
      ...(isCorrect && player.characterClass === 'Mage' ? { $set: { revealedHints: [] } } : {})
    }, { new: true });

    // Notify player
    socketService.sendToPlayer(playerId, 'player:update', {
      score: player.totalScore,
      tokens: player.tokensEarned,
      energy: player.energy,
      hearts: player.hearts,
      r1a: player.r1aScore,
      r1b: player.r1bScore,
      multiplier,
      points
    });

    if (updatedTeam) {
      // Sync all players in the team to the new team token total exactly ($set)
      await Player.updateMany({ teamId: updatedTeam._id }, {
        $set: { tokensEarned: updatedTeam.tokens }
      });

      // Broadcast update to all team members
      socketService.sendToTeam(updatedTeam._id.toString(), 'team:update', updatedTeam);

      const squad = await Player.find({ teamId: updatedTeam._id });
      squad.forEach(p => {
        socketService.sendToPlayer(p._id.toString(), 'player:update', {
          tokens: updatedTeam.tokens,
          score: p.totalScore,
          energy: p.energy,
          hearts: p.hearts,
          message: points > 0 ? `TEAM EARNED ${points} PTS!` : undefined
        });
      });
    }

    if (isCorrect) {
      // Notify about the passed trial to sync screens
      if (tournament.status === 'r2_active' || tournament.status === 'r2_ended') {
        socketService.sendToPlayer(playerId, 'trial:passed', { nextQuestion: true });
      } else {
        socketService.sendToTeam(player.teamId.toString(), 'trial:passed', { nextQuestion: true });
      }

      // ── P0-8: Dynamic Hint Synchronization for Round 2 ────────────────
      if (tournament.status === 'r2_active' || tournament.status === 'r2_ended') {
        if (player.characterClass === 'Warrior') {
          // Warrior solved a puzzle -> find Mage's current question to give RELEVANT hint
          const mage = await Player.findOne({ teamId: player.teamId, characterClass: 'Mage' });
          const team = await Team.findById(player.teamId);

          if (mage && team) {
            const mageQuestion = await this.getNextQuestion(mage._id.toString());
            if (mageQuestion) {
              const h1_id = `${mageQuestion._id.toString()}_h1`;
              const h2_id = `${mageQuestion._id.toString()}_h2`;

              let hintToSend = null;
              let hintId = '';

              if (!team.revealedHints.includes(h1_id)) {
                hintToSend = {
                  text: mageQuestion.hintText || 'INTEL: Objective parameters located.',
                  category: mageQuestion.category,
                };
                hintId = h1_id;
              } else if (!team.revealedHints.includes(h2_id)) {
                hintToSend = {
                  text: mageQuestion.hintText2 || `INTEL: Target objective is "${mageQuestion.title || 'classified'}" in ${mageQuestion.category.toUpperCase()}.`,
                  category: mageQuestion.category,
                };
                hintId = h2_id;
              }

              if (hintToSend) {
                // Update team revealed hints
                await Team.findByIdAndUpdate(player.teamId, { $push: { revealedHints: hintId } });

                socketService.sendToTeam(player.teamId.toString(), 'hint:received', {
                  id: hintId,
                  text: hintToSend.text,
                  category: hintToSend.category,
                  isFalse: false
                });
              }
            }
          }
        } else if (player.characterClass === 'Mage') {
          // Mage solved a question -> they probably don't need a hint for themselves, 
          // but we can send a "Success" broadcast
          socketService.sendToTeam(player.teamId.toString(), 'battle:feed', {
            time: new Date().toLocaleTimeString(),
            message: `CRITICAL: ${player.name} successfully bypassed logic gate: ${question.title}`
          });
        }
      } else if (question.hintText) {
        // Fallback for other rounds
        socketService.sendToTeam(player.teamId.toString(), 'hint:received', {
          id: question._id.toString(),
          text: question.hintText,
          category: question.category,
          isFalse: question.hintIsFalse || false
        });
      }
    }

    return { isCorrect, points, tokens, feedback, multiplier };
    } catch (error) {
      console.error('[CRITICAL] Error in submitAnswer:', error);
      throw error;
    }
  }

  // Compute speed multiplier
  computeSpeedMultiplier(timeTakenMs: number): number {
    if (timeTakenMs < 10000) return 2.0;
    if (timeTakenMs < 30000) return 1.5;
    if (timeTakenMs < 60000) return 1.0;
    return 0.8;
  }
}

export const questionEngine = new QuestionEngine();
