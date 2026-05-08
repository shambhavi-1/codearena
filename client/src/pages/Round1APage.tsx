import React, { useState, useEffect, useCallback } from 'react';
import PixelCard from '../components/ui/PixelCard';
import PixelButton from '../components/ui/PixelButton';
import { motion, AnimatePresence } from 'framer-motion';
import { Timer, Zap, Code, Brain, Database, Globe, CheckCircle2, XCircle } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import RoundCompletionModal from '../components/RoundCompletionModal';

const Round1APage: React.FC = () => {
  const { playerId, playerName, teamName, roundTimer, myScore, myTokens, status } = useGameStore();
  const [question, setQuestion] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const fetchNextQuestion = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const response = await fetch(`http://localhost:5000/api/questions/next?playerId=${playerId}`);
      const result = await response.json();
      if (result.success && result.data) {
        setQuestion(result.data);
      } else {
        setQuestion(null);
      }
    } catch (err) {
      console.error('Failed to fetch question:', err);
    } finally {
      setLoading(false);
    }
  }, [playerId]);

  useEffect(() => {
    if (playerId) {
      fetchNextQuestion();
    }
  }, [playerId, fetchNextQuestion]);

  const handleAnswer = async (answer: string) => {
    if (!question || feedback) return;

    try {
      const response = await fetch('http://localhost:5000/api/attempts/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId,
          questionId: question._id,
          answer
        })
      });
      const result = await response.json();

      if (result.success) {
        setFeedback(result.data.isCorrect ? 'correct' : 'wrong');
        // Wait a bit then show next question
        setTimeout(() => {
          fetchNextQuestion();
        }, 1500);
      }
    } catch (err) {
      console.error('Failed to submit answer:', err);
    }
  };

  const categories: any = {
    python: { name: 'PYTHON', icon: <Code className="w-4 h-4" />, color: 'bg-blue-500' },
    c: { name: 'C / SYSTEMS', icon: <Zap className="w-4 h-4" />, color: 'bg-gray-600' },
    html: { name: 'HTML/CSS', icon: <Globe className="w-4 h-4" />, color: 'bg-orange-500' },
    sql: { name: 'SQL', icon: <Database className="w-4 h-4" />, color: 'bg-purple-500' },
    iq: { name: 'LOGIC / IQ', icon: <Brain className="w-4 h-4" />, color: 'bg-green-500' },
  };

  const currentCategory = question ? (categories[question.category] || categories.python) : categories.python;

  return (
    <div
      className="min-h-screen bg-[#3d3d3d] flex flex-col items-center p-8 relative overflow-hidden animate-float-bg"
      style={{ backgroundImage: "url('/reveal-bg.png')", backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      <div className="absolute inset-0 bg-black/70 pointer-events-none z-0"></div>

      {/* Torches */}
      <div className="absolute top-20 left-8">
        <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 0.5, repeat: Infinity }}>
          <div className="w-4 h-8 bg-orange-600 rounded-full blur-[2px]"></div>
        </motion.div>
        <div className="w-2 h-12 bg-gray-800"></div>
      </div>
      <div className="absolute top-20 right-8">
        <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 0.6, repeat: Infinity }}>
          <div className="w-4 h-8 bg-orange-600 rounded-full blur-[2px]"></div>
        </motion.div>
        <div className="w-2 h-12 bg-gray-800"></div>
      </div>

      <div className="w-full max-w-4xl z-10">
        <header className="flex justify-between items-center mb-8 bg-[#1a1a1a]/80 p-4 border-4 border-gold-dark shadow-pixel shadow-gold-dark">
          <div className="flex flex-col">
            <span className="font-pixel text-[10px] text-gold">ROUND 1 · THE AWAKENING · PHASE A</span>
            <span className="font-pixel text-xs text-white uppercase">
              {playerName}
              <span className="text-[10px] text-gold/40 ml-2 font-black tracking-widest">
                [{teamName || 'UNREGISTERED'}]
              </span>
              (MAGE TRIAL)
            </span>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end">
              <span className="font-pixel text-[8px] text-gray-400">TIME REMAINING</span>
              <div className="flex items-center gap-2 text-gold">
                <Timer className="w-4 h-4" />
                <span className="font-pixel text-lg">{Math.floor(roundTimer / 60)}:{(roundTimer % 60).toString().padStart(2, '0')}</span>
              </div>
            </div>
            <div className="bg-gold p-2 border-2 border-gold-dark">
              <span className="font-pixel text-xs text-black">SCORE: {myScore}</span>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20"
            >
              <div className="w-16 h-16 border-4 border-gold border-t-transparent animate-spin rounded-full mb-4"></div>
              <span className="font-pixel text-gold text-xs">SUMMONING QUESTION...</span>
            </motion.div>
          ) : question ? (
            <motion.div
              key={question._id}
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              className="grid grid-cols-1 gap-8"
            >
              <PixelCard variant="cream" className="p-8 relative overflow-hidden">
                {feedback && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`absolute inset-0 z-50 flex flex-col items-center justify-center backdrop-blur-sm ${feedback === 'correct' ? 'bg-green/20' : 'bg-crimson/20'}`}
                  >
                    {feedback === 'correct' ? (
                      <>
                        <CheckCircle2 className="w-20 h-20 text-green mb-4 drop-shadow-glow" />
                        <span className="font-pixel text-2xl text-green drop-shadow-md">CORRECT! +{question.basePoints}</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-20 h-20 text-crimson mb-4 drop-shadow-glow" />
                        <span className="font-pixel text-2xl text-crimson drop-shadow-md">INCORRECT</span>
                      </>
                    )}
                  </motion.div>
                )}

                <div className="flex justify-between items-start mb-6">
                  <span className="font-pixel text-xs text-gold-dark">MAGE TRIAL</span>
                  <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${currentCategory.color} text-white`}>
                    {currentCategory.icon}
                    <span className="font-pixel text-[8px]">{currentCategory.name}</span>
                  </div>
                </div>

                <div className="mb-12">
                  <h3 className="font-body text-xl font-bold mb-4">{question.prompt}</h3>
                  {question.code && (
                    <pre className="bg-[#1a1a1a] text-green-light p-4 font-code text-sm rounded-lg border-2 border-gray-700 mb-4 overflow-x-auto">
                      {question.code}
                    </pre>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {['A', 'B', 'C', 'D'].map((key) => {
                    const optionText = question[`option${key}`];
                    if (!optionText) return null;
                    return (
                      <PixelButton
                        key={key}
                        variant="ghost"
                        className="text-left justify-start h-16 text-lg hover:border-gold group transition-all"
                        onClick={() => handleAnswer(key)}
                        disabled={!!feedback}
                      >
                        <span className="font-pixel text-gold-dark mr-3 group-hover:scale-125 transition-transform">{key})</span>
                        {optionText}
                      </PixelButton>
                    );
                  })}
                </div>
              </PixelCard>

              <div className="flex justify-between items-end">
                <div className="w-1/2">
                  <div className="flex justify-between mb-2">
                    <span className="font-pixel text-[10px] text-gold">TOKENS UNLOCKED</span>
                    <span className="font-pixel text-[10px] text-gold">{myTokens} 🪙</span>
                  </div>
                  <div className="w-full h-8 bg-[#1a1a1a] border-4 border-gold-dark p-1">
                    <motion.div
                      initial={{ width: '0%' }}
                      animate={{ width: `${Math.min((myTokens / 10) * 100, 100)}%` }}
                      className="h-full bg-gradient-to-r from-gold to-yellow-300"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-[#1a1a1a] p-3 border-2 border-gold-dark shadow-pixel shadow-gold-dark">
                  <Zap className="w-6 h-6 text-gold animate-pulse" />
                  <div className="flex flex-col">
                    <span className="font-pixel text-[8px] text-gray-400">TOKENS EARNED</span>
                    <span className="font-pixel text-lg text-white">{myTokens} 🪙</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="finished"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center py-20"
            >
              <PixelCard variant="gold" className="p-12">
                <h2 className="font-pixel text-2xl text-gold-dark mb-4">TRIAL COMPLETE</h2>
                <p className="font-pixel text-xs text-gray-600 mb-8">You have completed all available tasks in this chamber.</p>
                <div className="animate-pulse flex flex-col items-center">
                  <div className="w-3 h-3 bg-green rounded-full mb-2"></div>
                  <span className="font-pixel text-[8px] text-gray-400">WAITING FOR TEAMMATE TO FINISH...</span>
                </div>
              </PixelCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <RoundCompletionModal
        isOpen={status === 'r1a_ended'}
        title="PHASE A COMPLETE"
        message={roundTimer <= 0 ? "TIME EXPIRED! THE ARCHIVES ARE SEALING." : "ALL TASKS COMPLETED. DATA UPLOADED."}
        score={myScore}
        tokens={myTokens}
        type={roundTimer <= 0 ? 'timeup' : 'success'}
      />
    </div>
  );
};

export default Round1APage;
