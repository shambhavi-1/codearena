import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, Star, Home, Share2, Award, BarChart3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const PLACE_CONFIG = [
  { rank: 1, label: '1ST', icon: Trophy, color: 'text-gold', border: 'border-gold/40', bg: 'bg-gold/5', glow: 'shadow-[0_0_40px_rgba(234,179,8,0.15)]', height: 'h-52' },
  { rank: 2, label: '2ND', icon: Medal, color: 'text-white/60', border: 'border-white/20', bg: 'bg-white/5', glow: '', height: 'h-40' },
  { rank: 3, label: '3RD', icon: Award, color: 'text-amber-700/80', border: 'border-amber-700/20', bg: 'bg-amber-900/5', glow: '', height: 'h-32' },
];

const ResultsPage: React.FC = () => {
  const navigate = useNavigate();
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/teams');
        const data = await res.json();
        if (data.success) {
          setTeams(data.data.sort((a: any, b: any) => b.score - a.score));
        }
      } catch (err) {
        console.error('Failed to fetch results');
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, []);

  const podiumOrder = [teams[1], teams[0], teams[2]]; // 2nd, 1st, 3rd visually
  const others = teams.slice(3);

  return (
    <div className="h-screen w-screen bg-[#050505] text-white font-primary overflow-y-auto flex flex-col items-center p-10 gap-16 relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(234,179,8,0.04)_0%,transparent_60%)] pointer-events-none" />

      {/* HEADER */}
      <motion.header initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex flex-col items-center gap-4 z-10">
        <div className="flex items-center gap-4">
          <div className="w-px h-8 bg-gold/20" />
          <span className="text-[9px] font-black uppercase tracking-[0.6em] text-white/20">Session_Terminated</span>
          <div className="w-px h-8 bg-gold/20" />
        </div>
        <h1 className="text-5xl font-black italic tracking-tighter text-white uppercase">Final_Standings</h1>
        <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em]">Cyber_Colosseum // Season 2026</p>
      </motion.header>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-[10px] font-black text-gold animate-pulse tracking-[0.4em] uppercase">Decrypting_Final_Scores...</div>
        </div>
      ) : (
        <div className="w-full max-w-5xl flex flex-col gap-16 z-10">

          {/* PODIUM */}
          <div className="flex items-end justify-center gap-6">
            {podiumOrder.map((team, displayIdx) => {
              if (!team) return null;
              const rank = displayIdx === 1 ? 1 : displayIdx === 0 ? 2 : 3;
              const cfg = PLACE_CONFIG[rank - 1];
              const Icon = cfg.icon;
              return (
                <motion.div
                  key={team._id}
                  initial={{ y: 60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: rank === 1 ? 0 : rank === 2 ? 0.15 : 0.3, type: 'spring', damping: 18 }}
                  className={`flex-1 max-w-xs flex flex-col items-center`}
                >
                  {/* Card */}
                  <div className={`w-full ${cfg.bg} border ${cfg.border} rounded-3xl p-8 flex flex-col items-center gap-4 ${cfg.glow} relative overflow-hidden`}>
                    {rank === 1 && (
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-px bg-gold shadow-glow-gold" />
                    )}
                    <Icon className={`w-10 h-10 ${cfg.color}`} />
                    <div className="flex flex-col items-center gap-1">
                      <span className={`text-[8px] font-black uppercase tracking-[0.4em] ${cfg.color} opacity-60`}>{cfg.label}_PLACE</span>
                      <h2 className={`text-xl font-black italic uppercase tracking-tighter ${rank === 1 ? 'text-white' : 'text-white/60'} truncate max-w-full`}>{team.name}</h2>
                    </div>
                    <div className="flex flex-col items-center gap-1 mt-2">
                      <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">Final_Score</span>
                      <span className={`text-3xl font-black italic tracking-tighter ${rank === 1 ? 'text-gold' : 'text-white/40'}`}>{team.score}</span>
                    </div>
                    {rank === 1 && (
                      <div className="flex gap-1 mt-1">
                        <Star className="w-3 h-3 text-gold fill-gold" />
                        <Star className="w-3 h-3 text-gold fill-gold" />
                        <Star className="w-3 h-3 text-gold fill-gold" />
                      </div>
                    )}
                  </div>
                  {/* Podium base */}
                  <div className={`w-full ${cfg.height} ${cfg.bg} border-x border-b ${cfg.border} rounded-b-2xl flex items-end justify-center pb-3`}>
                    <span className={`text-4xl font-black italic ${cfg.color} opacity-20`}>{rank}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* OTHER RANKINGS */}
          {others.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
              <div className="px-8 py-4 border-b border-white/5 flex items-center justify-between">
                <span className="text-[9px] font-black uppercase tracking-widest text-white/30 flex items-center gap-3"><BarChart3 className="w-3.5 h-3.5 text-gold/30" /> Other_Survivors</span>
              </div>
              <div className="divide-y divide-white/5">
                {others.map((team, idx) => (
                  <div key={team._id} className="flex items-center justify-between px-8 py-5 hover:bg-white/5 transition-colors group">
                    <div className="flex items-center gap-8">
                      <span className="text-[10px] font-black text-white/20 w-6">#{idx + 4}</span>
                      <span className="text-sm font-bold text-white/60 group-hover:text-white transition-colors uppercase italic">{team.name}</span>
                    </div>
                    <span className="text-sm font-black text-white/40 group-hover:text-gold transition-colors">{team.score} PTS</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ACTIONS */}
          <motion.footer initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="flex justify-center gap-6 pb-10">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-3 px-8 py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white/60 hover:bg-gold/10 hover:border-gold/30 hover:text-white transition-all"
            >
              <Home className="w-4 h-4" /> Return_To_Hub
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-3 px-8 py-4 bg-gold/5 border border-gold/20 rounded-2xl text-[10px] font-black uppercase tracking-widest text-gold/60 hover:bg-gold/10 hover:text-gold transition-all"
            >
              <Share2 className="w-4 h-4" /> Export_Logs
            </button>
          </motion.footer>
        </div>
      )}
    </div>
  );
};

export default ResultsPage;
