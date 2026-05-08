import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, Zap, Activity, ChevronRight,
  Brain, ShieldCheck,
  Fingerprint, Lock, BarChart3
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';

const RevealPage: React.FC = () => {
   const { characterClass: storeClass, playerName: storeName, teamName, playerId, teamId: storeTeamId, teams, battleFeed, status } = useGameStore();
   const { teamId: urlTeamId } = useParams();
   const effectiveTeamId = storeTeamId || urlTeamId;

   const [stage, setStage] = useState(-1);
   const [introStep, setIntroStep] = useState(0);
   const sequenceStarted = React.useRef(false);
   const navigate = useNavigate();

   const myTeam = teams.find(t => t._id === effectiveTeamId || t.id === effectiveTeamId);
   const teammates = myTeam?.players || [];
   const me = teammates.find((p: any) => p._id === playerId || p.id === playerId || p.name === storeName);

   const effectiveClass = storeClass || me?.characterClass;
   const isMage = effectiveClass === 'Mage';
   const effectiveName = storeName || me?.name || "PLAYER";

   const introLines = [
      "> INITIALIZING NEURAL UPLINK...",
      "> SCANNING BIOMETRIC SIGNATURE: " + (effectiveName?.toUpperCase() || "UNKNOWN_USER"),
      "> ALERT: MULTIPLE DECRYPTED PACKETS DETECTED.",
      "> ANALYZING COMBAT DATA FROM PREVIOUS TRIALS...",
      "> WARNING: SYSTEM CORRUPTION DETECTED IN SECTOR 7.",
      "> CALCULATING OPTIMAL COMBAT ARCHETYPE...",
      "> ARCHETYPE STABILIZED. DEPLOYING UNIT..."
   ];

   useEffect(() => {
      if (stage === -1) {
         if (introStep < introLines.length) {
            const timer = setTimeout(() => {
               setIntroStep(prev => prev + 1);
            }, 800);
            return () => clearTimeout(timer);
         } else {
            const timer = setTimeout(() => {
               setStage(0);
            }, 600);
            return () => clearTimeout(timer);
         }
      }
   }, [stage, introStep]);

   useEffect(() => {
      if (stage === 0 && !sequenceStarted.current) {
         sequenceStarted.current = true;
         setTimeout(() => setStage(1), 600);
         setTimeout(() => setStage(2), 2000);
         setTimeout(() => setStage(3), 3500);
      }
   }, [stage]);

   useEffect(() => {
      if (status && status.startsWith('r2')) {
         navigate(`/game/r2/${effectiveTeamId}/${effectiveClass?.toLowerCase() || 'mage'}`);
      } else if (status === 'r1b_active' || status === 'r1b_ended') {
         navigate(`/game/r1b/${effectiveTeamId}/${effectiveClass?.toLowerCase() || 'mage'}`);
      }
   }, [status, navigate, effectiveTeamId, effectiveClass]);

   return (
      <div className="h-screen w-screen bg-[#050505] text-gold-light font-primary overflow-hidden flex items-center justify-center relative selection:bg-gold selection:text-black">
         <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(234,179,8,0.03)_0%,transparent_70%)]"></div>

         <AnimatePresence mode="wait">
            {stage === -1 ? (
               <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="z-10 flex flex-col items-center justify-center gap-12 max-w-2xl w-full px-10">
                  <div className="w-full h-px bg-white/10 relative overflow-hidden">
                     <motion.div className="absolute inset-y-0 left-0 bg-gold shadow-glow-gold" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 6, ease: "linear" }} />
                  </div>

                  <div className="space-y-3 w-full font-mono text-[10px] tracking-[0.2em] uppercase">
                     {introLines.slice(0, introStep + 1).map((line, idx) => (
                        <motion.p key={idx} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className={idx === introStep ? 'text-gold' : 'text-white/20'}>
                           {line}
                        </motion.p>
                     ))}
                  </div>
               </motion.div>
            ) : (
               <motion.div key="main" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="z-10 w-full max-w-7xl h-[85vh] flex flex-col gap-8 px-10">
                  {/* CODEX HEADER */}
                  <div className="flex justify-center">
                     <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="px-10 py-3 bg-gold/5 border border-gold/20 rounded-2xl backdrop-blur-md relative overflow-hidden group">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-gold shadow-glow-gold" />
                        <h1 className="text-sm font-black tracking-[0.5em] text-white uppercase flex items-center gap-6">
                           <Fingerprint className="w-4 h-4 text-gold/40" />
                           CHARACTER_CODEX: <span className="text-gold">{effectiveClass?.toUpperCase() || 'UNKNOWN'}</span>
                           <span className="text-[10px] text-white/20 font-black tracking-widest uppercase">[{teamName || 'UNREGISTERED'}]</span>
                        </h1>
                     </motion.div>
                  </div>

                  {stage >= 2 && (
                     <div className="flex-1 flex gap-8 min-h-0">
                        {/* PRIMARY DOSSIER */}
                        <div className="flex-1 bg-white/5 border border-white/10 rounded-[2.5rem] p-10 flex flex-col gap-10 shadow-2xl relative overflow-hidden">
                           <div className="absolute -top-20 -right-20 opacity-[0.02] text-[15rem] font-black italic select-none uppercase">{effectiveClass}</div>
                           
                           <div className="flex gap-12 flex-1">
                              {/* ASSET VISUALIZER */}
                              <div className="flex flex-col gap-6 w-72">
                                 <div className="aspect-square bg-black border border-white/10 rounded-3xl relative overflow-hidden flex items-center justify-center group shadow-2xl shadow-gold/5">
                                    <div className="absolute inset-0 opacity-20 animate-pulse bg-[radial-gradient(circle_at_center,rgba(234,179,8,0.2)_0%,transparent_70%)]"></div>
                                    <div className="absolute top-4 left-4 flex gap-2">
                                       <div className="w-1.5 h-1.5 rounded-full bg-gold animate-ping" />
                                       <span className="text-[8px] font-black text-gold uppercase tracking-widest">Live_Render</span>
                                    </div>
                                    
                                    <div className={`w-48 h-48 relative z-20 ${isMage ? 'sprite-mage' : 'sprite-warrior'} grayscale hover:grayscale-0 transition-all duration-700 scale-125`}></div>
                                    
                                    <div className="absolute bottom-4 right-4 text-[8px] font-mono text-white/20 uppercase tracking-tighter">REF: {me?._id?.slice(-6) || 'SYS_01'}</div>
                                 </div>

                                 <div className="bg-black/40 border border-white/5 rounded-2xl p-5 space-y-4">
                                    <div className="flex items-center justify-between">
                                       <span className="text-[9px] font-black text-white/20 uppercase tracking-widest">Squad_Sync</span>
                                       <Activity className="w-3 h-3 text-gold/20" />
                                    </div>
                                    <div className="flex gap-3">
                                       {teammates.map((p: any, idx: number) => (
                                          <div key={idx} className={`w-10 h-10 border rounded-xl flex items-center justify-center text-[10px] font-black transition-all ${p.name === effectiveName ? 'border-gold bg-gold text-black shadow-glow-gold/20' : 'border-white/10 bg-white/5 text-white/40'}`}>
                                             {p.name.charAt(0).toUpperCase()}
                                          </div>
                                       ))}
                                    </div>
                                 </div>
                              </div>

                              {/* ATTRIBUTES & LORE */}
                              <div className="flex-1 flex flex-col gap-8">
                                 <div className="space-y-4">
                                    <div className="flex items-center gap-4">
                                       <h2 className="text-3xl font-black text-white tracking-tighter uppercase italic">{isMage ? 'THE_OVERRIDER' : 'THE_EXECUTOR'}</h2>
                                       <div className="px-3 py-1 bg-white/5 border border-white/10 rounded text-[8px] font-black text-gold/40 uppercase tracking-widest">CL: TACTICAL_ASSET</div>
                                    </div>
                                    <p className="text-xs leading-relaxed text-white/40 italic max-w-xl border-l-2 border-gold/20 pl-6 py-1">
                                       {isMage
                                          ? "A neural architect specialized in real-time bytecode manipulation. Primary focus: logic-gate destabilization and secondary protocol shielding."
                                          : "Heavy-duty enforcer forged in the sub-sectors of the Iron City. Designed for extreme logic-node purging and hardware-level enforcement."}
                                    </p>
                                 </div>

                                 <div className="grid grid-cols-1 gap-6 max-w-md">
                                    {[
                                       { label: 'SYNAPTIC_CAP', val: isMage ? 85 : 45, icon: Brain },
                                       { label: 'KINETIC_OUTPUT', val: isMage ? 40 : 90, icon: Zap },
                                       { label: 'BUFFER_SHIELD', val: isMage ? 70 : 60, icon: Shield },
                                       { label: 'LATENCY_SHARP', val: isMage ? 95 : 55, icon: Activity },
                                    ].map(stat => (
                                       <div key={stat.label} className="space-y-2">
                                          <div className="flex justify-between items-center text-[8px] font-black uppercase tracking-[0.2em]">
                                             <span className="flex items-center gap-2 text-white/40"><stat.icon className="w-3 h-3 text-gold/20" /> {stat.label}</span>
                                             <span className="text-gold">{stat.val}%</span>
                                          </div>
                                          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                                             <motion.div initial={{ width: 0 }} animate={{ width: `${stat.val}%` }} transition={{ duration: 1.5, ease: "easeOut" }} className="h-full bg-gold shadow-glow-gold/40" />
                                          </div>
                                       </div>
                                    ))}
                                 </div>

                                 <div className="mt-auto bg-gold/5 border border-gold/20 p-6 rounded-3xl flex items-center gap-6 group hover:bg-gold/10 transition-all">
                                    <div className="w-14 h-14 bg-gold/10 rounded-2xl flex items-center justify-center">
                                       <ShieldCheck className="w-8 h-8 text-gold animate-pulse shadow-glow-gold" />
                                    </div>
                                    <div>
                                       <p className="text-[9px] font-black text-gold/40 uppercase tracking-[0.3em] mb-1">ULTIMATE_PROTOCOL</p>
                                       <p className="text-lg font-black text-white italic uppercase tracking-tighter">{isMage ? 'STATIC_DECONSTRUCTION' : 'HEAVY_LOGIC_BURST'}</p>
                                    </div>
                                    <ChevronRight className="w-6 h-6 text-white/10 ml-auto group-hover:text-gold group-hover:translate-x-1 transition-all" />
                                 </div>
                              </div>
                           </div>
                        </div>

                        {/* TACTICAL OVERLAY PANEL */}
                        <div className="w-80 flex flex-col gap-6">
                           <div className="bg-white/5 border border-white/10 rounded-[2rem] p-6 space-y-6">
                              <div className="flex items-center gap-3">
                                 <BarChart3 className="w-4 h-4 text-gold/40" />
                                 <span className="text-[9px] font-black text-gold/40 uppercase tracking-widest">Global_Standing</span>
                              </div>
                              <div className="space-y-4">
                                 <div className="flex justify-between items-end">
                                    <span className="text-[10px] font-bold text-white/40 uppercase">Percentile</span>
                                    <span className="text-2xl font-black text-white italic tracking-tighter">94.2%</span>
                                 </div>
                                 <div className="h-px bg-white/5" />
                                 <div className="flex justify-between items-end">
                                    <span className="text-[10px] font-bold text-white/40 uppercase">Threat_Level</span>
                                    <span className="text-lg font-black text-gold uppercase italic tracking-tighter">CRITICAL</span>
                                 </div>
                              </div>
                           </div>

                           <div className="flex-1 bg-white/5 border border-white/10 rounded-[2.5rem] p-6 flex flex-col overflow-hidden">
                              <div className="flex items-center justify-between mb-6">
                                 <span className="text-[9px] font-black text-gold/40 uppercase tracking-widest">Neural_Activity</span>
                                 <Activity className="w-3.5 h-3.5 text-gold/20" />
                              </div>
                              <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-hide">
                                 {battleFeed.slice(0, 10).map((log, i) => (
                                    <div key={i} className="text-[9px] font-bold text-white/40 leading-tight border-l border-gold/20 pl-4 py-1">
                                       <span className="text-gold/20 uppercase mr-2 italic">{log.time || '13:00'}</span> {log.message}
                                    </div>
                                 ))}
                                 <div className="text-[9px] font-bold text-white/60 leading-tight border-l border-gold pl-4 py-1 bg-gold/5 animate-pulse">
                                    <span className="text-gold uppercase mr-2 italic">LIVE</span> NEW_PROTOCOL_INITIATED: ROUND_2_PENDING
                                 </div>
                              </div>
                           </div>
                        </div>
                     </div>
                  )}

                  {/* BOTTOM DEPLOYMENT STATUS */}
                  {stage >= 3 && (
                     <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex justify-center">
                        <div className="px-12 py-4 bg-gold/10 border border-gold/30 rounded-full flex items-center gap-6 shadow-glow-gold/10">
                           <div className="w-2 h-2 bg-gold animate-ping rounded-full" />
                           <span className="text-[10px] font-black text-gold uppercase tracking-[0.5em] italic">Awaiting_Final_Authorization_From_Command...</span>
                           <div className="h-6 w-px bg-gold/20" />
                           <Lock className="w-3.5 h-3.5 text-gold/40" />
                        </div>
                     </motion.div>
                  )}
               </motion.div>
            )}
         </AnimatePresence>
      </div>
   );
};

export default RevealPage;
