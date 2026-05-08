import React from 'react';
import { useGameStore } from '../store/gameStore';
import { motion, AnimatePresence } from 'framer-motion';

const ATTACK_BANNERS: Record<string, { icon: string; label: string; color: string; desc: string }> = {
  memory_wipe: {
    icon: '🌫️',
    label: 'NEURAL FOG',
    color: 'from-purple-900/90 to-purple-600/80 border-purple-400',
    desc: 'Answers are moving! Typing adds junk!'
  },
  execution_halt: {
    icon: '⚡',
    label: 'STATIC BURST',
    color: 'from-yellow-900/90 to-orange-600/80 border-yellow-400',
    desc: 'Buttons are tricked! You might click the wrong answer!'
  },
  logic_bomb: {
    icon: '⬛',
    label: 'TOTAL BLACKOUT',
    color: 'from-black to-gray-900/95 border-gray-500',
    desc: 'Question is hidden! Keyboard is broken!'
  },
  freeze: {
    icon: '🧊',
    label: 'RESOURCE SIPHON',
    color: 'from-cyan-900/90 to-blue-800/80 border-cyan-400',
    desc: 'Tokens stolen! Your attacks are frozen!'
  }
};

const VisualEffectsOverlay: React.FC = () => {
  const activeEffects = useGameStore((state) => state.activeEffects);

  // Only show unique attack types
  const uniqueEffects = activeEffects.reduce((acc: any[], e) => {
    if (!acc.find(a => a.type === e.type) && ATTACK_BANNERS[e.type]) {
      acc.push(e);
    }
    return acc;
  }, []);

  return (
    <>
      <AnimatePresence>
        {/* Extreme visual overlays */}
        {activeEffects.some(e => e.type === 'logic_bomb') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.95 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9997] pointer-events-none bg-black flex items-center justify-center"
          >
            <div className="w-[800px] h-[800px] bg-gradient-to-tr from-transparent via-white/5 to-transparent rounded-full blur-3xl mix-blend-overlay" />
          </motion.div>
        )}
        {activeEffects.some(e => e.type === 'freeze') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9997] pointer-events-none bg-gradient-to-b from-cyan-900/40 to-blue-900/60 mix-blend-overlay backdrop-blur-[2px]"
          />
        )}
        {activeEffects.some(e => e.type === 'execution_halt') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9997] pointer-events-none crt-overlay mix-blend-overlay opacity-50"
          />
        )}
        {activeEffects.some(e => e.type === 'memory_wipe') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9997] pointer-events-none backdrop-blur-[1px] animate-pulse"
          />
        )}

        {/* Attack-specific notification banners */}
        {uniqueEffects.length > 0 && (
          <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[10000] pointer-events-none flex flex-col gap-3 items-center w-[600px]">
            {uniqueEffects.map((effect) => {
              const banner = ATTACK_BANNERS[effect.type];
              if (!banner) return null;
              return (
                <motion.div
                  key={effect.effectId || effect.type}
                  initial={{ y: -60, opacity: 0, scale: 0.8 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: 60, opacity: 0, scale: 0.8 }}
                  className={`w-full bg-gradient-to-r ${banner.color} border-2 px-6 py-4 flex items-center gap-4 shadow-2xl`}
                >
                  <span className="text-3xl">{banner.icon}</span>
                  <div className="flex-1">
                    <span className="text-white font-black text-sm tracking-widest uppercase block">{banner.label}</span>
                    <span className="text-white/70 text-xs font-bold block mt-1">{banner.desc}</span>
                  </div>
                  <motion.div
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                    className="w-3 h-3 rounded-full bg-white"
                  />
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default VisualEffectsOverlay;
