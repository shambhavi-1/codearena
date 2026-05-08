import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Trophy, ArrowRight } from 'lucide-react';

interface RoundCompletionModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  score: number;
  tokens: number;
  type?: 'success' | 'timeup';
}

const RoundCompletionModal: React.FC<RoundCompletionModalProps> = ({ 
  isOpen, 
  title, 
  message, 
  score, 
  tokens,
  type = 'success'
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[10005] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/95 backdrop-blur-xl"
          />
          
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 30 }}
            className="relative w-full max-w-xl z-10"
          >
            {/* Main Container */}
            <div className={`relative p-8 text-center border-y-4 ${type === 'success' ? 'border-gold bg-[#050505] shadow-[0_0_80px_rgba(212,175,55,0.12)]' : 'border-crimson bg-[#050505] shadow-[0_0_80px_rgba(220,38,38,0.12)]'}`}>
              
              {/* Animated Corner Brackets */}
              <div className={`absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 ${type === 'success' ? 'border-gold' : 'border-crimson'} -translate-x-1 -translate-y-1`} />
              <div className={`absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 ${type === 'success' ? 'border-gold' : 'border-crimson'} translate-x-1 -translate-y-1`} />
              <div className={`absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 ${type === 'success' ? 'border-gold' : 'border-crimson'} -translate-x-1 translate-y-1`} />
              <div className={`absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 ${type === 'success' ? 'border-gold' : 'border-crimson'} translate-x-1 translate-y-1`} />

              {/* Decorative Scanlines Overlay */}
              <div className="absolute inset-0 pointer-events-none opacity-10 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />

              <div className="flex justify-center mb-8">
                {type === 'success' ? (
                  <motion.div 
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="relative"
                  >
                    <div className="absolute inset-0 bg-gold/30 blur-2xl rounded-full scale-125" />
                    <Trophy className="w-20 h-20 text-gold relative z-10 drop-shadow-[0_0_15px_rgba(212,175,55,0.6)]" />
                  </motion.div>
                ) : (
                  <div className="relative">
                    <div className="absolute inset-0 bg-crimson/30 blur-2xl rounded-full scale-125" />
                    <AlertCircle className="w-20 h-20 text-crimson animate-pulse relative z-10 drop-shadow-[0_0_15px_rgba(220,38,38,0.6)]" />
                  </div>
                )}
              </div>

              <h2 className={`text-5xl font-black mb-4 italic tracking-tighter uppercase leading-none ${type === 'success' ? 'text-transparent bg-clip-text bg-gradient-to-b from-gold-light via-gold to-gold-dark' : 'text-crimson'}`}>
                {type === 'success' ? 'VICTORY' : (title || 'FAILED')}
              </h2>
              
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className={`h-[1px] w-8 ${type === 'success' ? 'bg-gold/30' : 'bg-crimson/30'}`} />
                <span className="font-mono text-[10px] text-white tracking-[0.4em] uppercase font-bold opacity-80">
                  {type === 'success' ? 'The Titan Neutralized' : 'System Critical'}
                </span>
                <div className={`h-[1px] w-8 ${type === 'success' ? 'bg-gold/30' : 'bg-crimson/30'}`} />
              </div>

              <p className="text-gray-400 text-sm mb-10 font-medium max-w-sm mx-auto leading-relaxed">
                {type === 'success' ? (message || 'Your tactical coordination has successfully purged the core.') : message}
              </p>

              <div className="grid grid-cols-2 gap-6 mb-10">
                <div className="bg-white/5 p-6 border-x border-white/10 relative group overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-gold/10 to-transparent translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                  <span className="block text-[8px] text-gray-500 font-black uppercase mb-2 tracking-[0.3em] relative z-10">Final Score</span>
                  <span className="text-3xl font-black text-gold relative z-10 tracking-tight">{score}</span>
                </div>
                <div className="bg-white/5 p-6 border-x border-white/10 relative group overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/10 to-transparent translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                  <span className="block text-[8px] text-gray-500 font-black uppercase mb-2 tracking-[0.3em] relative z-10">Tokens Earned</span>
                  <span className="text-3xl font-black text-cyan-400 relative z-10 tracking-tight">+{tokens}</span>
                </div>
              </div>

              <div className="flex flex-col items-center gap-6">
                <div className="flex items-center gap-3 py-2.5 px-6 bg-green-500/10 border border-green-500/30 rounded-full">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_#22c55e]"></div>
                  <span className="text-green-500 font-mono text-[9px] font-black uppercase tracking-[0.3em]">Nexus Sync Active</span>
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => window.location.href = '/game/results'}
                  className={`group flex items-center gap-3 px-10 py-4 font-black text-[12px] tracking-widest uppercase transition-all duration-300 ${
                    type === 'success' 
                    ? 'bg-gold text-black hover:bg-gold-light hover:shadow-[0_0_20px_rgba(212,175,55,0.4)]' 
                    : 'bg-crimson text-white hover:bg-red-500 hover:shadow-[0_0_20px_rgba(220,38,38,0.4)]'
                  }`}
                >
                  Proceed to Debrief
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default RoundCompletionModal;
