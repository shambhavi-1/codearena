import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Tournament from '../models/Tournament';
import Team from '../models/Team';
import Player from '../models/Player';
import Attempt from '../models/Attempt';
import { successResponse, errorResponse } from '../utils/response';
import { gameEngine } from '../engines/GameEngine';
import { questionEngine } from '../engines/QuestionEngine';
import { bossEngine } from '../engines/BossEngine';
import { socketService } from '../services/SocketService';

export const createTournament = async (req: Request, res: Response) => {
  try {
    const tournament = new Tournament(req.body);
    await tournament.save();
    return successResponse(res, tournament, 'Tournament created successfully', 201);
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const joinTournament = async (req: Request, res: Response) => {
  let { tournamentId, teamCode, playerName, battleName } = req.body;
  const pName = playerName || battleName;

  try {
    // Resolve 'current' tournament or default to latest if missing
    if (!tournamentId || tournamentId === 'current') {
      const latestTournament = await Tournament.findOne().sort({ createdAt: -1 });
      if (!latestTournament) {
        return errorResponse(res, 'No tournament found. Please create one first.', 404);
      }
      tournamentId = latestTournament._id;
    }

    // Case-insensitive team code matching
    const team = await Team.findOne({ 
      tournamentId, 
      teamCode: { $regex: new RegExp(`^${teamCode}$`, 'i') } 
    });
    
    if (!team) return errorResponse(res, 'Invalid team code or tournament', 404);

    let player = await Player.findOne({
      name: { $regex: new RegExp(`^${pName}$`, 'i') },
      teamId: team._id,
      tournamentId
    });

    if (player) {
      // Player already exists → treat as a re-login, return existing record
      return successResponse(res, { player, team }, 'Welcome back! Re-login successful');
    }

    // New player — create them
    player = new Player({
      name: pName,
      teamId: team._id,
      tournamentId
    });
    await player.save();

    return successResponse(res, { player, team }, 'Joined successfully');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const startR1A = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await gameEngine.startR1A(id as string);
    return successResponse(res, null, 'Round 1A started');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const endR1A = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await gameEngine.endR1A(id as string);
    return successResponse(res, null, 'Round 1A ended');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const startR1B = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await gameEngine.startR1B(id as string);
    return successResponse(res, null, 'Round 1B started');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const endR1B = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await gameEngine.endR1B(id as string);
    return successResponse(res, null, 'Round 1B ended and characters assigned');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const revealCharacters = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await gameEngine.revealCharacters(id as string);
    return successResponse(res, null, 'Characters revealed');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const startRound2 = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await gameEngine.startRound2(id as string);
    return successResponse(res, null, 'Round 2 started');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const endRound2 = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await gameEngine.endRound2(id as string);
    return successResponse(res, null, 'Round 2 ended');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const startRound3 = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await gameEngine.startRound3(id as string);
    return successResponse(res, null, 'Round 3 started');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const getTournaments = async (req: Request, res: Response) => {
  try {
    const tournaments = await Tournament.find().sort({ createdAt: -1 });
    return successResponse(res, tournaments, 'Tournaments fetched');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const getTeams = async (req: Request, res: Response) => {
  try {
    const teams = await Team.find().populate('tournamentId');
    return successResponse(res, teams, 'Teams fetched');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const getPlayers = async (req: Request, res: Response) => {
  try {
    const players = await Player.find().populate('teamId').populate('tournamentId');
    return successResponse(res, players, 'Players fetched');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const getTeamPlayers = async (req: Request, res: Response) => {
  const { teamId } = req.params;
  try {
    const players = await Player.find({ teamId });
    return successResponse(res, players, 'Team players fetched');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const getTeam = async (req: Request, res: Response) => {
  const { teamId } = req.params;
  try {
    const team = await Team.findById(teamId);
    if (!team) return errorResponse(res, 'Team not found', 404);
    return successResponse(res, team, 'Team fetched');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const createTeam = async (req: Request, res: Response) => {
  try {
    const team = new Team(req.body);
    await team.save();
    return successResponse(res, team, 'Team created successfully', 201);
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const triggerBossAttack = async (req: Request, res: Response) => {
  const { tournamentId, attackType, targetTeamId } = req.body;
  try {
    await bossEngine.triggerManualAttack(tournamentId, targetTeamId, attackType);
    return successResponse(res, null, 'Manual attack triggered');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const getNextQuestion = async (req: Request, res: Response) => {
  const { playerId } = req.query;
  console.log('API Request: getNextQuestion, playerId:', playerId);
  try {
    const question = await questionEngine.getNextQuestion(playerId as string);
    return successResponse(res, question, 'Question fetched');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const submitAnswer = async (req: Request, res: Response) => {
  const { playerId, questionId, answer } = req.body;
  if (!playerId || !questionId) {
    return errorResponse(res, 'Missing required fields: playerId, questionId');
  }
  try {
    const result = await questionEngine.submitAnswer(playerId, questionId, answer);
    return successResponse(res, result, 'Answer submitted');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};
export const adjustTeamData = async (req: Request, res: Response) => {
  const { teamId } = req.params;
  const { field, delta } = req.body;
  try {
      const tId = new mongoose.Types.ObjectId(teamId as string);
      
      // 1. Update team first with increment ($inc)
      const team = await Team.findByIdAndUpdate(tId, { $inc: { [field]: delta } }, { new: true });
      if (!team) return errorResponse(res, 'Team not found', 404);

      const playerField = field === 'score' ? 'totalScore' : (field === 'tokens' ? 'tokensEarned' : null);
      if (playerField) {
        // 2. Force all players to match the team's new total exactly ($set)
        const newValue = field === 'tokens' ? team.tokens : team.score;
        await Player.updateMany({ teamId: tId }, { $set: { [playerField]: newValue } });
        
        // 3. Notify all players in the team
        const players = await Player.find({ teamId: tId });
        players.forEach(p => {
          socketService.sendToPlayer(p._id.toString(), 'player:update', {
            score: p.totalScore,
            tokens: p.tokensEarned,
            points: delta
          });
        });
      }

      // Broadcast team update
      socketService.sendToTeam(teamId as string, 'team:update', team);
      socketService.broadcastToTournament(team.tournamentId.toString(), 'team:update', team);
      
      return successResponse(res, team, 'Team and players adjusted successfully');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const endTournament = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await Tournament.findByIdAndUpdate(id, { status: 'ended' });
    socketService.broadcastToTournament(id as string, 'game:status', { status: 'ended', round: 3, phase: null });
    return successResponse(res, null, 'Tournament ended');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const pauseTournament = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await gameEngine.pauseRound(id as string);
    return successResponse(res, null, 'Tournament paused');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const resumeTournament = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await gameEngine.resumeRound(id as string);
    return successResponse(res, null, 'Tournament resumed');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const resetTournament = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await gameEngine.resetTournament(id as string);
    return successResponse(res, null, 'Tournament reset');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const deleteTeam = async (req: Request, res: Response) => {
  const { teamId } = req.params;
  try {
    const team = await Team.findById(teamId);
    if (!team) return errorResponse(res, 'Team not found', 404);
    
    // Remove all players in this team
    await Player.deleteMany({ teamId });
    // Remove the team itself
    await Team.findByIdAndDelete(teamId);
    
    return successResponse(res, null, 'Team and players deleted');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const clearStorage = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    socketService.broadcastToTournament(id as string, 'system:clear_storage', {});
    return successResponse(res, null, 'Clear storage command broadcasted');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const getAttempts = async (req: Request, res: Response) => {
  try {
    const attempts = await Attempt.find()
      .populate('playerId', 'name')
      .populate('teamId', 'name')
      .populate('questionId', 'prompt questionType round category')
      .sort({ submittedAt: -1 })
      .limit(100);
    return successResponse(res, attempts);
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};
export const getQuestions = async (req: Request, res: Response) => {
  try {
    const questions = await mongoose.model('Question').find().sort({ round: 1, sortOrder: 1 });
    return successResponse(res, questions, 'Questions fetched');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};

export const updateQuestion = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const question = await mongoose.model('Question').findByIdAndUpdate(id, req.body, { new: true });
    if (!question) return errorResponse(res, 'Question not found', 404);
    return successResponse(res, question, 'Question updated');
  } catch (err: any) {
    return errorResponse(res, err.message);
  }
};
