import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/gameStore';

const DOMINANT_ATTACKS = [
  { name: 'MEMORY WIPE', serverKey: 'memory_wipe', cost: 5, desc: "⬛ Clears rival Dominant's editor completely. No undo." },
  { name: 'LOGICAL FALLACY', serverKey: 'logical_fallacy', cost: 4, desc: "🎭 Injects a false hint into rival Dominant's panel." },
  { name: 'EXECUTION HALT', serverKey: 'execution_halt', cost: 5, desc: "⚡ Severe visual glitch storm on rival's screen." },
  { name: 'MIRROR LOGIC', serverKey: 'mirror_logic', cost: 6, desc: "🪞 Flips the rival's question text backwards." },
  { name: 'CURSED KEYMAP', serverKey: 'cursed_keymap', cost: 4, desc: "⌨️ Scrambles rival's keyboard inputs." },
];

const SUPPORT_ATTACKS = [
  { name: 'PUZZLE LOCK', serverKey: 'puzzle_lock', cost: 2, desc: "🔒 Locks rival Support's current puzzle." },
  { name: 'HINT POISON', serverKey: 'hint_poison', cost: 3, desc: "☠️ Corrupts the next hint rival Support generates." },
  { name: 'PUZZLE SWAP', serverKey: 'puzzle_swap', cost: 2, desc: "🔄 Replaces rival Support's puzzle with a harder one." },
  { name: 'CURSED KEYMAP (LITE)', serverKey: 'cursed_keymap_lite', cost: 3, desc: "⌨️ Scrambles rival Support's keyboard." },
];

const StrategicVectors: React.FC = () => {
  const { myTokens, teams, teamId, performAttack, isDominant, characterClass } = useGameStore();
  const [selectedTargetTeamId, setSelectedTargetTeamId] = useState('');
  const [attackStatus, setAttackStatus] = useState<string | null>(null);

  // Determine which attack set to show
  const isMage = characterClass === 'Mage';
  const effectiveDominant = isDominant || isMage;
  const currentAttacks = effectiveDominant ? DOMINANT_ATTACKS : SUPPORT_ATTACKS;

  const handleAttack = (atk: typeof DOMINANT_ATTACKS[0]) => {
    if (myTokens < atk.cost) {
      setAttackStatus(`INSUFFICIENT TOKENS FOR ${atk.name}`);
      setTimeout(() => setAttackStatus(null), 2000);
      return;
    }
    const success = performAttack(atk.serverKey, atk.cost, selectedTargetTeamId || undefined);
    if (success) {
      setAttackStatus(`${atk.name} DEPLOYED!`);
      setTimeout(() => setAttackStatus(null), 2000);
    }
  };

  return (
    <div className="cyber-panel border-2 border-gold/40 flex flex-col h-full overflow-hidden bg-black/40 backdrop-blur-sm">
      <div className="terminal-header py-4 px-6 text-sm font-black uppercase bg-gold/15 flex justify-between items-center border-b border-gold/20">
        <span>Strategic_Vectors</span>
        <span className="text-gold-light text-xs font-pixel">{myTokens} 🪙</span>
      </div>
      
      <div className="p-6 space-y-4 border-b border-gold/10">
        <label className="text-[10px] font-black text-gold/60 uppercase tracking-[0.2em]">Target Intel:</label>
        <div className="relative">
          <select 
            className="w-full bg-black/80 border-2 border-gold/30 p-3 text-xs font-black text-gold outline-none focus:border-gold-light transition-all appearance-none cursor-pointer pr-10"
            value={selectedTargetTeamId} 
            onChange={(e) => setSelectedTargetTeamId(e.target.value)}
          >
            <option value="">[ RANDOM_RIVAL ]</option>
            {(teams || []).filter(t => t._id !== teamId).map(t => (
              <option key={t._id} value={t._id}>TEAM: {t.name?.toUpperCase()}</option>
            ))}
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gold/40 text-[10px]">▼</div>
        </div>
      </div>

      <div className="flex-1 p-6 space-y-6 overflow-y-auto custom-scrollbar">
        <AnimatePresence>
          {attackStatus && (
            <motion.div 
              initial={{ opacity: 0, height: 0, marginBottom: 0 }} 
              animate={{ opacity: 1, height: 'auto', marginBottom: 16 }} 
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="bg-gold/20 border-2 border-gold-light text-gold-light p-3 text-[10px] font-black text-center uppercase tracking-widest shadow-glow-gold overflow-hidden"
            >
              {attackStatus}
            </motion.div>
          )}
        </AnimatePresence>

        {currentAttacks.map((atk) => (
          <div 
            key={atk.name} 
            className={`group cursor-pointer relative z-10 transition-all ${myTokens < atk.cost ? 'opacity-50 grayscale' : 'hover:scale-[1.02]'}`} 
            onClick={() => handleAttack(atk)}
          >
            <div className={`p-4 border-2 transition-all duration-300 ${myTokens < atk.cost ? 'border-gold/10 bg-black/20' : 'border-gold/30 bg-black/60 group-hover:border-gold-light shadow-lg'}`}>
              <div className="flex justify-between items-center mb-2 gap-2">
                <span className="text-[11px] font-black tracking-widest text-gold truncate">{atk.name}</span>
                <span className={`text-[9px] px-1.5 py-0.5 font-black flex-shrink-0 ${myTokens < atk.cost ? 'bg-gray-800 text-gray-500' : 'bg-gold-light text-black shadow-glow-gold'}`}>
                  {atk.cost} 🪙
                </span>
              </div>
              <p className="text-[9px] text-gold-light/70 font-bold leading-tight uppercase tracking-wider mb-3">{atk.desc}</p>
              <div className="h-1 bg-black/80 border border-gold/10 rounded-full overflow-hidden">
                {myTokens >= atk.cost && (
                  <motion.div 
                    className="h-full bg-gold/30" 
                    animate={{ x: ['-100%', '100%'] }} 
                    transition={{ repeat: Infinity, duration: 3, ease: 'linear' }} 
                  />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="p-6 bg-gold/5 border-t border-gold/10">
        <div className="flex justify-between items-center text-[10px] font-black text-gold/40">
          <span>SQUAD_SYSTEM</span>
          <span className="animate-pulse text-green-light">STABLE</span>
        </div>
      </div>
    </div>
  );
};

export default StrategicVectors;
