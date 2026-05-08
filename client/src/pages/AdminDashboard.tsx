import React, { useState, useEffect } from 'react';
import PixelCard from '../components/ui/PixelCard';
import PixelButton from '../components/ui/PixelButton';
import {
   LayoutDashboard,
   Users,
   Settings,
   Play,
   Pause,
   Square,
   AlertCircle,
   Sword,
   Database,
   BarChart3,
   LogOut,
   RotateCcw
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/gameStore';

const AdminDashboard: React.FC = () => {
   const navigate = useNavigate();
   const handleLogout = () => {
      localStorage.removeItem('adminToken');
      navigate('/admin/login');
   };
   const { roundTimer } = useGameStore();
   const [activeTab, setActiveTab] = useState(localStorage.getItem('adminActiveTab') || 'dashboard');

   const handleTabChange = (tab: string) => {
      setActiveTab(tab);
      localStorage.setItem('adminActiveTab', tab);
   };

   const [tournaments, setTournaments] = useState<any[]>([]);
   const [teams, setTeams] = useState<any[]>([]);
   const [players, setPlayers] = useState<any[]>([]);
   const [attempts, setAttempts] = useState<any[]>([]);
   const [questions, setQuestions] = useState<any[]>([]);
   const [loading, setLoading] = useState(true);
   const [showAddTeam, setShowAddTeam] = useState(false);
   const [newTournamentName, setNewTournamentName] = useState('CODE ARENA SEASON 3');
   const [newTeamName, setNewTeamName] = useState('');
   const [newTeamCode, setNewTeamCode] = useState('');
   const [targetTeamId, setTargetTeamId] = useState('');
   const [editingQuestion, setEditingQuestion] = useState<any>(null);

   // Derived state - must be defined before any handlers that use it
   const latestTournament = tournaments[0];
   const gameStatus = latestTournament?.status?.toUpperCase() || 'OFFLINE';

   const getAuthHeaders = () => ({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
   });

   const fetchData = async () => {
      setLoading(true);
      try {
         const [tournamentsRes, teamsRes, playersRes, attemptsRes, questionsRes] = await Promise.all([
            fetch('http://localhost:5000/api/tournaments', { headers: getAuthHeaders() }),
            fetch('http://localhost:5000/api/teams', { headers: getAuthHeaders() }),
            fetch('http://localhost:5000/api/players', { headers: getAuthHeaders() }),
            fetch('http://localhost:5000/api/attempts', { headers: getAuthHeaders() }),
            fetch('http://localhost:5000/api/questions', { headers: getAuthHeaders() })
         ]);

         if (tournamentsRes.status === 401 || teamsRes.status === 401 || playersRes.status === 401 || attemptsRes.status === 401) {
            handleLogout();
            return;
         }

         const [tournamentsData, teamsData, playersData, attemptsData, questionsData] = await Promise.all([
            tournamentsRes.json(),
            teamsRes.json(),
            playersRes.json(),
            attemptsRes.json(),
            questionsRes.json()
         ]);

         if (tournamentsData.success) setTournaments(tournamentsData.data);
         if (teamsData.success) setTeams(teamsData.data);
         if (playersData.success) setPlayers(playersData.data);
         if (attemptsData.success) setAttempts(attemptsData.data);
         if (questionsData.success) setQuestions(questionsData.data);
      } catch (err) {
         console.error('Failed to fetch dashboard data', err);
      } finally {
         setLoading(false);
      }
   };

   const handleCreateTournament = async () => {
      try {
         const res = await fetch('http://localhost:5000/api/tournaments', {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ name: newTournamentName, status: 'setup' })
         });
         const data = await res.json();
         if (data.success) {
            fetchData();
         } else {
            alert(data.message);
         }
      } catch (err) {
         alert('Failed to create tournament');
      }
   };

   const handleCreateTeam = async () => {
      if (!latestTournament) {
         alert('Create a tournament first!');
         return;
      }
      try {
         const res = await fetch('http://localhost:5000/api/teams', {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({
               tournamentId: latestTournament._id,
               name: newTeamName,
               teamCode: newTeamCode || Math.random().toString(36).substring(2, 8).toUpperCase()
            })
         });
         const data = await res.json();
         if (data.success) {
            setShowAddTeam(false);
            setNewTeamName('');
            setNewTeamCode('');
            fetchData();
         } else {
            alert(data.message);
         }
      } catch (err) {
         alert('Failed to create team');
      }
   };

   const handleStartRound = async (phase: string) => {
      if (!latestTournament) {
         alert('No tournament found! Create one first.');
         return;
      }
      const tid = latestTournament._id;
      const endpointMap: Record<string, string> = {
         r1a: `/api/tournaments/${tid}/start-r1a`,
         end_r1a: `/api/tournaments/${tid}/end-r1a`,
         r1b: `/api/tournaments/${tid}/start-r1b`,
         end_r1b: `/api/tournaments/${tid}/end-r1b`,
         reveal: `/api/tournaments/${tid}/reveal`,
         r2: `/api/tournaments/${tid}/start-r2`,
         end_r2: `/api/tournaments/${tid}/end-r2`,
         r3: `/api/tournaments/${tid}/start-r3`,
         end: `/api/tournaments/${tid}/end`,
         pause: `/api/tournaments/${tid}/pause`,
         resume: `/api/tournaments/${tid}/resume`,
         reset: `/api/tournaments/${tid}/reset`,
      };
      try {
         const url = endpointMap[phase] || null;
         if (!url) { alert('Unknown phase: ' + phase); return; }
         const res = await fetch(`http://localhost:5000${url}`, {
            method: 'POST',
            headers: getAuthHeaders(),
         });
         const data = await res.json();
         if (data.success) {
            fetchData();
         } else {
            alert(data.message || 'Failed to change phase');
         }
      } catch (err) {
         alert('Server error — could not update tournament phase.');
      }
   };

   const handleGlobalAction = async (action: 'pause' | 'resume' | 'reset') => {
      if (action === 'reset' && !window.confirm('WARNING: This will clear all scores and reset the tournament. Continue?')) return;
      await handleStartRound(action as any);
   };

   const handleEmergencyStop = async () => {
      if (!window.confirm('EMERGENCY STOP: This will halt all game processes. Continue?')) return;
      alert('EMERGENCY STOP sent. Disconnect all players.');
      // Future: add a backend terminate endpoint
   };

   const handleDeleteTeam = async (teamId: string) => {
      if (!window.confirm('Are you sure you want to delete this team? All its players will also be removed.')) return;
      try {
         const res = await fetch(`http://localhost:5000/api/teams/${teamId}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
         });
         const data = await res.json();
         if (data.success) {
            fetchData();
         } else {
            alert(data.message);
         }
      } catch (err) {
         alert('Failed to delete team');
      }
   };

   const adjustTeamData = async (teamId: string, field: 'score' | 'tokens', delta: number) => {
      try {
         await fetch(`http://localhost:5000/api/teams/${teamId}/adjust`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ field, delta })
         });
         fetchData();
      } catch (err) {
         console.error('Failed to adjust team data');
      }
   };

   const handleUpdateQuestion = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!editingQuestion) return;
      try {
         const res = await fetch(`http://localhost:5000/api/questions/${editingQuestion._id}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(editingQuestion)
         });
         const data = await res.json();
         if (data.success) {
            setEditingQuestion(null);
            fetchData();
            alert('Question updated successfully!');
         } else {
            alert(data.message);
         }
      } catch (err) {
         alert('Failed to update question');
      }
   };

   const handleManualAttack = async (type: string) => {
      if (!targetTeamId) {
         alert('Select a target team first!');
         return;
      }
      try {
         const res = await fetch('http://localhost:5000/api/boss/attack', {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({
               tournamentId: latestTournament?._id,
               attackType: type,
               targetTeamId
            })
         });

         if (res.status === 401) {
            handleLogout();
            return;
         }

         alert(`Attack ${type} sent to team!`);
      } catch (err) {
         console.error('Attack failed');
      }
   };

   useEffect(() => {
      fetchData();
   }, []);

   // Connect to socket to receive real-time timer updates
   const { connect } = useGameStore();
   useEffect(() => {
      if (latestTournament?._id) {
         connect('admin', 'admin-team', latestTournament._id);
      }
   }, [latestTournament?._id, connect]);


   const navItems = [
      { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
      { id: 'teams', label: 'Teams & Players', icon: <Users className="w-5 h-5" /> },
      { id: 'questions', label: 'Questions', icon: <Database className="w-5 h-5" /> },
      { id: 'control', label: 'Game Control', icon: <Play className="w-5 h-5" /> },
      { id: 'attacks', label: 'Manual Attacks', icon: <Sword className="w-5 h-5" /> },
      { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-5 h-5" /> },
      { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
   ];

   return (
      <div className="min-h-screen bg-gray-100 flex">
         {/* Sidebar */}
         <aside className="w-64 bg-[#1a1a1a] text-white flex flex-col p-6 border-r-4 border-gold-dark shadow-xl">
            <div className="mb-12">
               <h1 className="font-pixel text-lg text-gold mb-1">CODE ARENA</h1>
               <span className="text-[10px] text-gray-500 font-pixel">ADMIN PANEL v3.0</span>
            </div>

            <nav className="flex-1 space-y-2">
               {navItems.map((item) => (
                  <button
                     key={item.id}
                     onClick={() => handleTabChange(item.id)}
                     className={`w-full flex items-center gap-3 p-3 rounded-none transition-all ${activeTab === item.id
                        ? 'bg-gold text-black font-bold shadow-pixel shadow-gold-dark'
                        : 'hover:bg-white/10 text-gray-400'
                        }`}
                  >
                     {item.icon}
                     <span className="font-pixel text-[10px]">{item.label}</span>
                  </button>
               ))}
            </nav>

            <button
               onClick={handleLogout}
               className="flex items-center justify-center gap-2 bg-gray-800 p-4 font-pixel text-[10px] text-gray-400 hover:text-white transition-colors border-t border-white/5"
            >
               <LogOut className="w-4 h-4" />
               LOGOUT
            </button>

            <button
               onClick={handleEmergencyStop}
               className="flex items-center justify-center gap-2 bg-crimson p-4 font-pixel text-xs hover:bg-crimson/80 transition-colors"
            >
               <Square className="w-4 h-4" />
               EMERGENCY STOP
            </button>
         </aside>

         {/* Main Content */}
         <main className="flex-1 flex flex-col overflow-hidden">
            {/* Top Header */}
            <header className="bg-white border-b-2 border-gray-200 p-6 flex justify-between items-center">
               <div className="flex items-center gap-4">
                  <div className={`px-4 py-2 font-pixel text-[10px] border-2 ${gameStatus === 'SETUP' ? 'border-blue-500 text-blue-500 bg-blue-50' :
                     gameStatus === 'R1A_ACTIVE' ? 'border-green-500 text-green-700 bg-green-50' :
                        gameStatus === 'R1A_ENDED' ? 'border-yellow-500 text-yellow-700 bg-yellow-50' :
                           gameStatus === 'REVEAL' ? 'border-purple-500 text-purple-700 bg-purple-50' :
                              gameStatus === 'R2_ACTIVE' ? 'border-red-500 text-red-700 bg-red-50' :
                                 'border-orange-500 text-orange-500 bg-orange-50'
                     }`}>
                     STATUS: {gameStatus}
                  </div>
                  <div className="h-6 w-px bg-gray-200"></div>
                  <span className="font-pixel text-[10px] text-gray-400">PLAYERS: {players.length} ✅</span>
                  <PixelButton variant="ghost" size="sm" onClick={fetchData} className="ml-2">
                     Refresh
                  </PixelButton>
               </div>

               <div className="flex items-center gap-4">
                  <div className="flex flex-col items-end">
                     <span className="text-[8px] font-pixel text-gray-400">SESSION TIMER</span>
                     <span className="text-xl font-pixel">
                        {Math.floor(roundTimer / 60).toString().padStart(2, '0')}:
                        {(roundTimer % 60).toString().padStart(2, '0')}
                     </span>
                  </div>
                  <PixelButton variant="primary" size="sm" className="bg-blue-500 border-blue-700">
                     <Pause className="w-3 h-3 mr-2" /> PAUSE SESSION
                  </PixelButton>
               </div>
            </header>

            {/* Content Area */}
            <div className="flex-1 p-8 overflow-y-auto">
               {loading ? (
                  <div className="h-full flex items-center justify-center">
                     <div className="font-pixel animate-pulse text-gold-dark">INITIALIZING SYSTEM...</div>
                  </div>
               ) : !latestTournament ? (
                  <div className="h-full flex flex-col items-center justify-center space-y-6">
                     <Database className="w-16 h-16 text-gray-300" />
                     <div className="text-center">
                        <h3 className="font-pixel text-lg mb-2">NO ACTIVE TOURNAMENT</h3>
                        <p className="font-body text-sm text-gray-500 mb-6">Create a tournament session to begin management.</p>
                        <div className="flex flex-col gap-4 w-64">
                           <input
                              type="text"
                              placeholder="Tournament Title..."
                              className="p-3 border-2 border-gray-200 font-pixel text-[10px]"
                              value={newTournamentName}
                              onChange={(e) => setNewTournamentName(e.target.value)}
                           />
                           <PixelButton variant="primary" onClick={handleCreateTournament}>
                              INITIALIZE TOURNAMENT
                           </PixelButton>
                        </div>
                     </div>
                  </div>
               ) : (
                  <>
                     {activeTab === 'dashboard' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                           {/* Stats Overview */}
                           <PixelCard variant="surface-2" className="bg-white border-2">
                              <h3 className="font-pixel text-[10px] mb-6 flex items-center gap-2">
                                 <Users className="w-4 h-4 text-blue-500" /> TEAMS STATUS
                              </h3>
                              <div className="space-y-4">
                                 {teams.length > 0 ? teams.map(team => (
                                    <div key={team._id} className="flex justify-between items-center p-2 border-b border-gray-100">
                                       <span className="font-body text-sm font-bold">{team.name}</span>
                                       <span className="text-[10px] px-2 py-0.5 bg-green/10 text-green font-pixel">ONLINE</span>
                                    </div>
                                 )) : (
                                    <div className="text-center py-4 text-gray-400 font-pixel text-[8px]">NO TEAMS REGISTERED</div>
                                 )}
                              </div>
                           </PixelCard>

                           <PixelCard variant="gold" className="bg-gold/5 border-2">
                              <h3 className="font-pixel text-[10px] mb-6 flex items-center gap-2">
                                 <Database className="w-4 h-4 text-gold-dark" /> QUESTIONS POOL
                              </h3>
                              <div className="grid grid-cols-2 gap-4">
                                 <div className="bg-white p-3 border border-gold-dark">
                                    <span className="block text-[8px] text-gray-400 mb-1">PHASE A</span>
                                    <span className="font-pixel text-xl">0</span>
                                 </div>
                                 <div className="bg-white p-3 border border-gold-dark">
                                    <span className="block text-[8px] text-gray-400 mb-1">PHASE B</span>
                                    <span className="font-pixel text-xl">0</span>
                                 </div>
                                 <div className="bg-white p-3 border border-gold-dark">
                                    <span className="block text-[8px] text-gray-400 mb-1">ROUND 2</span>
                                    <span className="font-pixel text-xl">0</span>
                                 </div>
                                 <div className="bg-white p-3 border border-gold-dark">
                                    <span className="block text-[8px] text-gray-400 mb-1">ROUND 3</span>
                                    <span className="font-pixel text-xl">0</span>
                                 </div>
                              </div>
                           </PixelCard>

                           <PixelCard variant="cream" className="bg-white border-2">
                              <h3 className="font-pixel text-[10px] mb-6 flex items-center gap-2">
                                 <AlertCircle className="w-4 h-4 text-crimson" /> QUICK ACTIONS
                              </h3>
                              <div className="space-y-3">
                                 <PixelButton
                                    className="w-full justify-start text-[8px]"
                                    onClick={async () => {
                                       if (latestTournament) {
                                          await fetch(`http://localhost:5000/api/tournaments/${latestTournament._id}/start-r1a`, {
                                             method: 'POST',
                                             headers: getAuthHeaders()
                                          });
                                          alert('Round 1A Started!');
                                          fetchData();
                                       }
                                    }}
                                 >
                                    START ROUND 1 PHASE A
                                 </PixelButton>

                                 <PixelButton
                                    className="w-full justify-start text-[8px]"
                                    onClick={async () => {
                                       if (latestTournament) {
                                          await fetch(`http://localhost:5000/api/tournaments/${latestTournament._id}/reveal`, {
                                             method: 'POST',
                                             headers: getAuthHeaders()
                                          });
                                          alert('Characters Revealed!');
                                          fetchData();
                                       }
                                    }}
                                 >
                                    REVEAL CHARACTERS
                                 </PixelButton>
                              </div>
                           </PixelCard>

                           <div className="col-span-full mt-8">
                              <h3 className="font-pixel text-[10px] mb-4">GAME FLOW PROGRESSION</h3>
                              <div className="flex items-center justify-between bg-white p-6 border-2 border-gray-200">
                                 {['LOBBY', 'ROUND 1A', 'REVEAL', 'ROUND 1B', 'ROUND 2', 'ROUND 3', 'FINALE'].map((step, i) => (
                                    <React.Fragment key={step}>
                                       <div className="flex flex-col items-center gap-2">
                                          <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-pixel text-[10px] ${gameStatus === step ? 'bg-green border-green-dark text-white' : 'bg-gray-100 border-gray-300 text-gray-400'
                                             }`}>
                                             {i + 1}
                                          </div>
                                          <span className={`font-pixel text-[8px] ${gameStatus === step ? 'text-black font-bold' : 'text-gray-400'}`}>{step}</span>
                                       </div>
                                       {i < 6 && <div className="flex-1 h-0.5 bg-gray-200 mx-4"></div>}
                                    </React.Fragment>
                                 ))}
                              </div>
                           </div>
                        </div>
                     )}

                     {activeTab === 'teams' && (
                        <div className="space-y-8">
                           <div className="flex justify-between items-center">
                              <h2 className="font-pixel text-xl">TEAMS & PLAYERS MANAGEMENT</h2>
                              <PixelButton variant="primary" onClick={() => setShowAddTeam(!showAddTeam)}>
                                 {showAddTeam ? 'CANCEL' : 'ADD NEW TEAM'}
                              </PixelButton>
                           </div>

                           {showAddTeam && (
                              <PixelCard variant="gold" className="p-6 bg-white max-w-md">
                                 <h3 className="font-pixel text-sm mb-4">NEW TEAM DETAILS</h3>
                                 <div className="space-y-4">
                                    <div>
                                       <label className="block text-[8px] font-pixel text-gray-500 mb-1">TEAM NAME</label>
                                       <input
                                          type="text"
                                          className="w-full p-3 border-2 border-gold font-pixel text-xs"
                                          placeholder="e.g. CYBER KNIGHTS"
                                          value={newTeamName}
                                          onChange={(e) => setNewTeamName(e.target.value)}
                                       />
                                    </div>
                                    <div>
                                       <label className="block text-[8px] font-pixel text-gray-500 mb-1">JOIN CODE (OPTIONAL)</label>
                                       <input
                                          type="text"
                                          className="w-full p-3 border-2 border-gold font-pixel text-xs"
                                          placeholder="AUTO-GENERATED IF BLANK"
                                          value={newTeamCode}
                                          onChange={(e) => setNewTeamCode(e.target.value)}
                                       />
                                    </div>
                                    <PixelButton variant="success" className="w-full" onClick={handleCreateTeam}>
                                       CREATE TEAM
                                    </PixelButton>
                                 </div>
                              </PixelCard>
                           )}
                           <div className="grid grid-cols-1 gap-6">
                              {teams.map(team => (
                                 <PixelCard key={team._id} variant="surface-2" className="bg-white">
                                    <div className="flex justify-between items-center mb-6 border-b pb-4">
                                       <div className="flex items-center gap-4">
                                          <div className="w-12 h-12 bg-gray-100 border-2 border-gold flex items-center justify-center font-pixel text-xl">
                                             {team.name[0]}
                                          </div>
                                          <div>
                                             <h3 className="font-pixel text-lg">{team.name}</h3>
                                             <span className="text-[10px] text-gray-500 font-pixel">CODE: {team.teamCode} · SCORE: {team.score || 0}</span>
                                          </div>
                                       </div>
                                       <div className="flex gap-2">
                                          <PixelButton variant="ghost" size="sm">Edit</PixelButton>
                                          <PixelButton variant="danger" size="sm" onClick={() => handleDeleteTeam(team._id)}>Remove</PixelButton>
                                       </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                       {players.filter(p => p.teamId?._id === team._id || p.teamId === team._id).map(player => (
                                          <div key={player._id} className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200">
                                             <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs">
                                                {player.name[0]}
                                             </div>
                                             <div className="flex flex-col">
                                                <span className="font-bold text-sm">{player.name}</span>
                                                <span className="text-[10px] text-gray-500 uppercase">{player.characterClass || 'No Class Selected'}</span>
                                             </div>
                                          </div>
                                       ))}
                                       {players.filter(p => p.teamId?._id === team._id || p.teamId === team._id).length === 0 && (
                                          <div className="col-span-full text-center py-4 text-gray-400 italic text-sm">No players in this team yet</div>
                                       )}
                                    </div>
                                 </PixelCard>
                              ))}
                           </div>
                        </div>
                     )}

                     {activeTab === 'questions' && (
                        <div className="space-y-8">
                           <div className="flex justify-between items-center">
                              <h2 className="font-pixel text-xl">QUESTIONS DATABASE</h2>
                              <div className="flex gap-4">
                                 <PixelButton variant="primary" onClick={() => fetchData()}>REFRESH POOL</PixelButton>
                              </div>
                           </div>
                           
                           <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                              <PixelCard variant="gold" className="p-4 text-center">
                                 <span className="block text-[10px] text-gray-500 mb-2 font-pixel">TOTAL QUESTIONS</span>
                                 <span className="text-3xl font-pixel">{questions.length}</span>
                              </PixelCard>
                              <PixelCard variant="sky" className="p-4 text-center">
                                 <span className="block text-[10px] text-gray-500 mb-2 font-pixel">ROUND 1</span>
                                 <span className="text-3xl font-pixel">{questions.filter(q => q.round === 1).length}</span>
                              </PixelCard>
                              <PixelCard variant="green" className="p-4 text-center">
                                 <span className="block text-[10px] text-gray-500 mb-2 font-pixel">ROUND 2</span>
                                 <span className="text-3xl font-pixel">{questions.filter(q => q.round === 2).length}</span>
                              </PixelCard>
                              <PixelCard variant="crimson" className="p-4 text-center">
                                 <span className="block text-[10px] text-gray-500 mb-2 font-pixel">ROUND 3 (COLOSSEUM)</span>
                                 <span className="text-3xl font-pixel">{questions.filter(q => q.round === 3).length}</span>
                              </PixelCard>
                           </div>

                           {editingQuestion ? (
                              <PixelCard variant="gold" className="p-8 bg-white shadow-xl border-4 border-gold">
                                 <div className="flex justify-between items-center mb-6 border-b-2 border-gold/20 pb-4">
                                    <h3 className="font-pixel text-lg text-gold-dark">EDITING CHALLENGE: {editingQuestion.title}</h3>
                                    <PixelButton variant="ghost" size="sm" onClick={() => setEditingQuestion(null)}>CANCEL</PixelButton>
                                 </div>
                                 <form onSubmit={handleUpdateQuestion} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                       <div>
                                          <label className="block text-[8px] font-pixel text-gray-400 uppercase tracking-widest mb-1">Title</label>
                                          <input type="text" className="w-full p-3 bg-gray-50 border-2 border-gray-200 font-pixel text-xs focus:border-gold outline-none" 
                                             value={editingQuestion.title || ''} onChange={e => setEditingQuestion({...editingQuestion, title: e.target.value})} />
                                       </div>
                                       <div>
                                          <label className="block text-[8px] font-pixel text-gray-400 uppercase tracking-widest mb-1">Global Prompt</label>
                                          <textarea className="w-full p-3 bg-gray-50 border-2 border-gray-200 font-pixel text-xs focus:border-gold outline-none" rows={3}
                                             value={editingQuestion.prompt || ''} onChange={e => setEditingQuestion({...editingQuestion, prompt: e.target.value})} />
                                       </div>
                                       
                                       <div className="grid grid-cols-2 gap-4">
                                          <div>
                                             <label className="block text-[8px] font-pixel text-gray-400 uppercase tracking-widest mb-1">Round</label>
                                             <input type="number" className="w-full p-3 bg-gray-50 border-2 border-gray-200 font-pixel text-xs" 
                                                value={editingQuestion.round} onChange={e => setEditingQuestion({...editingQuestion, round: parseInt(e.target.value)})} />
                                          </div>
                                          <div>
                                             <label className="block text-[8px] font-pixel text-gray-400 uppercase tracking-widest mb-1">Correct Answer</label>
                                             <input type="text" className="w-full p-3 bg-gray-50 border-2 border-gray-200 font-pixel text-xs border-green-200" 
                                                value={editingQuestion.correctAnswer || ''} onChange={e => setEditingQuestion({...editingQuestion, correctAnswer: e.target.value})} />
                                          </div>
                                       </div>

                                       <div className="p-4 bg-blue-50 border-2 border-blue-100 rounded">
                                          <h4 className="text-[10px] font-pixel text-blue-800 mb-3 uppercase tracking-tighter">Round 3 Logic Fields</h4>
                                          <div className="space-y-4">
                                             <div>
                                                <label className="block text-[8px] font-pixel text-blue-400 mb-1">QUERY (Shown to Warrior/Mage)</label>
                                                <input type="text" className="w-full p-2 bg-white border-2 border-blue-200 font-pixel text-[10px]" 
                                                   value={editingQuestion.query || ''} onChange={e => setEditingQuestion({...editingQuestion, query: e.target.value})} />
                                             </div>
                                             <div>
                                                <label className="block text-[8px] font-pixel text-blue-400 mb-1">CSV DATA (Table View)</label>
                                                <textarea className="w-full p-2 bg-white border-2 border-blue-200 font-mono text-[10px]" rows={4}
                                                   value={editingQuestion.csvData || ''} onChange={e => setEditingQuestion({...editingQuestion, csvData: e.target.value})} />
                                             </div>
                                          </div>
                                       </div>
                                    </div>

                                    <div className="space-y-4">
                                       <div>
                                          <label className="block text-[8px] font-pixel text-purple-400 uppercase tracking-widest mb-1">Mage Role Prompt</label>
                                          <textarea className="w-full p-3 bg-purple-50 border-2 border-purple-100 font-pixel text-xs focus:border-purple-300 outline-none" rows={4}
                                             value={editingQuestion.mageRolePrompt || ''} onChange={e => setEditingQuestion({...editingQuestion, mageRolePrompt: e.target.value})} />
                                       </div>
                                       <div>
                                          <label className="block text-[8px] font-pixel text-orange-400 uppercase tracking-widest mb-1">Warrior Role Prompt</label>
                                          <textarea className="w-full p-3 bg-orange-50 border-2 border-orange-100 font-pixel text-xs focus:border-orange-300 outline-none" rows={4}
                                             value={editingQuestion.warriorRolePrompt || ''} onChange={e => setEditingQuestion({...editingQuestion, warriorRolePrompt: e.target.value})} />
                                       </div>
                                       <div>
                                          <label className="block text-[8px] font-pixel text-gray-400 uppercase tracking-widest mb-1">Starter Code (Mage Editor)</label>
                                          <textarea className="w-full p-3 bg-gray-900 text-green-400 border-2 border-gray-800 font-mono text-[10px] focus:border-gold outline-none" rows={6}
                                             value={editingQuestion.starterCode || ''} onChange={e => setEditingQuestion({...editingQuestion, starterCode: e.target.value})} />
                                       </div>
                                       <div className="pt-4">
                                          <PixelButton variant="success" className="w-full py-4 text-sm" type="submit">SAVE SYSTEM CHANGES</PixelButton>
                                       </div>
                                    </div>
                                 </form>
                              </PixelCard>
                           ) : (
                              <div className="space-y-6">
                                 {[1, 2, 3].map(roundNum => (
                                    <div key={roundNum} className="space-y-4">
                                       <h3 className="font-pixel text-sm flex items-center gap-3">
                                          <span className="px-3 py-1 bg-gray-800 text-white rounded">ROUND {roundNum}</span>
                                          <div className="flex-1 h-px bg-gray-200"></div>
                                       </h3>
                                       <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                          {questions.filter(q => q.round === roundNum).sort((a,b) => (a.sortOrder||0) - (b.sortOrder||0)).map(q => (
                                             <div key={q._id} onClick={() => setEditingQuestion(q)} className="cursor-pointer group">
                                                <PixelCard variant="surface-2" className="bg-white hover:border-gold transition-colors h-full">
                                                   <div className="flex flex-col h-full">
                                                      <div className="flex justify-between items-start mb-3">
                                                         <span className="text-[8px] font-pixel px-2 py-0.5 bg-gray-100 text-gray-500 uppercase">{q.category}</span>
                                                         <span className="text-[10px] font-pixel text-gold-dark">{q.basePoints} PTS</span>
                                                      </div>
                                                      <h4 className="font-pixel text-xs mb-2 group-hover:text-gold transition-colors">{q.title || 'Untitled Challenge'}</h4>
                                                      <p className="text-[10px] text-gray-500 line-clamp-2 mb-4 flex-1">{q.prompt}</p>
                                                      <div className="flex justify-between items-center border-t pt-3">
                                                         <span className="text-[8px] font-pixel text-gray-400 uppercase">{q.questionType}</span>
                                                         <span className="text-[8px] font-pixel text-gold opacity-0 group-hover:opacity-100 transition-opacity">CLICK TO EDIT →</span>
                                                      </div>
                                                   </div>
                                                </PixelCard>
                                             </div>
                                          ))}
                                          {questions.filter(q => q.round === roundNum).length === 0 && (
                                             <div className="col-span-full py-8 text-center border-2 border-dashed border-gray-200 text-gray-400 font-pixel text-[10px]">
                                                NO CHALLENGES CONFIGURED FOR THIS ROUND
                                             </div>
                                          )}
                                       </div>
                                    </div>
                                 ))}
                              </div>
                           )}
                        </div>
                     )}

                     {activeTab === 'control' && (
                        <div className="space-y-8">
                           <h2 className="font-pixel text-xl">TOURNAMENT CONTROL CENTER</h2>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                              <PixelCard variant="surface-2" className="p-6">
                                 <h3 className="font-pixel text-sm mb-6 border-b pb-2">PHASE MANAGEMENT</h3>
                                 <div className="space-y-4">
                                    {/* ROUND 1 CONTROL */}
                                    <div className={`flex items-center justify-between p-4 border-2 transition-all ${gameStatus === 'SETUP' || gameStatus === 'R1A_ACTIVE' ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-100 opacity-70'
                                       }`}>
                                       <div>
                                          <span className="block font-pixel text-xs text-blue-800 uppercase">ROUND 1: QUALIFIERS</span>
                                          <span className="text-[10px] text-blue-600 font-pixel uppercase font-bold">
                                             {latestTournament?.status === 'setup' ? 'Ready' :
                                                latestTournament?.status === 'r1a_active' ? 'IN PROGRESS' :
                                                   'COMPLETED'}
                                          </span>
                                       </div>
                                       <PixelButton
                                          size="sm"
                                          onClick={() => {
                                             if (latestTournament?.status === 'setup') handleStartRound('r1a');
                                             else if (latestTournament?.status === 'r1a_active') handleStartRound('end_r1a');
                                          }}
                                          variant={latestTournament?.status === 'r1a_active' ? 'danger' : 'primary'}
                                          disabled={latestTournament?.status !== 'setup' && latestTournament?.status !== 'r1a_active'}
                                       >
                                          {latestTournament?.status === 'r1a_active' ? 'END ROUND 1' : 'START ROUND 1'}
                                       </PixelButton>
                                    </div>

                                    {/* CHARACTER REVEAL CONTROL */}
                                    <div className={`flex items-center justify-between p-4 border-2 transition-all ${gameStatus === 'R1A_ENDED' || gameStatus === 'REVEAL' ? 'bg-purple-50 border-purple-200' : 'bg-gray-50 border-gray-100 opacity-70'
                                       }`}>
                                       <div>
                                          <span className="block font-pixel text-xs text-purple-800 uppercase">CHARACTER REVEAL</span>
                                          <span className="text-[10px] text-purple-600 font-pixel uppercase font-bold">
                                             {latestTournament?.status === 'reveal' ? 'LIVE' :
                                                (latestTournament?.status === 'r1a_ended') ? 'READY' : 'LOCKED'}
                                          </span>
                                       </div>
                                       <PixelButton
                                          variant="primary"
                                          size="sm"
                                          disabled={latestTournament?.status !== 'r1a_ended' && latestTournament?.status !== 'reveal'}
                                          onClick={() => handleStartRound('reveal')}
                                       >
                                          {latestTournament?.status === 'reveal' ? 'RE-SYNC REVEAL' : 'TRIGGER REVEAL'}
                                       </PixelButton>
                                    </div>

                                    <div className={`flex items-center justify-between p-4 border-2 transition-all ${gameStatus === 'REVEAL' || gameStatus === 'R1B_ACTIVE' ? 'bg-cyan-50 border-cyan-200' : 'bg-gray-50 border-gray-100 opacity-70'
                                       }`}>
                                       <div>
                                          <span className="block font-pixel text-xs text-cyan-800 uppercase">ROUND 1: FRACTURED</span>
                                          <span className="text-[10px] text-cyan-600 font-pixel uppercase font-bold">
                                             {latestTournament?.status === 'r1b_active' ? 'IN PROGRESS' :
                                                latestTournament?.status === 'reveal' ? 'READY' :
                                                   (latestTournament?.status === 'r1b_ended' || latestTournament?.status === 'r2_active') ? 'COMPLETED' : 'LOCKED'}
                                          </span>
                                       </div>
                                       <PixelButton
                                          variant={latestTournament?.status === 'r1b_active' ? 'danger' : 'primary'}
                                          size="sm"
                                          disabled={latestTournament?.status !== 'reveal' && latestTournament?.status !== 'r1b_active'}
                                          onClick={() => {
                                             if (latestTournament?.status === 'reveal') handleStartRound('r1b');
                                             else if (latestTournament?.status === 'r1b_active') handleStartRound('end_r1b');
                                          }}
                                       >
                                          {latestTournament?.status === 'r1b_active' ? 'END ROUND 1B' : 'START ROUND 1B'}
                                       </PixelButton>
                                    </div>

                                    {/* BOSS RAID CONTROL */}
                                    <div className={`flex items-center justify-between p-4 border-2 transition-all ${gameStatus === 'R1B_ENDED' || gameStatus === 'R2_ACTIVE' ? 'bg-orange-50 border-orange-200' : 'bg-gray-50 border-gray-100 opacity-70'
                                       }`}>
                                       <div>
                                          <span className="block font-pixel text-xs text-orange-800 uppercase">ROUND 2: BOSS RAID</span>
                                          <span className="text-[10px] text-orange-600 font-pixel uppercase font-bold">
                                             {latestTournament?.status === 'r2_active' ? 'IN PROGRESS' :
                                                (latestTournament?.status === 'r1b_ended') ? 'READY' : 'LOCKED'}
                                          </span>
                                       </div>
                                       <PixelButton
                                          size="sm"
                                          onClick={() => {
                                             if (latestTournament?.status === 'r1b_ended') handleStartRound('r2');
                                             else if (latestTournament?.status === 'r2_active') handleStartRound('end_r2');
                                          }}
                                          variant={latestTournament?.status === 'r2_active' ? 'danger' : 'primary'}
                                          disabled={latestTournament?.status !== 'r1b_ended' && latestTournament?.status !== 'r2_active'}
                                       >
                                          {latestTournament?.status === 'r2_active' ? 'END ROUND 2' :
                                             latestTournament?.status === 'r2_ended' ? 'COMPLETED' : 'START ROUND 2'}
                                       </PixelButton>
                                    </div>

                                    {/* ROUND 3 CONTROL */}
                                    <div className={`flex items-center justify-between p-4 border-2 transition-all ${gameStatus === 'R2_ENDED' || gameStatus === 'R3_ACTIVE' || gameStatus === 'R3_ENDED' ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-100 opacity-70'
                                       }`}>
                                       <div>
                                          <span className="block font-pixel text-xs text-red-800 uppercase">ROUND 3: COLOSSEUM</span>
                                          <span className="text-[10px] text-red-600 font-pixel uppercase font-bold">
                                             {latestTournament?.status === 'r3_active' ? 'LIVE' :
                                                latestTournament?.status === 'r3_ended' ? 'COMPLETED' :
                                                   (latestTournament?.status === 'r2_ended') ? 'READY' : 'LOCKED'}
                                          </span>
                                       </div>
                                       <PixelButton
                                          variant={latestTournament?.status === 'r3_active' ? 'danger' : 'primary'}
                                          size="sm"
                                          disabled={latestTournament?.status !== 'r2_ended' && latestTournament?.status !== 'r3_active'}
                                          onClick={() => {
                                             if (latestTournament?.status === 'r2_ended') handleStartRound('r3');
                                             else if (latestTournament?.status === 'r3_active') handleStartRound('end');
                                          }}
                                       >
                                          {latestTournament?.status === 'r3_active' ? 'END ROUND 3' :
                                             latestTournament?.status === 'r3_ended' ? 'COMPLETED' : 'START ROUND 3'}
                                       </PixelButton>
                                    </div>

                                    {/* FINAL RESULTS CONTROL */}
                                    <div className={`flex items-center justify-between p-4 border-2 transition-all ${gameStatus === 'R3_ACTIVE' || gameStatus === 'ENDED' ? 'bg-gold-50 border-gold-200' : 'bg-gray-50 border-gray-100 opacity-70'
                                       }`}>
                                       <div>
                                          <span className="block font-pixel text-xs text-gold-dark uppercase">TOURNAMENT CONCLUSION</span>
                                          <span className="text-[10px] text-gold-600 font-pixel uppercase font-bold">
                                             {latestTournament?.status === 'ended' ? 'FINISHED' :
                                                (latestTournament?.status === 'r3_active') ? 'READY' : 'LOCKED'}
                                          </span>
                                       </div>
                                       <PixelButton
                                          variant="success"
                                          size="sm"
                                          disabled={latestTournament?.status !== 'r3_active' && latestTournament?.status !== 'ended'}
                                          onClick={() => handleStartRound('end')}
                                       >
                                          {latestTournament?.status === 'ended' ? 'RESULTS LIVE' : 'END TOURNAMENT'}
                                       </PixelButton>
                                    </div>
                                 </div>
                              </PixelCard>

                              <PixelCard variant="surface-2" className="p-6">
                                 <h3 className="font-pixel text-sm mb-6 border-b pb-2">SYSTEM CONTROLS</h3>
                                 <div className="grid grid-cols-2 gap-4">
                                    <PixelButton
                                       className={`py-6 flex flex-col gap-2 transition-all ${latestTournament?.isPaused ? 'bg-orange-500 text-white border-orange-700' : ''}`}
                                       onClick={() => handleGlobalAction('pause')}
                                       disabled={latestTournament?.isPaused}
                                    >
                                       <Pause className="w-5 h-5" />
                                       <span className="text-[8px] font-pixel">{latestTournament?.isPaused ? 'SYSTEM PAUSED' : 'PAUSE ALL'}</span>
                                    </PixelButton>
                                    <PixelButton
                                       className={`py-6 flex flex-col gap-2 transition-all ${!latestTournament?.isPaused && latestTournament?.status !== 'setup' ? 'bg-green-500 text-white border-green-700' : ''}`}
                                       onClick={() => handleGlobalAction('resume')}
                                       disabled={!latestTournament?.isPaused}
                                    >
                                       <Play className="w-5 h-5" />
                                       <span className="text-[8px] font-pixel">RESUME ALL</span>
                                    </PixelButton>
                                    <PixelButton variant="danger" className="py-6 flex flex-col gap-2 col-span-2" onClick={() => handleGlobalAction('reset')}>
                                       <RotateCcw className="w-5 h-5" />
                                       <span className="text-[8px] font-pixel">RESET TOURNAMENT</span>
                                    </PixelButton>
                                 </div>
                              </PixelCard>
                           </div>
                        </div>
                     )}

                     {activeTab === 'attacks' && (
                        <div className="space-y-8">
                           <h2 className="font-pixel text-xl">MANUAL BOSS COMMANDS</h2>
                           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                              <PixelCard variant="crimson" className="p-6 bg-crimson/5 border-2">
                                 <div className="flex items-center gap-3 mb-4">
                                    <Sword className="w-6 h-6 text-crimson" />
                                    <h3 className="font-pixel text-sm">OFFENSIVE ABILITIES</h3>
                                 </div>
                                 <div className="space-y-3">
                                    <PixelButton className="w-full text-[10px] py-3 bg-blue-500/10" variant="primary" onClick={() => handleManualAttack('logic_bomb')}>LOGIC BOMB (Keystroke Lag)</PixelButton>
                                    <PixelButton className="w-full text-[10px] py-3 bg-purple-500/10" variant="primary" onClick={() => handleManualAttack('memory_wipe')}>NEURAL FOG (Blurred UI)</PixelButton>
                                    <PixelButton className="w-full text-[10px] py-3 bg-orange-500/10" variant="primary" onClick={() => handleManualAttack('execution_halt')}>EXECUTION HALT (System Slow)</PixelButton>
                                    <PixelButton className="w-full text-[10px] py-3 border-2 border-red-600 shadow-[0_0_15px_rgba(220,38,38,0.5)]" variant="danger" onClick={() => handleManualAttack('system_meltdown')}>ATTACK 4: SYSTEM MELTDOWN (Drains HP)</PixelButton>
                                 </div>
                              </PixelCard>

                              <PixelCard variant="crimson" className="p-6 bg-white border-2">
                                 <div className="flex items-center gap-3 mb-4">
                                    <Users className="w-6 h-6 text-gold-dark" />
                                    <h3 className="font-pixel text-sm">TARGETED STRIKE</h3>
                                 </div>
                                 <select
                                    className="w-full mb-4 p-2 bg-white border-2 border-gold-dark font-pixel text-[10px]"
                                    value={targetTeamId}
                                    onChange={(e) => setTargetTeamId(e.target.value)}
                                 >
                                    <option value="">SELECT TARGET TEAM...</option>
                                    {teams.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                                 </select>
                                 <PixelButton
                                    variant="primary"
                                    className="w-full py-4 text-xs"
                                    onClick={() => handleManualAttack('targeted_strike')}
                                 >
                                    FIRE TARGETED ATTACK
                                 </PixelButton>
                              </PixelCard>

                              <PixelCard variant="cream" className="p-6 bg-white border-2">
                                 <div className="flex items-center gap-3 mb-4">
                                    <AlertCircle className="w-6 h-6 text-sky" />
                                    <h3 className="font-pixel text-sm">ENVIRONMENT EFFECTS</h3>
                                 </div>
                                 <div className="space-y-3">
                                    <PixelButton className="w-full text-[10px] py-3" onClick={() => handleManualAttack('fog_of_war')}>FOG OF WAR</PixelButton>
                                    <PixelButton className="w-full text-[10px] py-3" onClick={() => handleManualAttack('low_gravity')}>LOW GRAVITY</PixelButton>
                                    <PixelButton className="w-full text-[10px] py-3" onClick={() => handleManualAttack('time_dilation')}>TIME DILATION</PixelButton>
                                 </div>
                              </PixelCard>
                           </div>
                           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                              {/* ... existing cards ... */}
                           </div>

                           <h2 className="font-pixel text-xl pt-8 border-t">QUICK TEAM ADJUSTMENTS</h2>
                           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                              {teams.map(team => (
                                 <PixelCard key={team._id} variant="surface-2" className="p-6">
                                    <h4 className="font-pixel text-sm mb-4 border-b pb-2 truncate">{team.name}</h4>
                                    <div className="space-y-4">
                                       <div className="flex justify-between items-center">
                                          <span className="text-[10px] font-pixel">TOKENS: {team.tokens}</span>
                                          <div className="flex gap-2">
                                             <button
                                                onClick={() => adjustTeamData(team._id, 'tokens', 10)}
                                                className="w-8 h-8 bg-gold border-2 border-gold-dark flex items-center justify-center font-pixel text-black"
                                             >+</button>
                                             <button
                                                onClick={() => adjustTeamData(team._id, 'tokens', -10)}
                                                className="w-8 h-8 bg-gray-200 border-2 border-gray-400 flex items-center justify-center font-pixel text-black"
                                             >-</button>
                                          </div>
                                       </div>
                                       <div className="flex justify-between items-center">
                                          <span className="text-[10px] font-pixel">SCORE: {team.score}</span>
                                          <div className="flex gap-2">
                                             <button
                                                onClick={() => adjustTeamData(team._id, 'score', 100)}
                                                className="w-8 h-8 bg-sky border-2 border-sky-dark flex items-center justify-center font-pixel"
                                             >+</button>
                                             <button
                                                onClick={() => adjustTeamData(team._id, 'score', -100)}
                                                className="w-8 h-8 bg-gray-200 border-2 border-gray-400 flex items-center justify-center font-pixel text-black"
                                             >-</button>
                                          </div>
                                       </div>
                                       <div className="pt-4 border-t border-gray-100 space-y-2">
                                          {players.filter(p => p.teamId?._id === team._id || p.teamId === team._id).map(p => (
                                             <div key={p._id} className="flex justify-between items-center text-[8px] font-pixel text-gray-500">
                                                <span>{p.name.toUpperCase()}</span>
                                                <div className="flex gap-3">
                                                   <span className="text-blue-500">S: {p.totalScore || 0}</span>
                                                   <span className="text-gold-dark">T: {p.tokensEarned || 0}</span>
                                                </div>
                                             </div>
                                          ))}
                                       </div>
                                    </div>
                                 </PixelCard>
                              ))}
                           </div>
                        </div>
                     )}

                     {activeTab === 'analytics' && (
                        <div className="space-y-8">
                           <h2 className="font-pixel text-xl">TOURNAMENT REPORTS & ANALYTICS</h2>

                           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                              <PixelCard variant="surface-2" className="p-6 bg-white border-2 border-green-200">
                                 <span className="text-[10px] font-pixel text-gray-500 uppercase">Total Submissions</span>
                                 <div className="text-3xl font-pixel text-green-600 mt-2">{attempts.length}</div>
                              </PixelCard>
                              <PixelCard variant="surface-2" className="p-6 bg-white border-2 border-blue-200">
                                 <span className="text-[10px] font-pixel text-gray-500 uppercase">Avg. Accuracy</span>
                                 <div className="text-3xl font-pixel text-blue-600 mt-2">
                                    {attempts.length > 0
                                       ? Math.round((attempts.filter(a => a.isCorrect).length / attempts.length) * 100)
                                       : 0}%
                                 </div>
                              </PixelCard>
                              <PixelCard variant="surface-2" className="p-6 bg-white border-2 border-gold-200">
                                 <span className="text-[10px] font-pixel text-gray-500 uppercase">Active Teams</span>
                                 <div className="text-3xl font-pixel text-gold-600 mt-2">{teams.length}</div>
                              </PixelCard>
                           </div>

                           <PixelCard variant="surface-2" className="bg-white border-2 border-gray-200 overflow-hidden">
                              <div className="p-4 bg-gray-50 border-b-2 border-gray-200 flex justify-between items-center">
                                 <h3 className="font-pixel text-xs uppercase">Recent Activity Log (Structured Reports)</h3>
                                 <PixelButton variant="primary" size="sm" onClick={fetchData} className="text-[8px] h-8">REFRESH LOG</PixelButton>
                              </div>
                              <div className="overflow-x-auto">
                                 <table className="w-full text-left border-collapse">
                                    <thead>
                                       <tr className="bg-gray-50 border-b-2 border-gray-200">
                                          <th className="p-4 font-pixel text-[8px] text-gray-500 uppercase">Timestamp</th>
                                          <th className="p-4 font-pixel text-[8px] text-gray-500 uppercase">Team</th>
                                          <th className="p-4 font-pixel text-[8px] text-gray-500 uppercase">Player</th>
                                          <th className="p-4 font-pixel text-[8px] text-gray-500 uppercase">Round</th>
                                          <th className="p-4 font-pixel text-[8px] text-gray-500 uppercase">Question</th>
                                          <th className="p-4 font-pixel text-[8px] text-gray-500 uppercase">Result</th>
                                          <th className="p-4 font-pixel text-[8px] text-gray-500 uppercase">Pts</th>
                                       </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                       {attempts.length === 0 ? (
                                          <tr>
                                             <td colSpan={7} className="p-10 text-center font-pixel text-[10px] text-gray-400 uppercase">No activities recorded yet</td>
                                          </tr>
                                       ) : (
                                          attempts.map((attempt) => (
                                             <tr key={attempt._id} className="hover:bg-gray-50 transition-colors">
                                                <td className="p-4 font-mono text-[10px] whitespace-nowrap">
                                                   {new Date(attempt.submittedAt).toLocaleTimeString()}
                                                </td>
                                                <td className="p-4 font-pixel text-[9px] truncate max-w-[120px]">
                                                   {attempt.teamId?.name || 'N/A'}
                                                </td>
                                                <td className="p-4 font-pixel text-[9px] truncate max-w-[120px]">
                                                   {attempt.playerId?.name || 'N/A'}
                                                </td>
                                                <td className="p-4">
                                                   <span className={`px-2 py-1 rounded-none font-pixel text-[8px] ${attempt.questionId?.round === 1 ? 'bg-blue-100 text-blue-700' :
                                                      attempt.questionId?.round === 2 ? 'bg-orange-100 text-orange-700' :
                                                         'bg-red-100 text-red-700'
                                                      }`}>
                                                      R{attempt.questionId?.round}
                                                   </span>
                                                </td>
                                                <td className="p-4 font-pixel text-[9px] text-gray-600 truncate max-w-[200px]">
                                                   {attempt.questionId?.prompt || 'N/A'}
                                                </td>
                                                <td className="p-4">
                                                   <span className={`font-pixel text-[8px] ${attempt.isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                                                      {attempt.isCorrect ? '✅ PASSED' : '❌ FAILED'}
                                                   </span>
                                                </td>
                                                <td className={`p-4 font-pixel text-[9px] font-bold ${attempt.pointsEarned >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                   {attempt.pointsEarned >= 0 ? '+' : ''}{attempt.pointsEarned}
                                                </td>
                                             </tr>
                                          ))
                                       )}
                                    </tbody>
                                 </table>
                              </div>
                           </PixelCard>
                        </div>
                     )}

                     {activeTab === 'settings' && (
                        <div className="space-y-8 max-w-2xl">
                           <h2 className="font-pixel text-xl">SYSTEM SETTINGS</h2>
                           <PixelCard variant="surface-2" className="bg-white p-8 space-y-6">
                              <div className="flex flex-col gap-2">
                                 <label className="font-pixel text-[10px] text-gray-500 uppercase">Tournament Title</label>
                                 <input type="text" defaultValue="CODE ARENA SEASON 3" className="p-4 border-2 border-gray-200 font-pixel text-xs" />
                              </div>
                              <div className="flex flex-col gap-2">
                                 <label className="font-pixel text-[10px] text-gray-500 uppercase">Base Question Timer (Seconds)</label>
                                 <input type="number" defaultValue="60" className="p-4 border-2 border-gray-200 font-pixel text-xs" />
                              </div>
                              <div className="flex items-center justify-between p-4 bg-gray-50 border-2 border-gray-200">
                                 <span className="font-pixel text-xs uppercase">Auto-Advance Rounds</span>
                                 <div className="w-12 h-6 bg-green rounded-full relative p-1 cursor-pointer">
                                    <div className="w-4 h-4 bg-white rounded-full absolute right-1"></div>
                                 </div>
                              </div>
                              <div className="pt-6 border-t flex gap-4">
                                 <PixelButton variant="success" className="px-8">SAVE SETTINGS</PixelButton>
                                 <PixelButton variant="ghost">RESET DEFAULTS</PixelButton>
                              </div>
                           </PixelCard>
                        </div>
                     )}
                  </>
               )}
            </div>
         </main>
      </div>
   );
};

export default AdminDashboard;
