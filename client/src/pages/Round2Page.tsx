import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import PixelButton from '../components/ui/PixelButton';
import Editor from '@monaco-editor/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import VisualEffectsOverlay from '../components/VisualEffectsOverlay';
import RoundCompletionModal from '../components/RoundCompletionModal';
import StrategicVectors from '../components/StrategicVectors';


const Round2Page: React.FC = () => {
   const {
      playerId,
      playerName,
      teamName,
      teamScore,
      myTokens,
      bossHp,
      currentQuestion,
      battleFeed,
      hints,
      activeEffects,
      status,
      characterClass,
      fetchNextQuestion,
      submitAnswer
   } = useGameStore();

   const [code, setCode] = useState('');
   const [submitting, setSubmitting] = useState(false);
   const [feedback, setFeedback] = useState<{ isCorrect: boolean; message: string; multiplier?: number; points?: number } | null>(null);
   const [cooldown, setCooldown] = useState(0);

   const { role: urlRole } = useParams<{ role: string }>();
   const isMage = (characterClass || urlRole)?.toLowerCase() === 'mage';

   // ── Attack Effect Flags (each one is a DIFFERENT mechanic) ───
   const hasExecutionHalt = activeEffects.some(e => e.type === 'execution_halt');
   const hasMirrorLogic = activeEffects.some(e => e.type === 'mirror_logic');
   const hasMemoryWipe = activeEffects.some(e => e.type === 'memory_wipe');
   const hasPuzzleLock = activeEffects.some(e => e.type === 'puzzle_lock');

   // Only truly lock the player during a puzzle_lock. Other attacks let you TRY but mess with you.
   const isLocked = hasPuzzleLock;

   useEffect(() => {
      if (hasMemoryWipe) {
         setCode('');
      }
   }, [hasMemoryWipe]);

   const handleEditorMount = (editor: any) => {
      editor.onKeyDown((e: any) => {
         const effects = useGameStore.getState().activeEffects;

         // CURSED KEYMAP
         if (effects.some((eff: any) => eff.type === 'cursed_keymap' || eff.type === 'cursed_keymap_lite')) {
            if (Math.random() > 0.5 && e.keyCode >= 31 && e.keyCode <= 100) {
               e.preventDefault();
               e.stopPropagation();
            }
         }
      });
   };

   useEffect(() => {
      if (playerId && !currentQuestion) {
         fetchNextQuestion(playerId);
      }
   }, [playerId, currentQuestion, fetchNextQuestion]);

   useEffect(() => {
      if (currentQuestion?._id && playerId) {
         const draftKey = `draft_${playerId}_${currentQuestion._id}`;
         const savedDraft = localStorage.getItem(draftKey);

         if (savedDraft) {
            setCode(savedDraft);
         } else if (currentQuestion.starterCode) {
            setCode(currentQuestion.starterCode);
         }
      }
   }, [currentQuestion, playerId]);

   // Save draft whenever code changes
   useEffect(() => {
      if (currentQuestion?._id && playerId && code) {
         const draftKey = `draft_${playerId}_${currentQuestion._id}`;
         localStorage.setItem(draftKey, code);
      }
   }, [code, currentQuestion?._id, playerId]);

   const handleSubmit = async (userAnswer: string) => {
      if (!currentQuestion || submitting || isLocked || cooldown > 0) return;

      setSubmitting(true);
      setFeedback(null);

      try {
         const result = await submitAnswer(playerId!, currentQuestion._id, userAnswer);
         setFeedback(result);

         if (result.isCorrect) {
            setTimeout(() => {
               fetchNextQuestion(playerId!);
               setCode(currentQuestion.starterCode || '');
               setFeedback(null);
            }, 3000);
         } else {
            // Apply 10-second penalty cooldown for Warriors to prevent brute-forcing
            if (!isMage) {
               setCooldown(10);
               const interval = setInterval(() => {
                  setCooldown(prev => {
                     if (prev <= 1) {
                        clearInterval(interval);
                        return 0;
                     }
                     return prev - 1;
                  });
               }, 1000);
            }
         }
      } catch (err) {
         setFeedback({ isCorrect: false, message: 'System Override Failed' });
      } finally {
         setSubmitting(false);
      }
   };



   return (
      <div
         className={`min-h-screen flex flex-col items-center p-8 relative overflow-hidden ${hasExecutionHalt ? 'animate-flash-red animate-shake-intense' : ''} ${bossHp?.isDead ? 'animate-shake bg-crimson/20' : 'animate-float-bg'}`}
         style={{ backgroundImage: "url('/reveal-bg.png')", backgroundSize: 'cover', backgroundPosition: 'center' }}
      >

         {/* ATMOSPHERIC BACKGROUND OVERLAY */}
         <div className="absolute inset-0 bg-black/75 pointer-events-none z-0"></div>

         <div className="fixed inset-0 cyber-scanline opacity-10 pointer-events-none z-50" />

         <VisualEffectsOverlay />

         {/* STICKY HEADER - Maximum Visibility */}
         <header className="sticky top-0 w-full max-w-[1900px] h-20 border-b-2 border-gold/30 bg-black/60 backdrop-blur-md flex items-center justify-between px-10 z-50 shadow-2xl">
            <div className="flex items-center gap-8">
               <div className="relative">
                  <div className="absolute -inset-1 bg-gold/30 blur-sm"></div>
                  <div className="relative w-14 h-14 bg-black border-2 border-gold flex items-center justify-center text-3xl neon-glow-gold">
                     {isMage ? '📜' : '⚔️'}
                  </div>
               </div>
               <div>
                  <div className="flex items-center gap-3 mb-1">
                     <span className="text-xs tracking-[0.4em] text-gold/80 font-bold uppercase">{isMage ? 'Logic Core' : 'Tactical Support'}</span>
                     <div className="h-px w-8 bg-gold/40" />
                     <div className="flex gap-1 animate-pulse">
                        <span className="text-[10px] text-green-light font-bold tracking-widest uppercase">Encrypted</span>
                     </div>
                  </div>
                  <h1 className="text-2xl font-bold text-gold neon-text-gold tracking-widest uppercase">
                     {playerName || 'OPERATIVE'}
                     <span className="text-xs text-gold/40 ml-4 font-black tracking-[0.2em] animate-pulse">
                        [{teamName || 'UNREGISTERED SQUAD'}]
                     </span>
                  </h1>
               </div>
            </div>

            <div className="h-10 w-0.5 bg-gold/20" />

            {/* MONSTER GIGA-BAR IN HEADER */}
            <div className="flex-1 max-w-2xl flex flex-col gap-2 px-10">
               <div className="flex justify-between items-end">
                  <span className="text-[10px] font-black text-gold/60 uppercase tracking-[0.2em]">Monster Integrity</span>
                  <span className="text-[10px] font-black text-crimson animate-pulse uppercase tracking-[0.2em]">
                     {bossHp?.isDead ? 'NEUTRALIZED' : `Phase ${bossHp?.ragePhase || 0} Active`}
                  </span>
               </div>
               <div className="relative h-8 bg-black border-2 border-gold/30 p-1 overflow-hidden shadow-[0_0_20px_rgba(255,215,0,0.1)]">
                  <motion.div
                     initial={{ width: '100%' }}
                     animate={{ width: `${bossHp?.percentage ?? 100}%` }}
                     className={`h-full bg-gradient-to-r ${bossHp?.ragePhase === 3 ? 'from-crimson-900 to-crimson-500' : 'from-gold/40 to-gold'} shadow-glow-gold transition-colors duration-500`}
                  />
                  {/* Phase Markers */}
                  {[25, 50, 70].map(mark => (
                     <div
                        key={mark}
                        className="absolute top-0 bottom-0 w-0.5 bg-white/20 z-10"
                        style={{ left: `${mark}%` }}
                     >
                        <span className="absolute bottom-full left-1/2 -translate-x-1/2 text-[8px] font-bold text-white/40 mb-1">{mark}%</span>
                     </div>
                  ))}
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-white mix-blend-difference uppercase tracking-[0.3em]">
                     TITAN VITALITY: {Math.round(bossHp?.percentage ?? 100)}%
                  </span>
               </div>
            </div>

            <div className="h-10 w-0.5 bg-gold/20" />

            {/* PERSONAL VITALS IN HEADER */}
            <div className="flex items-center gap-10 px-6">
               {/* Hearts */}
               <div className="flex items-center gap-2">
                  {[...Array(5)].map((_, i) => {
                     const heartVal = (useGameStore.getState().hearts || 5) - i;
                     let heartIcon = '❤️';
                     if (heartVal <= 0) heartIcon = '🖤';
                     else if (heartVal < 1) heartIcon = '💔';

                     return (
                        <motion.span
                           key={i}
                           animate={heartVal < 1 && heartVal > 0 ? { scale: [1, 1.2, 1] } : {}}
                           transition={{ repeat: Infinity, duration: 0.8 }}
                           className="text-2xl drop-shadow-[0_0_8px_rgba(255,0,0,0.5)]"
                        >
                           {heartIcon}
                        </motion.span>
                     );
                  })}
               </div>

               {/* Energy Meter */}
               <div className="flex flex-col gap-1 w-32">
                  <div className="flex justify-between text-[8px] font-black text-gold/60 uppercase">
                     <span>Energy</span>
                     <span>{useGameStore.getState().energy || 50}%</span>
                  </div>
                  <div className="h-2 bg-black border border-gold/20 p-0.5">
                     <motion.div
                        animate={{ width: `${useGameStore.getState().energy || 50}%` }}
                        className="h-full bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.5)]"
                     />
                  </div>
               </div>
            </div>

            <div className="h-10 w-0.5 bg-gold/20" />
            <div className="flex items-center gap-6">
               <div className="bg-gold/10 border-2 border-gold/40 px-6 py-2 flex items-center gap-4">
                  <span className="text-xl">🪙</span>
                  <span className="text-2xl font-bold text-gold-light">{myTokens || 0}</span>
               </div>
               <div className="bg-crimson/20 border-2 border-crimson/50 px-6 py-2 flex items-center gap-4">
                  <div className="w-2.5 h-2.5 rounded-full bg-crimson animate-pulse" />
                  <span className="text-2xl font-mono text-crimson-light">24:59</span>
               </div>
            </div>
         </header>

         {/* BALANCED LAYOUT: High-Contrast Grid */}
         <main className={`flex-1 p-8 grid grid-cols-12 gap-10 relative z-10 w-full max-w-[1920px] mx-auto transition-all duration-300
            ${hasExecutionHalt ? 'animate-shake-intense filter hue-rotate-90' : ''}
            ${hasMirrorLogic ? '-scale-x-100' : ''}
         `}>

            {/* LEFT SIDEBAR: DIAGNOSTICS */}
            <div className="col-span-12 xl:col-span-2 flex flex-col gap-6 xl:gap-8">
               <div className="cyber-panel border-2 border-gold/40">
                  <div className="terminal-header py-4 px-6 text-sm font-black bg-gold/10 uppercase tracking-widest">
                     <span>Personal_HUD</span>
                  </div>
                  <div className="p-8 space-y-4">
                     <div className="flex justify-between text-xs font-black text-gold/60">
                        <span>ROLE</span>
                        <span className="text-gold">{(characterClass || urlRole)?.toUpperCase()}</span>
                     </div>
                     <div className="flex justify-between text-xs font-black text-gold/60">
                        <span>STATUS</span>
                        <span className={isLocked ? 'text-crimson animate-pulse' : 'text-green-light'}>{isLocked ? 'COMPROMISED' : 'NOMINAL'}</span>
                     </div>
                     <div className="pt-4 border-t border-gold/10">
                        <p className="text-[10px] font-black text-gold/40 uppercase mb-2">Team Score</p>
                        <p className="text-3xl font-black text-gold-light">{teamScore || 0}</p>
                     </div>
                  </div>
               </div>

               <div className="cyber-panel border-2 border-gold/20 h-[450px] flex flex-col">
                  <div className="terminal-header py-4 px-6 text-xs font-black bg-gold/10 shrink-0">
                     <span>LIVE_DATA_STREAM</span>
                  </div>
                  <div className="flex-1 p-6 font-mono text-[15px] overflow-y-auto space-y-6 custom-scrollbar">
                     {battleFeed.length === 0 ? (
                        <div className="text-gold/40 italic text-center py-20 uppercase tracking-widest text-xs font-bold">Scanning Frequencies...</div>
                     ) : (
                        battleFeed.slice(-20).map((msg, i) => (
                           <motion.div
                              initial={{ opacity: 0, x: -5 }}
                              animate={{ opacity: 1, x: 0 }}
                              key={i}
                              className="border-l-4 border-gold/20 pl-5 py-2"
                           >
                              <span className="text-gold/40 text-[11px] block mb-1 font-bold">[{msg.time || new Date().toLocaleTimeString()}]</span>
                              <span className={msg.type === 'damage' ? 'text-green-light font-black text-base' : 'text-gold/90 text-base font-bold'}>{msg.message}</span>
                           </motion.div>
                        ))
                     )}
                  </div>
               </div>
            </div>

            {/* CENTER COLUMN: MAIN ACTION AREA */}
            <div className="col-span-12 xl:col-span-8 flex flex-col gap-6 xl:gap-10">
               <div className="cyber-panel border-4 border-gold/50 flex-1 relative bg-black/90 shadow-[0_0_80px_rgba(244,211,136,0.1)] flex flex-col">
                  {/* Header / Objective */}
                  <div className="p-12 border-b-2 border-gold/30 bg-gold/5 relative overflow-hidden">
                     <div className="absolute top-0 right-0 p-10 opacity-5 text-[12rem] font-black italic select-none">DATA</div>
                     <div className="flex items-center gap-6 mb-8">
                        <div className="w-6 h-6 bg-gold animate-pulse neon-glow-gold shadow-glow-gold" />
                        <h3 className="text-lg tracking-[0.6em] text-gold-light font-black uppercase">{isMage ? 'Active Mission' : 'Tactical Objective'}</h3>
                     </div>
                     <h2 className="text-6xl font-black text-gold-light mb-10 tracking-tighter neon-text-gold uppercase leading-none">
                        {currentQuestion?.title || 'SYNCHRONIZING...'}
                     </h2>
                     <div className="bg-black/80 border-2 border-gold/20 p-10 shadow-2xl">
                        <p className="text-gold-light text-2xl leading-relaxed font-body border-l-8 border-gold/40 pl-10">
                           {currentQuestion?.prompt || 'System check complete. Establishing secure tunnel to boss core. Please wait for payload data...'}
                        </p>
                     </div>
                  </div>

                  {/* Content Area */}
                  <div className="flex-1 p-6 xl:p-10 flex flex-col gap-4 xl:gap-8 min-h-[400px]">

                     {/* TOP: ACTION AREA */}
                     <div className="flex-[2] flex flex-col min-h-0 min-w-0">
                        {isMage ? (
                           /* Code Editor */
                           <div className={`flex-1 flex flex-col border-4 border-gold/30 bg-black overflow-hidden shadow-inner ${hasExecutionHalt ? 'animate-shake-intense border-crimson' : ''}`}>
                              <div className="h-16 bg-black border-b-2 border-gold/20 flex items-center px-10 justify-between">
                                 <div className="flex gap-6">
                                    <div className="w-5 h-5 rounded-full bg-crimson/70" />
                                    <div className="w-5 h-5 rounded-full bg-gold/70" />
                                    <div className="w-5 h-5 rounded-full bg-green/70" />
                                 </div>
                                 <span className="text-sm text-gold/60 font-mono tracking-widest font-black uppercase">Payload_Script_v1.0</span>
                              </div>
                              <div className="flex-1 min-h-[300px]">
                                 <Editor
                                    height="100%"
                                    language={currentQuestion?.category === 'javascript' ? 'javascript' : 'python'}
                                    theme="vs-dark"
                                    value={code}
                                    onMount={handleEditorMount}
                                    onChange={(val) => setCode(val || '')}
                                    options={{
                                       fontSize: 24,
                                       fontFamily: 'JetBrains Mono',
                                       minimap: { enabled: false },
                                       readOnly: isLocked,
                                       scrollBeyondLastLine: false,
                                       padding: { top: 40 },
                                       lineNumbers: 'on',
                                       renderLineHighlight: 'all',
                                       cursorBlinking: 'expand',
                                       lineHeight: 2.0,
                                       quickSuggestions: true,
                                       suggestOnTriggerCharacters: true
                                    }}
                                 />
                              </div>
                           </div>
                        ) : (
                           /* Support Puzzle / MCQ UI */
                           <div className="flex-1 flex flex-col items-center justify-center gap-8 border-4 border-gold/30 bg-black/60 shadow-inner p-10 relative">
                              <div className="absolute top-0 left-1/2 -translate-x-1/2 -mt-4 bg-gold px-6 py-1 text-black font-black tracking-widest text-sm">DECRYPTION TERMINAL</div>
                              <div className="w-full text-center mb-6 mt-4">
                                 <p className="text-gold-light text-3xl leading-relaxed font-bold">{currentQuestion?.prompt}</p>
                              </div>

                              <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 auto-rows-fr">
                                 {['A', 'B', 'C', 'D'].map((opt) => {
                                    const optionKey = `option${opt}` as keyof typeof currentQuestion;
                                    const optionText = currentQuestion?.[optionKey] as string;
                                    if (!optionText) return null;

                                    return (
                                       <button
                                          key={opt}
                                          disabled={submitting || isLocked || cooldown > 0}
                                          onClick={() => handleSubmit(opt)}
                                          className={`group relative transition-all active:scale-95 z-20 overflow-hidden min-h-[120px] ${isLocked || cooldown > 0 ? 'opacity-50 cursor-not-allowed border-crimson' : ''}`}
                                       >
                                          <div className={`absolute inset-0 border-4 transition-all duration-300 ${cooldown > 0 ? 'bg-crimson/10 border-crimson/50' : 'bg-gold/10 border-gold/30 group-hover:bg-gold/20 group-hover:border-gold-light'}`} />
                                          <div className={`absolute left-0 top-0 w-4 h-full transition-all ${cooldown > 0 ? 'bg-crimson/40' : 'bg-gold/40 group-hover:bg-gold'}`} />
                                          <div className="relative p-6 flex gap-6 items-center h-full">
                                             <span className={`text-5xl font-black transition-colors ${cooldown > 0 ? 'text-crimson/20' : 'text-gold/20 group-hover:text-gold-light'}`}>{opt}</span>
                                             <span className={`text-xl font-black transition-colors text-left leading-tight ${cooldown > 0 ? 'text-crimson' : 'text-gold-light group-hover:text-white'}`}>{optionText}</span>
                                          </div>
                                       </button>
                                    );
                                 })}
                              </div>
                           </div>
                        )}
                     </div>

                     {/* BOTTOM: OUTPUT & INTEL */}
                     <div className="flex-[1] flex gap-4 xl:gap-8 min-h-[250px]">

                        {/* EXECUTION OUTPUT PANEL */}
                        <div className="flex-1 border-2 border-gold/30 bg-black/90 flex flex-col shadow-inner">
                           <div className="p-3 xl:p-4 bg-gold/10 border-b-2 border-gold/30 text-[10px] xl:text-xs font-black tracking-widest text-gold uppercase text-center">
                              EXECUTION_OUTPUT
                           </div>
                           <div className="flex-1 overflow-y-auto p-4 xl:p-6 font-mono text-xs xl:text-sm text-gold-light/80 space-y-3">
                              <p className="opacity-50">{'>'} SYSTEM INITIALIZED</p>
                              <p className="opacity-50">{'>'} AWAITING PAYLOAD DEPLOYMENT...</p>
                              {submitting && <p className="animate-pulse text-gold">{'>'} PROCESSING SCRIPT...</p>}
                              {cooldown > 0 && <p className="animate-pulse text-crimson-light font-bold">{'>'} INVALID ANSWER. SYSTEM LOCKED FOR {cooldown} SECONDS...</p>}
                              <div className="flex flex-col gap-2">
                                 <p className="opacity-50 text-[10px] tracking-widest border-b border-gold/10 pb-1">TERMINAL_OUTPUT</p>
                                 {feedback && !cooldown && (
                                    <div className={`mt-2 p-3 border-l-4 ${feedback.isCorrect ? 'bg-green/10 border-green text-green-light' : 'bg-crimson/10 border-crimson text-crimson-light'}`}>
                                       <pre className="whitespace-pre-wrap font-mono text-[10px] xl:text-xs leading-relaxed selection:bg-gold/30">
                                          {feedback.message}
                                       </pre>
                                    </div>
                                 )}
                              </div>
                           </div>
                        </div>

                        {/* HINTS PANEL (Mage/Dominant only - Mage needs hints to code) */}
                        {isMage && (
                           <div className={`flex-1 border-2 border-gold/30 bg-black/80 flex flex-col shadow-inner ${isLocked ? 'grayscale opacity-50' : ''}`}>
                              <div className="p-3 xl:p-4 bg-gold/10 border-b-2 border-gold/30 text-[10px] xl:text-xs font-black tracking-widest text-gold uppercase text-center">
                                 UNLOCKED_INTEL
                              </div>
                              <div className="flex-1 overflow-y-auto p-4 xl:p-6 space-y-4">
                                 {hints.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center opacity-30 gap-4">
                                       <span className="text-4xl">🔒</span>
                                       <p className="text-[10px] font-bold uppercase tracking-widest">Support must solve puzzles to reveal data</p>
                                    </div>
                                 ) : (
                                    hints.map((hint, idx) => (
                                       <motion.div
                                          initial={{ opacity: 0, x: 20 }}
                                          animate={{ opacity: 1, x: 0 }}
                                          key={idx}
                                          className={`p-4 border-2 ${hint.isFalse ? 'border-crimson/40 bg-crimson/5' : 'border-gold/40 bg-gold/5'} relative overflow-hidden`}
                                       >
                                          <div className="text-[10px] font-black text-gold/60 mb-2 uppercase tracking-tighter">[{hint.category}]</div>
                                          <p className="text-sm font-bold text-gold-light leading-snug">{hint.text}</p>
                                          {hint.isFalse && <div className="absolute top-0 right-0 bg-crimson text-[8px] px-2 font-black">FALSE_DATA</div>}
                                       </motion.div>
                                    ))
                                 )}
                              </div>
                           </div>
                        )}
                     </div>
                  </div>

                  {/* Footer */}
                  <div className="h-36 bg-black border-t-4 border-gold/30 px-12 flex items-center justify-between gap-12">
                     <div className="flex-1 h-20 bg-gold/5 border-2 border-gold/30 flex items-center px-12 relative overflow-hidden">
                        <AnimatePresence mode="wait">
                           {feedback ? (
                              <motion.div
                                 initial={{ opacity: 0, y: 15 }}
                                 animate={{ opacity: 1, y: 0 }}
                                 exit={{ opacity: 0, y: -15 }}
                                 className={`flex items-center gap-10 ${feedback.isCorrect ? 'text-green-light font-black' : 'text-crimson-light'}`}
                              >
                                 <span className="text-5xl">{feedback.isCorrect ? '✓' : '⚠'}</span>
                                 <div className="flex flex-col">
                                    <span className="text-2xl font-mono tracking-[0.2em] uppercase truncate max-w-2xl">{feedback.isCorrect ? feedback.message : 'EXECUTION FAILED - CHECK TERMINAL LOGS'}</span>
                                    {feedback.isCorrect && feedback.multiplier && (
                                       <span className="text-xs text-gold tracking-widest font-black">SPEED MULTIPLIER: x{feedback.multiplier} (+{feedback.points} PTS)</span>
                                    )}
                                 </div>
                              </motion.div>
                           ) : (
                              <motion.div
                                 animate={{ opacity: [0.4, 0.8, 0.4] }}
                                 transition={{ repeat: Infinity, duration: 3 }}
                                 className="text-base text-gold/50 font-mono tracking-[0.5em] uppercase font-black"
                              >
                                 {isLocked ? 'SYSTEM_LOCKED // OVERRIDE REQUIRED' : (isMage ? 'Link Established // Ready for Solution' : 'Data Buffer Ready // Awaiting Input')}
                              </motion.div>
                           )}
                        </AnimatePresence>
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gold/10 to-transparent animate-shimmer pointer-events-none" />
                     </div>

                     {isMage && (
                        <PixelButton
                           className="h-20 px-24 text-3xl neon-glow-gold !bg-gold-light !text-black border-none z-20 shadow-glow-gold"
                           variant="primary"
                           disabled={submitting || !code || isLocked}
                           onClick={() => handleSubmit(code)}
                        >
                           {submitting ? 'SOLVING...' : (isLocked ? 'LOCKED' : 'SUBMIT_SOLUTION')}
                        </PixelButton>
                     )}
                  </div>
               </div>
            </div>

            {/* RIGHT SIDEBAR: ARSENAL */}
            <div className="col-span-12 xl:col-span-2 flex flex-col gap-10">
               <StrategicVectors />
               
               <div className="cyber-panel border-2 border-gold/20 p-10 text-center bg-gold/10 flex flex-col items-center justify-center gap-8 shadow-inner">
                  <div className="text-8xl opacity-40 grayscale hover:scale-110 transition-transform duration-700">📡</div>
                  <div className="w-full">
                     <h4 className="text-gold-light text-sm tracking-[0.5em] mb-4 font-black uppercase">Neural Link</h4>
                     <div className="font-mono text-xs text-gold/60 uppercase tracking-widest space-y-4">
                        <div className="flex justify-between gap-10 pb-3 border-b border-gold/10 font-bold"><span>STATUS</span> <span className="text-green-light">ONLINE</span></div>
                        <div className="flex justify-between gap-10 pb-3 border-b border-gold/10 font-bold"><span>TUNNEL</span> <span className="text-gold-light/80">AES-256</span></div>
                        <div className="flex justify-between gap-10 font-bold"><span>LATENCY</span> <span className="text-gold-light/80">12MS</span></div>
                     </div>
                  </div>
               </div>

               <PixelButton
                  className="w-full py-10 text-3xl neon-glow-gold !bg-gold-light !text-black border-none z-20 shadow-glow-gold"
                  variant="primary"
               >
                  DEPLOY DEFENSE
               </PixelButton>
            </div>
         </main>

         <RoundCompletionModal
            isOpen={status === 'r2_ended' || !!bossHp?.isDead}
            title={bossHp?.isDead || status === 'r2_ended' ? "TITAN NEUTRALIZED" : "OPERATION TERMINATED"}
            message={bossHp?.isDead || status === 'r2_ended' ? "CONGRATULATIONS! THE BOSS HAS BEEN DEFEATED. WELL DONE OPERATIVES." : "OPERATION COMPLETE."}
            score={teamScore}
            tokens={myTokens}
            type={(bossHp?.isDead || status === 'r2_ended') ? 'success' : 'timeup'}
         />
      </div>
   );
};

export default Round2Page;
