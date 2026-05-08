import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, User, ShieldCheck, ArrowRight, Terminal } from 'lucide-react';

const AdminLoginPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const endpoint = isLogin ? '/api/admin/login' : '/api/admin/register';
    try {
      const response = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();
      if (data.success) {
        if (isLogin) {
          localStorage.setItem('adminToken', data.data.token);
          navigate('/admin');
        } else {
          setIsLogin(true);
        }
      } else {
        setError(data.message || 'Authentication failed');
      }
    } catch {
      setError('Neural link to server severed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen bg-[#050505] flex items-center justify-center relative overflow-hidden font-primary">
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(234,179,8,0.04)_0%,transparent_65%)] pointer-events-none" />

      <motion.div initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-full max-w-md z-10 flex flex-col gap-8">
        <div className="text-center flex flex-col items-center gap-4">
          <div className="w-16 h-16 bg-gold/5 border border-gold/20 rounded-2xl flex items-center justify-center">
            <ShieldCheck className="w-8 h-8 text-gold" />
          </div>
          <div>
            <h1 className="text-2xl font-black italic uppercase tracking-tighter text-white">Admin_Terminal</h1>
            <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.4em] mt-1">Authorised_Personnel_Only</p>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-px bg-gold/40" />

          <div className="flex mb-8 bg-black/40 border border-white/10 rounded-xl p-1">
            {['Login', 'Register'].map(tab => (
              <button key={tab} onClick={() => { setIsLogin(tab === 'Login'); setError(''); }}
                className={`flex-1 py-2.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${(isLogin ? 'Login' : 'Register') === tab ? 'bg-gold text-black' : 'text-white/30 hover:text-white'}`}>
                {tab}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="block text-[9px] font-black uppercase tracking-[0.2em] text-white/30">Username</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                <input type="text" value={username} onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-gold/40 transition-colors font-mono"
                  placeholder="Enter handle..." required />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[9px] font-black uppercase tracking-[0.2em] text-white/30">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-gold/40 transition-colors font-mono tracking-widest"
                  placeholder="••••••••" required />
              </div>
            </div>

            {error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[10px] font-bold text-red-400 text-center">
                {error}
              </motion.div>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-4 bg-gold/10 border border-gold/30 rounded-xl text-[10px] font-black uppercase tracking-[0.3em] text-gold hover:bg-gold hover:text-black transition-all flex items-center justify-center gap-3 group disabled:opacity-40">
              <Terminal className="w-4 h-4" />
              {loading ? 'Authenticating...' : isLogin ? 'Enter_Terminal' : 'Create_Account'}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        </div>

        <div className="text-center">
          <button onClick={() => navigate('/')} className="text-[9px] font-black text-white/20 hover:text-white uppercase tracking-[0.3em] transition-colors">
            ← Return_To_Arena
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLoginPage;
