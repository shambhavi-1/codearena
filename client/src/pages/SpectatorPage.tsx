import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Skull, Swords, Timer, Activity, BarChart3, Zap } from 'lucide-react';
import { useGameStore } from '../store/gameStore';

const SpectatorPage: React.FC = () => {
  const { connect, status, bossHp, battleFeed, roundTimer, teams, setTeams } = useGameStore();

  useEffect(() => {
    connect('spectator', 'global', 'current');
    const fetchInitialTeams = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/teams');
        const data = await res.json();
        if (data.success) setTeams(data.data);
      } catch {
        console.error('Failed to fetch teams');
      }
    };
    fetchInitialTeams();
  }, [connect, setTeams]);

  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);
  const currentHp = bossHp?.hp ?? 10000;
  const maxHp = bossHp?.maxHp ?? 10000;
  const hpPercent = Math.max(0, Math.min(100, (currentHp / maxHp) * 100));

  return (
    <div className="h-screen w-screen bg-[#050505] text-white font-primary overflow-hidden flex flex-col relative">
      {/* Background grid */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '50px 50px' }} />

      {/* TOP HUD */}
      <header className="h-16 border-b border-white/10 flex items-center px-8 justify-between bg-black/40 backdrop-blur-md z-50 shrink-0">
        <div className="flex items-center gap-6">
          <Swords className="w-5 h-5 text-gold/60" />
          <h1 className="text-sm font-black italic uppercase tracking-tighter text-white">
            Cyber_Colosseum <span className="text-white/20 ml-3 not-italic text-[10px] tracking-[0.2em]">// SPECTATOR_FEED</span>
          </h1>
        </div>
        <div className="flex items-center gap-10">
          <div className="flex flex-col items-end">
            <span className="text-[8px] font-black text-white/20 uppercase tracking-widest mb-1">Current_Phase</span>
            <span className="text-sm font-black text-gold uppercase italic tracking-tighter">{String(status).replace('_', ' ')}</span>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div className="flex items-center gap-3 px-5 py-2 bg-red-500/10 border border-red-500/20 rounded-xl">
            <Timer className="w-4 h-4 text-red-400" />
            <span className="text-xl font-black font-mono text-white leading-none">
              {Math.floor(roundTimer / 60)}:{(roundTimer % 60).toString().padStart(2, '0')}
            </span>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className="flex-1 flex overflow-hidden min-h-0">
        {/* BOSS PANEL */}
        <section className="w-96 border-r border-white/10 flex flex-col bg-black/20 shrink-0">
          <div className="px-6 py-4 border-b border-white/5 bg-black/40">
            <span className="text-[9px] font-black text-gold/40 uppercase tracking-widest">Boss_Core_Telemetry</span>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center gap-10 p-8">
            {/* Boss icon */}
            <motion.div
              animate={{ y: [0, -12, 0], scale: [1, 1.04, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="relative"
            >
              <div className={`absolute inset-0 rounded-full blur-3xl opacity-30 ${bossHp?.ragePhase ? 'bg-purple-500' : 'bg-red-500'}`} />
              <Skull className={`w-40 h-40 relative z-10 drop-shadow-2xl ${bossHp?.ragePhase ? 'text-purple-400' : 'text-red-400'}`} />
              {bossHp?.ragePhase && (
                <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 0.6, repeat: Infinity }} className="absolute -top-3 -right-3 bg-purple-500/20 border border-purple-400/30 px-3 py-1 rounded-lg">
                  <span className="text-[8px] font-black text-purple-300 uppercase tracking-widest">Phase {bossHp.ragePhase}: Enraged</span>
                </motion.div>
              )}
            </motion.div>

            {/* HP Bar */}
            <div className="w-full space-y-3">
              <div className="flex justify-between text-[9px] font-black uppercase tracking-widest">
                <span className="text-red-400/60">Boss_Core_Integrity</span>
                <span className="text-white/40">{Math.round(currentHp)} / {maxHp}</span>
              </div>
              <div className="w-full h-3 bg-white/5 border border-red-500/20 rounded-full overflow-hidden p-0.5">
                <motion.div
                  animate={{ width: `${hpPercent}%` }}
                  transition={{ type: 'spring', stiffness: 60 }}
                  className={`h-full rounded-full ${hpPercent < 30 ? 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.6)]' : 'bg-red-600'}`}
                />
              </div>
            </div>
          </div>
        </section>

        {/* CENTER: TEAM LEADERBOARD */}
        <section className="flex-1 flex flex-col overflow-hidden">
          <div className="px-8 py-4 border-b border-white/5 bg-black/40 flex items-center justify-between shrink-0">
            <span className="text-[9px] font-black text-gold/40 uppercase tracking-widest flex items-center gap-3">
              <BarChart3 className="w-3.5 h-3.5" /> Live_Standings
            </span>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-red-400 rounded-full animate-ping" />
              <span className="text-[8px] font-black text-red-400/60 uppercase tracking-widest">Live</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 grid grid-cols-2 gap-4 content-start scrollbar-hide">
            {sortedTeams.map((team, i) => (
              <motion.div
                key={team._id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className={`bg-white/5 border rounded-2xl p-6 relative overflow-hidden transition-all ${i === 0 ? 'border-gold/40 bg-gold/5 shadow-[0_0_30px_rgba(234,179,8,0.08)]' : 'border-white/10'}`}
              >
                {i === 0 && <div className="absolute top-0 left-0 w-full h-px bg-gold/40" />}
                <div className="flex items-start justify-between mb-4">
                  <span className={`text-3xl font-black italic tracking-tighter ${i === 0 ? 'text-gold' : 'text-white/10'}`}>#{i + 1}</span>
                  {i === 0 && <Zap className="w-4 h-4 text-gold/40 animate-pulse" />}
                </div>
                <h3 className={`text-base font-black italic uppercase tracking-tighter truncate mb-4 ${i === 0 ? 'text-white' : 'text-white/60'}`}>{team.name}</h3>
                <div className="flex justify-between items-end">
                  <div>
                    <span className="text-[8px] font-black text-white/20 uppercase tracking-widest block mb-1">Score</span>
                    <span className={`text-xl font-black italic ${i === 0 ? 'text-gold' : 'text-white/40'}`}>{team.score}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[8px] font-black text-white/20 uppercase tracking-widest block mb-1">Tokens</span>
                    <span className="text-sm font-black text-white/40">{team.tokens ?? 0} 🪙</span>
                  </div>
                </div>
              </motion.div>
            ))}
            {sortedTeams.length === 0 && (
              <div className="col-span-2 flex items-center justify-center h-48 text-[9px] font-black text-white/10 uppercase tracking-widest animate-pulse">
                Scanning for competitors...
              </div>
            )}
          </div>
        </section>

        {/* RIGHT: BATTLE FEED */}
        <aside className="w-96 border-l border-white/10 flex flex-col bg-black/20 shrink-0">
          <div className="px-6 py-4 border-b border-white/5 bg-black/40 flex items-center justify-between">
            <span className="text-[9px] font-black text-gold/40 uppercase tracking-widest">Live_Battle_Feed</span>
            <Activity className="w-3.5 h-3.5 text-gold/20" />
          </div>
          <div className="flex-1 overflow-y-auto p-5 space-y-3 scrollbar-hide">
            {battleFeed.slice(0, 30).map((item, i) => (
              <motion.div key={i} initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="text-[10px] font-bold text-white/40 leading-tight border-l border-white/5 pl-4 py-1 hover:border-gold/30 hover:text-white/60 transition-all">
                <span className="text-gold/30 font-mono mr-2">[{item.time || '—'}]</span>
                <span className="italic">{item.message}</span>
              </motion.div>
            ))}
            {battleFeed.length === 0 && (
              <div className="h-full flex items-center justify-center text-[9px] font-black text-white/10 uppercase tracking-widest animate-pulse">
                Monitoring neural traffic...
              </div>
            )}
          </div>
        </aside>
      </main>

      {/* BOSS DEATH OVERLAY */}
      <AnimatePresence>
        {bossHp?.isDead && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center text-center p-16">
            <motion.div initial={{ scale: 0, rotate: -15 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', damping: 12 }}>
              <Skull className="w-56 h-56 text-red-500 mb-10 drop-shadow-[0_0_60px_rgba(239,68,68,0.8)]" />
            </motion.div>
            <h2 className="text-7xl font-black italic uppercase tracking-tighter text-white mb-4 animate-pulse">Boss_Terminated</h2>
            <p className="text-xl font-black text-gold uppercase tracking-[0.3em]">System_Override_Successful</p>
            <div className="mt-16 text-[10px] font-black text-white/20 uppercase tracking-[0.4em] animate-pulse">Transitioning to Final Showdown...</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SpectatorPage;
