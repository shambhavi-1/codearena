import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import PixelButton from '../components/ui/PixelButton';
import Editor from '@monaco-editor/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import VisualEffectsOverlay from '../components/VisualEffectsOverlay';
import RoundCompletionModal from '../components/RoundCompletionModal';
import StrategicVectors from '../components/StrategicVectors';




const Round3Page: React.FC = () => {
  const {
    playerId, playerName, teamName, teamScore, myTokens, myScore, r3Score,
    battleFeed, characterClass, activeEffects, logicBroadcast,
    submitAnswer, status, roundTimer, socket
  } = useGameStore();

  const [challenge, setChallenge] = useState<any>(null);
  const [sideMcq, setSideMcq] = useState<any>(null);
  const [code, setCode] = useState('// Write your logic here...');
  const [warriorAnswer, setWarriorAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [mcqSubmitting, setMcqSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; message: string; multiplier?: number; points?: number } | null>(null);
  const [mcqFeedback, setMcqFeedback] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [showTable, setShowTable] = useState(false);
  const [mageHasBroadcast, setMageHasBroadcast] = useState(false);
  const [broadcastOutput, setBroadcastOutput] = useState<string | null>(null);

  const { role } = useParams<{ role?: string }>();
  const effectiveRole = role || characterClass?.toLowerCase() || 'warrior';
  const isMage = effectiveRole === 'mage';

  const hasExecutionHalt = activeEffects.some(e => e.type === 'execution_halt');
  const hasMirrorLogic = activeEffects.some(e => e.type === 'mirror_logic');
  const hasMemoryWipe = activeEffects.some(e => e.type === 'memory_wipe');

  const isLocked = activeEffects.some(e =>
    e.type === 'puzzle_lock' // puzzle_lock actually locks the current puzzle
  );

  const loadChallenge = useCallback(async () => {
    if (!playerId) return;
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    try {
      const res = await fetch(`${apiUrl}/api/questions/next?playerId=${playerId}`);
      const data = await res.json();
      if (data.success && data.data) {
        if (data.data.questionType === 'mcq') {
          setSideMcq(data.data);
        } else {
          setChallenge(data.data);
          setCode(data.data.starterCode || '// Write your logic here...');
          setWarriorAnswer('');
          setFeedback(null);
        }
      }
    } catch { console.error('Failed to fetch R3 challenge'); }
  }, [playerId]);

  const loadSideMcq = useCallback(async () => {
     if (isMage || !playerId) return;
     const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
     try {
       const res = await fetch(`${apiUrl}/api/questions/next?playerId=${playerId}`);
       const data = await res.json();
       if (data.success && data.data && data.data.questionType === 'mcq') {
         setSideMcq(data.data);
         setMcqFeedback(null);
       }
     } catch { console.error('Failed to fetch side MCQ'); }
  }, [playerId, isMage]);

  useEffect(() => { 
    loadChallenge(); 
    if (!isMage) loadSideMcq();

    if (!socket) return;

    const handleTrialPassed = () => {
       setTimeout(() => {
          loadChallenge();
       }, 2500);
    };

    socket.on('trial:passed', handleTrialPassed);

    return () => {
       socket.off('trial:passed', handleTrialPassed);
    };
  }, [loadChallenge, loadSideMcq, isMage, socket]);

  // Unlock warrior when mage broadcasts
  useEffect(() => {
    if (isMage) return;
    if (logicBroadcast) {
      setMageHasBroadcast(true);
      setBroadcastOutput(
        typeof logicBroadcast.output === 'string'
          ? logicBroadcast.output
          : JSON.stringify(logicBroadcast.output || '')
      );
    }
  }, [logicBroadcast, isMage]);

  useEffect(() => {
    if (!isMage) { setMageHasBroadcast(false); setBroadcastOutput(null); setWarriorAnswer(''); }
  }, [challenge?._id, isMage]);

  useEffect(() => {
    if (hasMemoryWipe) {
      setCode('');
      setWarriorAnswer('');
    }
  }, [hasMemoryWipe]);

  const handleSubmit = async (answerVal?: string, isMcq: boolean = false) => {
    const qId = isMcq ? sideMcq?._id : challenge?._id;
    if (!qId || submitting || mcqSubmitting || isLocked || (isMcq ? false : cooldown > 0)) return;
    
    const userAnswer = isMcq ? (answerVal || '') : (isMage ? code : (answerVal || warriorAnswer));
    if (!userAnswer) return;

    if (isMcq) setMcqSubmitting(true);
    else { setSubmitting(true); setFeedback(null); }

    try {
      const result = await submitAnswer(playerId!, qId, userAnswer);
      
      if (isMcq) {
        if (result.isCorrect) {
          setMcqFeedback('DECRYPTED! +20 TOKENS');
          setTimeout(loadSideMcq, 1500);
        } else {
          setMcqFeedback('ENCRYPTION FAILED');
        }
      } else {
        const displayCorrect = result.isCorrect;
        const displayMsg = result.feedback || 
          (isMage 
            ? (result.isCorrect ? '⚡ LOGIC BROADCAST TO WARRIOR!' : '❌ LOGIC ERROR') 
            : (result.isCorrect ? '⚡ ANSWER ACCEPTED!' : '❌ REJECTED — TRY AGAIN.'));

        setFeedback({ 
          isCorrect: displayCorrect, 
          message: displayMsg, 
          multiplier: result.multiplier, 
          points: result.points 
        });

        if (result.isCorrect) {
          if (!isMage) setTimeout(loadChallenge, 2500);
        } else {
          setCooldown(10);
          const iv = setInterval(() => setCooldown(p => { if (p <= 1) { clearInterval(iv); return 0; } return p - 1; }), 1000);
        }
      }
    } catch { console.error('R3 Submit Error'); }
    finally { 
      setSubmitting(false); 
      setMcqSubmitting(false); 
    }
  };



  const handleEditorMount = (editor: any) => {
    editor.onKeyDown((e: any) => {
      if (useGameStore.getState().activeEffects.some((eff: any) => eff.type === 'cursed_keymap' || eff.type === 'cursed_keymap_lite')) {
        // Scramble inputs: 50% chance to ignore keystrokes
        if (Math.random() > 0.5 && e.keyCode >= 31 && e.keyCode <= 100) { 
          e.preventDefault(); 
          e.stopPropagation(); 
        }
      }
    });
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center p-8 relative overflow-hidden animate-float-bg"
      style={{ backgroundImage: "url('/reveal-bg.png')", backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      <div className="absolute inset-0 bg-black/75 pointer-events-none z-0" />
      <div className="fixed inset-0 cyber-scanline opacity-10 pointer-events-none z-50" />
      <VisualEffectsOverlay />

      {/* HEADER */}
      <header className="sticky top-0 w-full max-w-[1900px] h-20 border-b-2 border-gold/30 bg-black/60 backdrop-blur-md flex items-center justify-between px-10 z-50 shadow-2xl">
        <div className="flex items-center gap-8">
          <div className="relative">
            <div className="absolute -inset-1 bg-gold/30 blur-sm" />
            <div className="relative w-14 h-14 bg-black border-2 border-gold flex items-center justify-center text-3xl neon-glow-gold">
              {isMage ? '📜' : '⚔️'}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="text-xs tracking-[0.4em] text-gold/80 font-bold uppercase">Final Colosseum</span>
              <div className="h-px w-8 bg-gold/40" />
              <span className="text-[10px] text-green-light font-bold tracking-widest uppercase animate-pulse">Active</span>
            </div>
            <h1 className="text-2xl font-bold text-gold neon-text-gold tracking-widest uppercase">
              {playerName || 'OPERATIVE'}
              <span className="text-xs text-gold/40 ml-4 font-black tracking-[0.2em] animate-pulse">[{teamName || 'UNREGISTERED'}]</span>
            </h1>
          </div>
        </div>

        <div className="h-10 w-0.5 bg-gold/20" />

        {/* Timer */}
        <div className="flex items-center gap-4 bg-crimson/20 border-2 border-crimson/50 px-6 py-2">
          <div className="w-2.5 h-2.5 rounded-full bg-crimson animate-pulse" />
          <span className="text-2xl font-mono text-crimson-light">
            {Math.floor(roundTimer / 60)}:{(roundTimer % 60).toString().padStart(2, '0')}
          </span>
        </div>

        <div className="h-10 w-0.5 bg-gold/20" />

        <div className="flex items-center gap-6">
          <div className="bg-gold/10 border-2 border-gold/40 px-6 py-2 flex items-center gap-4">
            <span className="text-xl">🪙</span>
            <span className="text-2xl font-bold text-gold-light">{myTokens || 0}</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-black text-gold/60 uppercase tracking-widest">Squad Score</span>
            <span className="text-2xl font-black text-gold-light">{teamScore || 0}</span>
          </div>
        </div>
      </header>

      {/* MAIN GRID */}
      <main className={`flex-1 p-8 grid grid-cols-12 gap-10 relative z-10 w-full max-w-[1920px] mx-auto transition-all duration-300
        ${hasExecutionHalt ? 'animate-shake-intense filter hue-rotate-90' : ''}
        ${hasMirrorLogic ? '-scale-x-100' : ''}
      `}>

        {/* LEFT SIDEBAR */}
        <div className="col-span-12 xl:col-span-2 flex flex-col gap-6 overflow-hidden">
          {/* Warrior Decryption Stream */}
          {!isMage && (
            <div className="cyber-panel border-2 border-gold/40 flex-1 flex flex-col overflow-hidden bg-gold/5 min-h-[300px]">
              <div className="terminal-header py-4 px-6 text-[10px] font-black bg-gold/15 uppercase tracking-[0.2em] flex justify-between">
                <span>Decryption_Stream</span>
                <span className="animate-pulse text-green-light">ONLINE</span>
              </div>
              <div className="p-6 flex-1 flex flex-col gap-4 overflow-y-auto custom-scrollbar">
                {sideMcq ? (
                  <div className="space-y-4">
                    <p className="text-[11px] font-bold text-gold leading-relaxed uppercase">{sideMcq.prompt}</p>
                    <div className="grid grid-cols-1 gap-2">
                      {['A', 'B', 'C', 'D'].map(opt => {
                         const text = sideMcq[`option${opt}`];
                         if (!text) return null;
                         return (
                           <button
                             key={opt}
                             disabled={mcqSubmitting || !!mcqFeedback}
                             onClick={() => handleSubmit(opt, true)}
                             className="w-full text-left p-3 border border-gold/20 bg-black/40 text-[10px] font-bold text-gold/70 hover:bg-gold/10 hover:text-gold hover:border-gold/40 transition-all uppercase"
                           >
                             <span className="text-gold mr-3">{opt}.</span> {text}
                           </button>
                         );
                      })}
                    </div>
                    {mcqFeedback && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`text-[10px] font-black text-center uppercase tracking-widest p-2 ${mcqFeedback.includes('FAILED') ? 'bg-crimson/20 text-crimson-light' : 'bg-green/20 text-green-light'}`}>
                        {mcqFeedback}
                      </motion.div>
                    )}
                  </div>
                ) : (
                  <p className="text-gold/20 text-[10px] font-black text-center py-20 uppercase tracking-widest animate-pulse">Scanning Decryption Modules...</p>
                )}
              </div>
            </div>
          )}

          {/* Mage Broadcast (R3-unique) */}
          <div className="cyber-panel border-2 border-gold/40 shrink-0">
            <div className="terminal-header py-4 px-6 text-sm font-black bg-gold/10 uppercase tracking-widest">Mage_Broadcast</div>
            <div className="p-6 min-h-[100px] flex items-center justify-center">
              {logicBroadcast ? (
                <p className="text-gold-light text-sm font-mono leading-relaxed truncate">{String(logicBroadcast.output || '')}</p>
              ) : (
                <p className="text-gold/30 text-xs font-black uppercase tracking-widest text-center animate-pulse">Awaiting Transmission...</p>
              )}
            </div>
          </div>

          {/* Role panel */}
          <div className="cyber-panel border-2 border-gold/40 shrink-0">
            <div className="terminal-header py-4 px-6 text-sm font-black bg-gold/10 uppercase tracking-widest">Personal_HUD</div>
            <div className="p-6 space-y-4">
              <div className="flex justify-between text-xs font-black text-gold/60">
                <span>ROLE</span>
                <span className="text-gold">{effectiveRole.toUpperCase()}</span>
              </div>
              <div className="flex justify-between text-xs font-black text-gold/60">
                <span>STATUS</span>
                <span className={isLocked ? 'text-crimson animate-pulse' : 'text-green-light'}>{isLocked ? 'COMPROMISED' : 'NOMINAL'}</span>
              </div>
            </div>
          </div>

          {/* Battle feed */}
          <div className="cyber-panel border-2 border-gold/20 h-[250px] flex flex-col shrink-0">
            <div className="terminal-header py-4 px-6 text-xs font-black bg-gold/10 shrink-0">LIVE_DATA_STREAM</div>
            <div className="flex-1 p-6 font-mono text-sm overflow-y-auto space-y-4 custom-scrollbar">
              {battleFeed.length === 0 ? (
                <div className="text-gold/40 italic text-center py-10 uppercase tracking-widest text-xs font-bold">Scanning Frequencies...</div>
              ) : battleFeed.slice(-15).map((msg, i) => (
                <motion.div initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }} key={i} className="border-l-4 border-gold/20 pl-5 py-1">
                  <span className="text-gold/40 text-[11px] block mb-1 font-bold">[{msg.time || '--:--'}]</span>
                  <span className="text-gold/90 text-sm font-bold">{msg.message}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* CENTER */}
        <div className="col-span-12 xl:col-span-8 flex flex-col gap-6">
          <div className="cyber-panel border-4 border-gold/50 flex-1 relative bg-black/90 shadow-[0_0_80px_rgba(244,211,136,0.1)] flex flex-col">
            {/* Objective header */}
            <div className="p-12 border-b-2 border-gold/30 bg-gold/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-10 opacity-5 text-[12rem] font-black italic select-none">DATA</div>
              <div className="flex items-center gap-6 mb-8">
                <div className="w-6 h-6 bg-gold animate-pulse neon-glow-gold shadow-glow-gold" />
                <h3 className="text-lg tracking-[0.6em] text-gold-light font-black uppercase">
                  {isMage ? 'Active Mission' : 'Tactical Objective'}
                </h3>
              </div>
              <h2 className="text-5xl font-black text-gold-light mb-8 tracking-tighter neon-text-gold uppercase leading-none">
                {challenge?.title || 'SYNCHRONIZING...'}
              </h2>
              <div className="bg-black/80 border-2 border-gold/20 p-8 shadow-2xl">
                <p className="text-gold-light text-xl leading-relaxed font-body border-l-8 border-gold/40 pl-8">
                  {challenge?.prompt || 'Scanning colosseum archives...'}
                </p>
              </div>

              {/* Query block with inline View Table button */}
              {(challenge?.query || challenge?.mageRolePrompt) && (
                <div className="mt-6 bg-black border-2 border-gold/20 p-6 shadow-inner">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-[10px] font-black text-gold/40 uppercase tracking-widest">Query_to_Solve:</div>
                    {(challenge?.csvData || challenge?.tableData || (challenge?.testCases && challenge.testCases.length > 0)) && (
                      <button
                        onClick={() => setShowTable(true)}
                        className="px-5 py-1.5 border border-gold/40 bg-gold/10 text-gold font-black text-[9px] uppercase tracking-widest hover:bg-gold hover:text-black transition-all"
                      >
                        📊 VIEW TABLE
                      </button>
                    )}
                  </div>
                  <pre className="text-gold-light font-mono text-sm leading-relaxed whitespace-pre-wrap">{challenge.query || challenge.mageRolePrompt}</pre>
                </div>
              )}
            </div>

            {/* Workspace */}
            <div className="flex-1 p-6 xl:p-10 flex flex-col gap-8 min-h-[400px]">
              <div className="flex-[2] flex flex-col min-h-0">
                {isMage ? (
                  <div className="flex-1 flex flex-col border-4 border-gold/30 bg-black overflow-hidden shadow-inner">
                    <div className="h-16 bg-black border-b-2 border-gold/20 flex items-center px-10 justify-between">
                      <div className="flex gap-6">
                        <div className="w-5 h-5 rounded-full bg-crimson/70" />
                        <div className="w-5 h-5 rounded-full bg-gold/70" />
                        <div className="w-5 h-5 rounded-full bg-green/70" />
                      </div>
                      <span className="text-sm text-gold/60 font-mono tracking-widest font-black uppercase">Logic_Core_v3.0</span>
                    </div>
                    <div className="flex-1 min-h-[300px]">
                      <Editor
                        height="100%"
                        language="python"
                        theme="vs-dark"
                        value={code}
                        onMount={handleEditorMount}
                        onChange={(val) => setCode(val || '')}
                        options={{ fontSize: 22, fontFamily: 'JetBrains Mono', minimap: { enabled: false }, readOnly: isLocked, scrollBeyondLastLine: false, padding: { top: 30 }, lineNumbers: 'on', cursorBlinking: 'expand', lineHeight: 2.0 }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col gap-6 border-4 border-gold/30 bg-black/60 shadow-inner p-10 relative">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -mt-4 bg-gold px-6 py-1 text-black font-black tracking-widest text-sm">DECRYPTION TERMINAL</div>

                    {/* Mage broadcast output panel */}
                    <div className={`mt-4 border-2 p-5 transition-all ${mageHasBroadcast ? 'border-gold/40 bg-gold/5' : 'border-gold/10 bg-black/40'}`}>
                      <div className="text-[10px] font-black uppercase tracking-widest mb-2 text-gold/40">Mage_Output:</div>
                      {mageHasBroadcast ? (
                        <pre className="text-gold-light font-mono text-sm leading-relaxed whitespace-pre-wrap">{broadcastOutput || '— transmission received —'}</pre>
                      ) : (
                        <p className="text-gold/20 text-xs font-black uppercase tracking-widest animate-pulse">⏳ Awaiting mage execution...</p>
                      )}
                    </div>

                    {/* Answer input — locked until mage broadcasts */}
                    <div className="flex flex-col gap-4 flex-1">
                      <div className="text-[10px] font-black uppercase tracking-widest text-gold/40">Your_Answer:</div>
                      <textarea
                        disabled={!mageHasBroadcast || submitting || isLocked || cooldown > 0}
                        value={warriorAnswer}
                        onChange={e => setWarriorAnswer(e.target.value)}
                        placeholder={mageHasBroadcast ? 'Type your answer here...' : 'Locked — wait for mage to broadcast query output...'}
                        rows={4}
                        className={`w-full bg-black border-2 font-mono text-sm text-gold-light p-5 resize-none outline-none transition-all
                          ${mageHasBroadcast
                            ? 'border-gold/40 placeholder-gold/20 focus:border-gold'
                            : 'border-gold/10 text-gold/20 placeholder-gold/10 cursor-not-allowed opacity-50'
                          }`}
                      />
                      <button
                        disabled={!mageHasBroadcast || !warriorAnswer.trim() || submitting || isLocked || cooldown > 0}
                        onClick={() => handleSubmit()}
                        className="px-10 py-4 border-2 border-gold bg-gold/10 text-gold font-black text-sm uppercase tracking-widest hover:bg-gold hover:text-black transition-all disabled:opacity-30 disabled:cursor-not-allowed self-end"
                      >
                        {submitting ? 'SUBMITTING...' : cooldown > 0 ? `LOCKED ${cooldown}s` : 'SUBMIT ANSWER'}
                      </button>
                    </div>
                    {cooldown > 0 && <p className="text-crimson-light text-sm font-black animate-pulse">SYSTEM LOCKED FOR {cooldown}s</p>}
                  </div>
                )}
              </div>

              {/* Output bar */}
              <div className="flex-[1] flex gap-8 min-h-[180px]">
                <div className="flex-1 border-2 border-gold/30 bg-black/90 flex flex-col shadow-inner">
                  <div className="p-4 bg-gold/10 border-b-2 border-gold/30 text-xs font-black tracking-widest text-gold uppercase text-center">EXECUTION_OUTPUT</div>
                  <div className="flex-1 overflow-y-auto p-6 font-mono text-sm text-gold-light/80 space-y-2">
                    <p className="opacity-50">&gt; FINAL COLOSSEUM ACTIVE</p>
                    {submitting && <p className="animate-pulse text-gold">&gt; PROCESSING...</p>}
                    {cooldown > 0 && <p className="animate-pulse text-crimson-light font-bold">&gt; LOCKED FOR {cooldown}s</p>}
                    {feedback && (
                      <div className={`mt-2 p-3 border-l-4 ${feedback.isCorrect ? 'bg-green/10 border-green text-green-light' : 'bg-crimson/10 border-crimson text-crimson-light'}`}>
                        <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed">{feedback.message}</pre>
                        {feedback.isCorrect && feedback.multiplier && (
                          <span className="text-xs text-gold tracking-widest font-black">SPEED x{feedback.multiplier} (+{feedback.points} PTS)</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer submit */}
            <div className="h-36 bg-black border-t-4 border-gold/30 px-12 flex items-center justify-between gap-12">
              <div className="flex-1 h-20 bg-gold/5 border-2 border-gold/30 flex items-center px-12 relative overflow-hidden">
                <AnimatePresence mode="wait">
                  {feedback ? (
                    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}
                      className={`flex items-center gap-8 ${feedback.isCorrect ? 'text-green-light font-black' : 'text-crimson-light'}`}>
                      <span className="text-5xl">{feedback.isCorrect ? '✓' : '⚠'}</span>
                      <span className="text-xl font-mono tracking-[0.2em] uppercase truncate max-w-xl">{feedback.message}</span>
                    </motion.div>
                  ) : (
                    <motion.div animate={{ opacity: [0.4, 0.8, 0.4] }} transition={{ repeat: Infinity, duration: 3 }}
                      className="text-base text-gold/50 font-mono tracking-[0.5em] uppercase font-black">
                      {isLocked ? 'SYSTEM_LOCKED // OVERRIDE REQUIRED' : isMage ? 'Final Link Ready // Deploy Solution' : 'Awaiting Input...'}
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gold/10 to-transparent animate-shimmer pointer-events-none" />
              </div>
              {isMage && (
                <PixelButton className="h-20 px-24 text-3xl neon-glow-gold !bg-gold-light !text-black border-none z-20 shadow-glow-gold"
                  variant="primary" disabled={submitting || !code || isLocked} onClick={() => handleSubmit()}>
                  {submitting ? 'SOLVING...' : isLocked ? 'LOCKED' : 'SUBMIT_SOLUTION'}
                </PixelButton>
              )}
            </div>
          </div>
        </div>

        <div className="col-span-12 xl:col-span-2 flex flex-col gap-10">
          <StrategicVectors />
          
          <div className="cyber-panel border-2 border-gold/20 p-10 text-center bg-gold/10 flex flex-col items-center justify-center gap-6 shadow-inner">
            <div className="text-8xl opacity-40 grayscale hover:scale-110 transition-transform duration-700">🏆</div>
            <div className="w-full">
              <h4 className="text-gold-light text-sm tracking-[0.5em] mb-4 font-black uppercase">Final Stage</h4>
              <div className="font-mono text-xs text-gold/60 uppercase tracking-widest space-y-3">
                <div className="flex justify-between gap-8 pb-2 border-b border-gold/10 font-bold"><span>STATUS</span><span className="text-green-light">ONLINE</span></div>
                <div className="flex justify-between gap-8 pb-2 border-b border-gold/10 font-bold"><span>COLOSSEUM</span><span className="text-gold-light">{r3Score || 0} PTS</span></div>
                <div className="flex justify-between gap-8 pb-2 border-b border-gold/10 font-bold"><span>TOTAL</span><span className="text-gold-light">{myScore || 0} PTS</span></div>
                <div className="flex justify-between gap-8 font-bold"><span>TOKENS</span><span className="text-gold-light">{myTokens} 🪙</span></div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Table Modal */}
      {showTable && challenge && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm" onClick={() => setShowTable(false)}>
          <div className="bg-[#0a0a0a] border-2 border-gold/40 shadow-2xl max-w-5xl w-full mx-8 max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-8 py-4 border-b-2 border-gold/20 bg-gold/10">
              <span className="text-sm font-black text-gold uppercase tracking-widest">📊 {challenge.title || 'Data Table'}</span>
              <button onClick={() => setShowTable(false)} className="text-gold/60 hover:text-gold text-xl font-black transition-colors">✕</button>
            </div>
            <div className="overflow-auto p-6 flex-1">
              <table className="w-full border-collapse font-mono text-sm">
                <thead>
                  <tr>
                    {(() => {
                      let headers: string[] = [];
                      if (challenge.csvData) {
                        headers = String(challenge.csvData).split('\n')[0].split(',').map(h => h.trim());
                      } else if (challenge.tableData) {
                        headers = challenge.tableData.columns || [];
                      } else {
                        headers = ['Input', 'Expected Output'];
                      }
                      return headers.map((col, i) => (
                        <th key={i} className="border border-gold/20 bg-gold/10 px-4 py-2 text-gold font-black uppercase tracking-wider text-left text-xs whitespace-nowrap">{col}</th>
                      ));
                    })()}
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    let rows: string[][] = [];
                    if (challenge.csvData) {
                      rows = String(challenge.csvData).trim().split('\n').slice(1).map(l => l.split(',').map(c => c.trim()));
                    } else if (challenge.tableData) {
                      rows = (challenge.tableData.rows || []).map((r: any[]) => r.map(String));
                    } else {
                      rows = (challenge.testCases || []).map((tc: any) => [JSON.stringify(tc.input), JSON.stringify(tc.expectedOutput)]);
                    }
                    return rows.map((row, i) => (
                      <tr key={i} className={i % 2 === 0 ? 'bg-white/5' : 'bg-transparent'}>
                        {row.map((cell, j) => (
                          <td key={j} className="border border-gold/10 px-4 py-2 text-gold-light text-xs">{cell}</td>
                        ))}
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}


      <RoundCompletionModal
        isOpen={status === 'r3_ended'}
        title="TOURNAMENT TERMINATED"
        message="FINAL STAGE COMPLETE. PROCEED TO RESULTS."
        score={teamScore}
        tokens={myTokens}
        type="success"
      />
    </div>
  );
};

export default Round3Page;
