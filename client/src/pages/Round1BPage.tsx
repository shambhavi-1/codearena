import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import PixelCard from '../components/ui/PixelCard';
import PixelButton from '../components/ui/PixelButton';
import { motion, AnimatePresence } from 'framer-motion';
import { Scroll, Zap, HelpCircle } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import RoundCompletionModal from '../components/RoundCompletionModal';
import StrategicVectors from '../components/StrategicVectors';


const Round1BPage: React.FC = () => {
  const { teamId } = useParams<{ teamId: string }>();
  const { playerName, teamName, playerId, characterClass, socket, roundTimer, myScore, myTokens, teamScore } = useGameStore();
  const [question, setQuestion] = useState<any>(null);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const isMage = characterClass === 'Mage';

  // REAL CALCULATIONS
  useEffect(() => {
    // We stay on this page to show the result.
    // Navigation happens via the "PROCEED" button in the overlay.
  }, [teamId, characterClass]);

  const fetchQuestion = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/questions/next?playerId=${playerId}`);
      const data = await res.json();
      if (data.success) {
        setQuestion(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch trial');
    }
  };

  useEffect(() => {
    if (playerId) fetchQuestion();
  }, [playerId]);

  // Sync logic: listen for trial:passed to refresh for both players
  useEffect(() => {
    if (!socket) return;

    socket.on('trial:passed', () => {
      setAnswer('');
      setFeedback('SUCCESS! SYNCING NEXT TRIAL...');
      setTimeout(() => {
        setFeedback(null);
        fetchQuestion();
      }, 1500);
    });

    return () => {
      socket.off('trial:passed');
    };
  }, [socket]);

  const handleSubmit = async () => {
    if (!answer) return;
    try {
      const res = await fetch('http://localhost:5000/api/attempts/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId,
          questionId: question._id,
          answer
        })
      });
      const data = await res.json();
      if (data.success) {
        setFeedback(data.data.isCorrect ? 'SUCCESS! TRIAL PASSED.' : 'FAILED. TRY AGAIN.');
        if (data.data.isCorrect) {
          setAnswer('');
          setTimeout(() => {
            setFeedback(null);
            fetchQuestion();
          }, 1500);
        } else {
          setTimeout(() => setFeedback(null), 2000);
        }
      }
    } catch (err) {
      setFeedback('Error submitting answer');
    }
  };

  return (
    <div
      className="min-h-screen bg-cream flex flex-col items-center p-8 relative overflow-hidden animate-pan-bg"
      style={{ backgroundImage: "url('/reveal-bg.png')", backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      <div className="absolute inset-0 bg-black/70 pointer-events-none z-0"></div>
      <div className="fixed inset-0 cyber-scanline opacity-10 pointer-events-none z-50" />

      <header className="w-full max-w-[1900px] flex justify-between items-center mb-8 bg-black/60 backdrop-blur-md p-6 border-4 border-gold-dark shadow-2xl relative z-10">
        <div className="flex items-center gap-6">
          <div className={`p-4 border-2 border-gold-dark shadow-glow-gold ${isMage ? 'bg-purple-light' : 'bg-gold'}`}>
            {isMage ? <Scroll className="w-8 h-8 text-purple" /> : <Zap className="w-8 h-8 text-gold-dark" />}
          </div>
          <div className="flex flex-col">
            <span className="font-pixel text-xl text-gold-dark tracking-widest">{isMage ? 'MAGE_VIEW' : 'WARRIOR_VIEW'}</span>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-light animate-pulse" />
              <span className="font-pixel text-[10px] text-gray-400 uppercase tracking-widest">ROUND 1B · FRACTURED TRIALS</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-10">
          <div className="flex flex-col items-center">
            <span className="font-pixel text-[10px] text-gray-400 mb-1">SCORE</span>
            <span className="font-pixel text-2xl text-gold-dark neon-text-gold">{myScore}</span>
          </div>
          <div className="h-12 w-[2px] bg-gold-dark/20"></div>
          <div className="flex flex-col items-center">
            <span className="font-pixel text-[10px] text-gray-400 mb-1">TOKENS</span>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-gold rotate-45 border-2 border-gold-dark shadow-glow-gold"></div>
              <span className="font-pixel text-2xl text-gold-dark">{myTokens}</span>
            </div>
          </div>
          <div className="h-12 w-[2px] bg-gold-dark/20"></div>
          <div className="flex flex-col items-end px-4">
            <span className="font-pixel text-[10px] text-gray-400 mb-1 tracking-widest">PHASE_TIMER</span>
            <span className={`font-pixel text-3xl ${roundTimer < 30 ? 'text-crimson animate-pulse' : 'text-gold-dark'}`}>
              {Math.floor(roundTimer / 60)}:{(roundTimer % 60).toString().padStart(2, '0')}
            </span>
          </div>
          <div className="flex flex-col items-end">
            <span className="font-pixel text-xs text-gold-dark uppercase tracking-widest font-black">
              {playerName}
            </span>
            <span className="text-[10px] text-gold/40 font-black tracking-widest">
              [{teamName || 'UNREGISTERED'}]
            </span>
          </div>
          <div className="bg-crimson text-white px-4 py-2 font-pixel text-sm border-2 border-crimson-dark shadow-[0_0_15px_rgba(255,0,0,0.3)] animate-pulse">
            LIVE
          </div>
        </div>
      </header>

      <main className="w-full max-w-[1900px] grid grid-cols-12 gap-10 relative z-10 flex-1">
        {/* LEFT PANEL: DIAGNOSTICS */}
        <div className="col-span-12 xl:col-span-2 flex flex-col gap-6">
          <div className="cyber-panel border-2 border-gold/40 p-6 bg-black/40 h-full">
            <div className="text-[10px] font-black text-gold/60 uppercase tracking-[0.2em] mb-4">Diagnostics:</div>
            <div className="space-y-4">
              <div className="flex justify-between text-xs font-pixel">
                <span className="text-gray-500">LINK:</span>
                <span className="text-green-light">STABLE</span>
              </div>
              <div className="flex justify-between text-xs font-pixel">
                <span className="text-gray-500">ROLE:</span>
                <span className="text-gold">{characterClass?.toUpperCase()}</span>
              </div>
              <div className="pt-4 border-t border-gold/10">
                <span className="text-[8px] text-gray-500 block mb-1">TEAM_TOTAL:</span>
                <span className="text-2xl font-pixel text-gold-light">{teamScore || 0}</span>
              </div>
            </div>
          </div>
        </div>

        {/* CENTER PANEL: CHALLENGE */}
        <div className="col-span-12 xl:col-span-8 flex flex-col gap-8">
          <div className="text-center mb-4 bg-gold/5 border-y-2 border-gold/20 py-4">
            <h2 className="font-pixel text-3xl text-gold-light uppercase mb-2 tracking-tighter neon-text-gold">
              {isMage ? 'GUIDE_YOUR_PARTNER' : 'EXECUTE_THE_VISION'}
            </h2>
            <p className="font-body text-gold/60 text-sm tracking-widest uppercase">The trial is physically split between your screens. Collaborate to survive.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch flex-1">
            <PixelCard variant={isMage ? 'gold' : 'sky'} className="p-10 flex flex-col min-h-[400px] bg-black/60 border-4 border-gold/40 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-5 text-8xl font-black italic select-none group-hover:opacity-10 transition-opacity">DATA</div>
              <div className="flex items-center gap-3 mb-8">
                <HelpCircle className="w-6 h-6 text-gold-light animate-pulse" />
                <span className="font-pixel text-sm tracking-widest text-gold-light">{isMage ? 'LOGIC_CORE_INTEL' : 'TACTICAL_DATA_BUFFER'}</span>
              </div>

              <AnimatePresence mode="wait">
                {question ? (
                  <motion.div
                    key={question._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex-1 flex flex-col"
                  >
                    <p className="font-body text-2xl leading-relaxed mb-8 text-white border-l-4 border-gold/40 pl-6">
                      {isMage ? (question.mageFragment || question.prompt) : (question.warriorFragment || question.prompt)}
                    </p>

                    {isMage && question.hintText && (
                      <div className="mt-auto bg-gold/10 p-6 border-2 border-gold/30 font-mono text-sm text-gold-light/80 shadow-inner">
                        <span className="text-[10px] font-black text-gold/40 uppercase block mb-2 tracking-widest">{'>'} ENCRYPTED_HINT:</span>
                        {question.hintText}
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center gap-6">
                    <div className="w-16 h-16 border-4 border-gold/20 border-t-gold animate-spin rounded-full" />
                    <span className="font-pixel text-xl text-gold animate-pulse tracking-[0.3em]">
                      SYNCING_DATA...
                    </span>
                  </div>
                )}
              </AnimatePresence>
            </PixelCard>

            <div className="flex flex-col gap-6">
              {!isMage ? (
                <PixelCard variant="surface-2" className="p-10 bg-black/80 border-4 border-gold/40 shadow-2xl flex flex-col h-full">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-2 h-2 bg-gold animate-ping" />
                    <label className="block font-pixel text-xs tracking-widest text-gold-light">COLLECTIVE_DECRYPTION_INPUT:</label>
                  </div>
                  <div className="flex-1 flex flex-col justify-center gap-8">
                    <input
                      type="text"
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value.toUpperCase())}
                      className="w-full bg-black border-4 border-gold/30 p-6 font-pixel text-2xl text-gold-light outline-none focus:border-gold shadow-inner text-center tracking-widest"
                      placeholder="ENTER_CODE"
                      onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                    />
                    <PixelButton 
                      variant="success" 
                      className="w-full py-8 text-2xl shadow-glow-gold hover:scale-[1.02] transition-transform" 
                      onClick={handleSubmit} 
                      disabled={!question}
                    >
                      SUBMIT_TRIAL
                    </PixelButton>
                  </div>
                  {feedback && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`mt-8 p-4 border-2 font-pixel text-sm text-center ${feedback.includes('SUCCESS') ? 'bg-green/10 border-green text-green-light' : 'bg-crimson/10 border-crimson text-crimson-light animate-shake'}`}
                    >
                      {feedback}
                    </motion.div>
                  )}
                </PixelCard>
              ) : (
                <PixelCard variant="gold" className="p-10 flex-1 bg-gold/5 border-4 border-gold/40 border-dashed flex flex-col justify-center items-center text-center shadow-inner relative overflow-hidden">
                  <div className="absolute inset-0 bg-gold/5 animate-pulse" />
                  <p className="font-pixel text-xl mb-6 text-gold relative z-10 tracking-[0.4em]">MAGE_PROTOCOL</p>
                  <p className="font-body text-lg text-gold-light/80 leading-relaxed max-w-md relative z-10">
                    You hold the <strong>Logic Layer</strong>. Your partner holds the <strong>Action Layer</strong>.<br /><br />
                    Transmit the hidden patterns to your partner immediately. They are the only ones authorized to submit the payload.
                  </p>
                  <div className="mt-10 p-4 border border-gold/20 bg-black/40 relative z-10 w-full font-mono text-[10px] text-gold/40 tracking-widest">
                    SYSTEM_STATUS: MONITORING_COMM_CHANNEL
                  </div>
                </PixelCard>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: ARSENAL */}
        <div className="col-span-12 xl:col-span-2 flex flex-col h-full">
          <StrategicVectors />
        </div>
      </main>

      <RoundCompletionModal
        isOpen={status === 'r1b_ended'}
        title="PHASE B COMPLETE"
        message={roundTimer <= 0 ? "TIME EXPIRED! THE FRACTURE HAS STABILIZED." : "TRIAL ENDED. PREPARING FOR CHARACTER REVEAL."}
        score={myScore}
        tokens={myTokens}
        type={roundTimer <= 0 ? 'timeup' : 'success'}
      />
    </div>
  );

};

export default Round1BPage;
