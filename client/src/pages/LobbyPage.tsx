import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Zap, Wifi } from 'lucide-react';
import { useGameStore } from '../store/gameStore';

const LobbyPage: React.FC = () => {
  const { teamId } = useParams<{ teamId: string }>();
  const { playerName, playerId, tournamentId, connect, status } = useGameStore();
  const navigate = useNavigate();
  const [team, setTeam] = useState<any>(null);
  const [teamPlayers, setTeamPlayers] = useState<any[]>([]);

  useEffect(() => {
    if (status === 'r1a_active' && playerId && teamId) {
      navigate(`/game/r1a/${teamId}/${playerId}`);
    }
  }, [status, navigate, playerId, teamId]);

  const fetchTeamData = async () => {
    try {
      const [teamRes, playersRes] = await Promise.all([
        fetch(`http://localhost:5000/api/teams/${teamId}`),
        fetch(`http://localhost:5000/api/teams/${teamId}/players`)
      ]);
      const teamData = await teamRes.json();
      const playersData = await playersRes.json();
      if (teamData.success) setTeam(teamData.data);
      if (playersData.success) setTeamPlayers(playersData.data);
    } catch {
      console.error('Failed to fetch team data');
    }
  };

  useEffect(() => {
    if (playerId && teamId && tournamentId) connect(playerId, teamId, tournamentId);
    fetchTeamData();
    const interval = setInterval(fetchTeamData, 5000);
    return () => clearInterval(interval);
  }, [teamId, playerId, tournamentId, connect]);

  const p1 = teamPlayers.find(p => p._id === playerId) || { name: playerName };
  const p2 = teamPlayers.find(p => p._id !== playerId);
  const isTeamFull = !!p2;

  return (
    <div className="h-screen w-screen bg-[#050505] flex flex-col items-center justify-center p-10 relative overflow-hidden font-primary">
      {/* Grid bg */}
      <div className="absolute inset-0 opacity-[0.025] pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '50px 50px' }} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(234,179,8,0.04)_0%,transparent_60%)] pointer-events-none" />

      <div className="w-full max-w-3xl flex flex-col items-center gap-12 z-10">
        {/* Header */}
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center space-y-3">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-ping" />
            <span className="text-[9px] font-black text-green-400/60 uppercase tracking-[0.4em]">Neural_Link_Established</span>
          </div>
          <h1 className="text-4xl font-black italic tracking-tighter text-white uppercase">
            {team?.name || 'Synchronizing...'}
          </h1>
          <div className="inline-flex items-center gap-3 px-5 py-2 bg-gold/5 border border-gold/20 rounded-xl">
            <span className="text-[8px] font-black text-white/30 uppercase tracking-widest">Access_Code:</span>
            <span className="text-sm font-black text-gold font-mono tracking-widest">{team?.teamCode || '- - - -'}</span>
          </div>
        </motion.div>

        {/* Player slots */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }} className="flex items-center gap-12 w-full justify-center">
          {/* P1 */}
          <div className="flex flex-col items-center gap-4">
            <div className="w-36 h-48 bg-gold/5 border border-gold/30 rounded-3xl relative overflow-hidden flex items-center justify-center">
              <User className="w-16 h-16 text-gold/20" />
              <div className="absolute top-3 left-3 w-1.5 h-1.5 bg-green-400 rounded-full animate-ping" />
            </div>
            <div className="text-center">
              <p className="text-xs font-black text-white uppercase italic">{p1.name}</p>
              <p className="text-[8px] font-black text-green-400/60 uppercase tracking-widest mt-1">READY</p>
            </div>
          </div>

          {/* VS divider */}
          <div className="flex flex-col items-center gap-3">
            <motion.div animate={{ scale: [1, 1.15, 1], opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity }}>
              <Zap className="w-10 h-10 text-gold/40" />
            </motion.div>
            <span className="text-[8px] font-black text-white/10 uppercase tracking-widest">VS</span>
          </div>

          {/* P2 */}
          <div className="flex flex-col items-center gap-4">
            <AnimatePresence mode="wait">
              {p2 ? (
                <motion.div key="p2-in" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="w-36 h-48 bg-white/5 border border-white/20 rounded-3xl relative overflow-hidden flex items-center justify-center">
                  <User className="w-16 h-16 text-white/20" />
                  <div className="absolute top-3 left-3 w-1.5 h-1.5 bg-green-400 rounded-full animate-ping" />
                </motion.div>
              ) : (
                <motion.div key="p2-out" className="w-36 h-48 bg-white/5 border border-dashed border-white/10 rounded-3xl relative overflow-hidden flex flex-col items-center justify-center gap-3">
                  <User className="w-12 h-12 text-white/10" />
                  <span className="text-[8px] font-black text-white/20 uppercase tracking-widest animate-pulse">Awaiting...</span>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="text-center">
              <p className="text-xs font-black text-white/40 uppercase italic">{p2 ? p2.name : 'Teammate'}</p>
              <p className={`text-[8px] font-black uppercase tracking-widest mt-1 ${p2 ? 'text-green-400/60' : 'text-red-400/60 animate-pulse'}`}>
                {p2 ? 'READY' : 'WAITING...'}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Status bar */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="w-full max-w-md bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col items-center gap-5">
          <p className="text-[9px] font-black text-white/30 uppercase tracking-widest">
            {isTeamFull ? 'TEAM_FULL — AWAITING_DEPLOYMENT_COMMAND' : 'SHARE_ACCESS_CODE_WITH_YOUR_PARTNER'}
          </p>
          <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
            <motion.div initial={{ width: '0%' }} animate={{ width: isTeamFull ? '100%' : '50%' }} transition={{ duration: 1.5, ease: 'easeInOut' }} className="h-full bg-gold" />
          </div>
          <div className="flex items-center gap-3 text-[9px] font-black text-white/20">
            <Wifi className="w-3.5 h-3.5 text-gold/20" />
            <span className="uppercase tracking-widest">Round_1 Initializing... Admin_Command_Pending</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LobbyPage;
