import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Users, Shield, Eye, Settings, ArrowRight, Terminal, ChevronRight } from 'lucide-react';
import { useGameStore } from '../store/gameStore';

const LandingPage: React.FC = () => {
  const [battleName, setBattleName] = useState('');
  const [teamCode, setTeamCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { connect, setPlayer } = useGameStore();
  const navigate = useNavigate();

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await fetch('http://localhost:5000/api/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ battleName, teamCode })
      });
      const data = await response.json();
      if (data.success) {
        const { player, team } = data.data;
        setPlayer({ id: player._id, name: player.name, teamId: team._id, teamName: team.name, characterClass: player.characterClass, isDominant: player.isDominant });
        connect(player._id, team._id, player.tournamentId);
        navigate(`/game/lobby/${team._id}`);
      } else {
        setError(data.message || 'Access denied.');
      }
    } catch {
      setError('Failed to connect to arena server.');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { num: '01', text: 'Form a duo and enter your unique team code to spawn in the lobby.' },
    { num: '02', text: 'Complete Round 1 trials to unlock your class: Mage or Warrior.' },
    { num: '03', text: 'Survive the Boss Raid. Attack, defend, and outlast all rivals.' },
  ];

  return (
    <div className="h-screen w-screen bg-[#050505] flex flex-col items-center justify-center p-8 relative overflow-hidden font-primary">
      {/* Background grid */}
      <div className="absolute inset-0 opacity-[0.025] pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(234,179,8,0.05)_0%,transparent_60%)] pointer-events-none" />

      {/* Spectator button */}
      <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
        onClick={() => navigate('/spectator')}
        className="absolute top-8 right-8 flex items-center gap-2 px-5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-[9px] font-black uppercase tracking-widest text-white/40 hover:text-white hover:border-white/20 transition-all z-50">
        <Eye className="w-3.5 h-3.5" /> Spectator_Mode
      </motion.button>

      <div className="w-full max-w-5xl z-10 flex flex-col items-center gap-16">
        {/* Title */}
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center flex flex-col items-center gap-4">
          <div className="flex items-center gap-6">
            <Zap className="w-8 h-8 text-gold/40" />
            <h1 className="text-6xl font-black italic tracking-tighter text-white uppercase">Cyber_Colosseum</h1>
            <Zap className="w-8 h-8 text-gold/40" />
          </div>
          <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.5em]">Survival_of_the_Wittiest // Season_2026</p>
        </motion.div>

        {/* Content grid */}
        <div className="grid grid-cols-2 gap-10 w-full">
          {/* Join Form */}
          <motion.div initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 relative overflow-hidden h-full">
              <div className="absolute top-0 left-8 w-12 h-px bg-gold/40" />
              <h2 className="text-sm font-black uppercase tracking-[0.3em] text-white/60 flex items-center gap-3 mb-8">
                <Users className="w-4 h-4 text-gold/40" /> Deploy_Unit
              </h2>
              <form onSubmit={handleJoin} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">Battle_Handle</label>
                  <input type="text" value={battleName} onChange={(e) => setBattleName(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3.5 px-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-gold/40 transition-colors font-mono"
                    placeholder="your_handle" required />
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">Team_Access_Code</label>
                  <input type="text" value={teamCode} onChange={(e) => setTeamCode(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3.5 px-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-gold/40 transition-colors font-mono tracking-widest uppercase"
                    placeholder="XXXX-XXXX" required />
                </div>
                {error && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[10px] font-bold text-red-400">
                    {error}
                  </motion.div>
                )}
                <button type="submit" disabled={loading}
                  className="w-full py-4 mt-2 bg-gold/10 border border-gold/30 rounded-xl text-[10px] font-black uppercase tracking-[0.3em] text-gold hover:bg-gold hover:text-black transition-all flex items-center justify-center gap-3 group disabled:opacity-40">
                  <Terminal className="w-4 h-4" />
                  {loading ? 'Connecting...' : 'Enter_The_Arena'}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </form>
            </div>
          </motion.div>

          {/* Info */}
          <motion.div initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="flex flex-col gap-6">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 flex-1 relative overflow-hidden">
              <div className="absolute top-0 right-8 w-12 h-px bg-gold/40" />
              <h3 className="text-sm font-black uppercase tracking-[0.3em] text-white/60 flex items-center gap-3 mb-8">
                <Shield className="w-4 h-4 text-gold/40" /> Protocol_Brief
              </h3>
              <div className="space-y-6">
                {steps.map(s => (
                  <div key={s.num} className="flex gap-5 group">
                    <span className="text-[10px] font-black text-gold/40 mt-0.5 shrink-0 italic">{s.num}.</span>
                    <p className="text-sm text-white/40 leading-relaxed group-hover:text-white/70 transition-colors">{s.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-center gap-4">
              <div className="flex-1 h-px bg-white/5" />
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}>
                <Zap className="w-6 h-6 text-gold/10" />
              </motion.div>
              <div className="flex-1 h-px bg-white/5" />
            </div>
          </motion.div>
        </div>

        {/* Admin link */}
        <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
          onClick={() => navigate('/admin/login')}
          className="flex items-center gap-2 text-[8px] font-black text-white/10 hover:text-white/30 uppercase tracking-[0.4em] transition-colors">
          <Settings className="w-3 h-3" /> Arena_Administration
          <ChevronRight className="w-3 h-3" />
        </motion.button>
      </div>
    </div>
  );
};

export default LandingPage;
