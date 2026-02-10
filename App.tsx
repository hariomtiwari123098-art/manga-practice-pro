
import React, { useState, useEffect, useRef } from 'react';
import { ViewType, UserStats, UserProfile, Difficulty, ThemeType, ReferenceItem } from './types';
import { INITIAL_STATS, INITIAL_PROFILE, THEME_COLORS } from './constants';
import Navigation from './components/Navigation';
import Home from './components/Home';
import Upload from './components/Upload';
import Progress from './components/Progress';
import Profile from './components/Profile';
import Onboarding from './components/Onboarding';
import MasterChallenges from './components/MasterChallenges';
import Timer from './components/Timer';
import TimerOverlay from './components/TimerOverlay';
import References from './components/References';
import { Trophy, History, Settings as SettingsIcon, Lock, Unlock } from 'lucide-react';

const SKILL_LEVELS = [
  "Beginner",
  "Novice",
  "Sketcher",
  "Apprentice",
  "Illustrator",
  "Mangaka",
  "Grand Mangaka"
];

const App: React.FC = () => {
  const [view, setView] = useState<ViewType>('home');
  const [activeNode, setActiveNode] = useState<number | null>(null);
  const [stats, setStats] = useState<UserStats>(INITIAL_STATS);
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [showReward, setShowReward] = useState<{show: boolean, msg: string}>({show: false, msg: ''});
  
  const [timeLeft, setTimeLeft] = useState(0);
  const [sessionDuration, setSessionDuration] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [references, setReferences] = useState<ReferenceItem[]>([]);

  useEffect(() => {
    let interval: number;
    if (isTimerRunning && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (isTimerRunning && timeLeft === 0) {
      setIsTimerRunning(false);
      handleCompletionLogic("Fantastic focus! You've mastered this practice session.", Math.floor(sessionDuration / 60));
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timeLeft, sessionDuration]);

  useEffect(() => {
    const savedStats = localStorage.getItem('sketchstreak_stats');
    const savedProfile = localStorage.getItem('sketchstreak_profile');
    const savedRefs = localStorage.getItem('sketchstreak_refs');
    
    if (savedStats) setStats(JSON.parse(savedStats));
    if (savedRefs) setReferences(JSON.parse(savedRefs));
    if (savedProfile) {
      const p = JSON.parse(savedProfile);
      setProfile({ ...INITIAL_PROFILE, ...p });
      if (!p.onboarded) setView('onboarding');
    } else {
      setView('onboarding');
    }
  }, []);

  useEffect(() => {
    const applyTheme = (theme: ThemeType) => {
      const root = window.document.documentElement;
      let isDark = theme === 'dark';
      
      if (theme === 'system') {
        isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
      
      if (isDark) {
        root.classList.add('dark');
        document.body.style.backgroundColor = '#131f24';
      } else {
        root.classList.remove('dark');
        document.body.style.backgroundColor = '#ffffff';
      }

      const colorData = THEME_COLORS.find(c => c.hex === profile.primaryColor) || THEME_COLORS[0];
      root.style.setProperty('--primary-color', colorData.hex);
      root.style.setProperty('--primary-shadow', colorData.shadow);
      
      const r = parseInt(colorData.hex.slice(1, 3), 16);
      const g = parseInt(colorData.hex.slice(3, 5), 16);
      const b = parseInt(colorData.hex.slice(5, 7), 16);
      root.style.setProperty('--primary-rgb', `${r}, ${g}, ${b}`);
    };

    applyTheme(profile.theme);
  }, [profile.theme, profile.primaryColor]);

  useEffect(() => {
    if (profile.onboarded) {
      localStorage.setItem('sketchstreak_stats', JSON.stringify(stats));
      localStorage.setItem('sketchstreak_profile', JSON.stringify(profile));
      localStorage.setItem('sketchstreak_refs', JSON.stringify(references));
    }
  }, [stats, profile, references]);

  const handleOnboarding = (newProfile: UserProfile) => {
    setProfile(newProfile);
    setView('home');
  };

  const handleCompletionLogic = (feedback: string, minutes: number = 15) => {
    const today = new Date().toDateString();
    setStats(prev => {
      const alreadyDone = prev.lastDrawingDate === today;
      const newHistory = { ...prev.history, [today]: true };
      const newStreak = alreadyDone ? prev.streak : prev.streak + 1;
      const newMaxStreak = Math.max(prev.maxStreak, newStreak);
      const newXP = prev.xp + 20;
      const newLevel = Math.floor(newXP / 100) + 1;
      const newTotal = prev.totalDrawings + 1;
      
      const dailyMinutes = { ...prev.dailyMinutes };
      dailyMinutes[today] = (dailyMinutes[today] || 0) + minutes;
      const totalMinutes = prev.totalMinutes + minutes;

      return {
        ...prev,
        history: newHistory,
        streak: newStreak,
        maxStreak: newMaxStreak,
        xp: newXP,
        level: newLevel,
        totalDrawings: newTotal,
        totalMinutes: totalMinutes,
        dailyMinutes: dailyMinutes,
        lastDrawingDate: today,
      };
    });

    setShowReward({ show: true, msg: feedback });
    setTimeout(() => setShowReward({ show: false, msg: '' }), 5000);
  };

  const handleSubmission = (image: string, feedback: string) => {
    handleCompletionLogic(feedback);
    setView('home');
  };

  const handleMasterComplete = (nodeIndex: number, starCount: number) => {
    setStats(prev => ({
      ...prev,
      xp: prev.xp + (starCount * 50),
      level: Math.floor((prev.xp + (starCount * 50)) / 100) + 1,
      masterProgress: {
        ...prev.masterProgress,
        [nodeIndex]: Math.max(prev.masterProgress[nodeIndex] || 0, starCount)
      }
    }));
    setView('home');
    setShowReward({ show: true, msg: `Level Mastery! You've earned ${starCount} stars.` });
    setTimeout(() => setShowReward({ show: false, msg: '' }), 4000);
  };

  const handleDismissTask = (prompt: string) => {
    const today = new Date().toDateString();
    setStats(prev => {
      if (prev.dismissedTaskDate === today) return prev;
      return {
        ...prev,
        dismissedTaskDate: today,
        taskHistory: [...(prev.taskHistory || []), { date: today, prompt }]
      };
    });
  };

  const toggleMascotsLock = () => {
    setProfile(prev => ({
      ...prev,
      mascotsLocked: !prev.mascotsLocked
    }));
    const isNowLocked = !profile.mascotsLocked;
    setShowReward({ 
      show: true, 
      msg: isNowLocked ? `Pencil Icons Locked!` : `Pencil Icons Unlocked!` 
    });
    setTimeout(() => setShowReward({ show: false, msg: '' }), 2000);
  };

  if (view === 'onboarding') {
    return <Onboarding onComplete={handleOnboarding} />;
  }

  return (
    <div className="min-h-screen pb-20 relative transition-colors duration-300 dark:bg-[#131f24]">
      {view === 'home' && (
        <Home 
          stats={stats} 
          profile={profile} 
          setStats={setStats}
          onStartTimer={() => setView('timer')} 
          onViewProfile={() => setView('profile')}
          onOpenReferences={() => setView('references')}
          onOpenMasterChallenges={(node) => {
            setActiveNode(node);
            setView('master_challenges');
          }}
          onDismissTask={handleDismissTask}
        />
      )}
      {view === 'timer' && (
        <Timer 
          timeLeft={timeLeft}
          isTimerRunning={isTimerRunning}
          onStart={(seconds) => { setTimeLeft(seconds); setSessionDuration(seconds); setIsTimerRunning(true); }}
          onStop={() => setIsTimerRunning(false)}
          onResume={() => setIsTimerRunning(true)}
          onBack={() => { setView('home'); setIsTimerRunning(false); setTimeLeft(0); }} 
          onComplete={() => {}}
          onNextLevel={() => setView('home')}
          onUploadArt={() => setView('upload')}
        />
      )}
      {view === 'upload' && <Upload onCancel={() => setView('home')} onSubmit={handleSubmission} />}
      {view === 'progress' && <Progress stats={stats} />}
      {view === 'profile' && <Profile stats={stats} profile={profile} setProfile={setProfile} />}
      {view === 'references' && <References references={references} setReferences={setReferences} onBack={() => setView('home')} />}
      {view === 'master_challenges' && activeNode !== null && (
        <MasterChallenges 
          nodeIndex={activeNode} 
          onBack={() => setView('home')} 
          onComplete={(stars) => handleMasterComplete(activeNode, stars)}
          currentStars={stats.masterProgress[activeNode] || 0}
        />
      )}
      {view === 'settings' && (
        <div className="px-6 pt-10 pb-32 space-y-6 max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 h-full overflow-y-auto scrollbar-hide text-gray-800 dark:text-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[var(--primary-color)] rounded-xl text-white shadow-lg"><SettingsIcon size={24} /></div>
            <h1 className="text-3xl font-black">Settings</h1>
          </div>
          
          <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 space-y-4 shadow-sm transition-colors">
            <h2 className="font-bold flex items-center gap-2">
              <History size={18} className="text-[var(--primary-color)]" />
              Task History
            </h2>
            <div className="space-y-3 max-h-40 overflow-y-auto pr-2 scrollbar-hide">
              {stats.taskHistory && stats.taskHistory.length > 0 ? (
                [...stats.taskHistory].reverse().map((item, idx) => (
                  <div key={idx} className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-800">
                    <div className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-tight">{item.date}</div>
                    <div className="text-xs font-bold text-gray-600 dark:text-gray-300 italic">"{item.prompt}"</div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-400 dark:text-gray-600 text-center py-8">No dismissed tasks yet.</p>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 space-y-4 shadow-sm transition-colors">
            <div className="flex items-center gap-2">
              <Lock size={18} className="text-[var(--primary-color)]" />
              <h2 className="font-bold">Icon Management</h2>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed mb-4">
              Lock all pencil icons to keep them in their current positions, or unlock them to reposition.
            </p>
            
            <button 
              onClick={toggleMascotsLock}
              className={`w-full p-5 rounded-2xl flex items-center justify-between transition-all active:scale-95 ${profile.mascotsLocked ? 'bg-[var(--primary-color)] text-white shadow-lg' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}
            >
              <div className="flex items-center gap-3">
                {profile.mascotsLocked ? <Lock size={20} fill="currentColor" /> : <Unlock size={20} />}
                <span className="font-black uppercase tracking-widest text-sm">
                  {profile.mascotsLocked ? 'Locked' : 'Unlocked'}
                </span>
              </div>
              <div className={`w-12 h-6 rounded-full relative transition-colors ${profile.mascotsLocked ? 'bg-white/30' : 'bg-gray-300 dark:bg-gray-700'}`}>
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${profile.mascotsLocked ? 'right-1' : 'left-1'}`} />
              </div>
            </button>
          </div>

          <div className="pt-4">
             <button 
              onClick={() => { if(confirm('Are you sure? This will erase all drawings, streaks, and data.')) { localStorage.clear(); window.location.reload(); }}}
              className="w-full text-red-500 dark:text-red-400 text-sm font-black py-4 border-2 border-red-500/10 rounded-2xl hover:bg-red-50 dark:hover:bg-red-900/10 transition-all"
            >
              Clear All Data & Progress
            </button>
          </div>
        </div>
      )}

      {showReward.show && (
        <div className="fixed top-8 left-4 right-4 z-[100] animate-in slide-in-from-top-full duration-500">
          <div className="bg-white dark:bg-[#1e1e1e] p-5 rounded-[2rem] shadow-2xl border border-[var(--primary-color)]/20 flex items-center gap-4">
            <div className="bg-[var(--primary-color)] p-3 rounded-2xl text-white"><Trophy size={24} /></div>
            <div className="flex-1">
              <h4 className="font-black text-sm text-gray-800 dark:text-gray-100 uppercase tracking-tight">Status Update</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-bold italic">"{showReward.msg}"</p>
            </div>
          </div>
        </div>
      )}

      {isTimerRunning && view === 'references' && <TimerOverlay timeLeft={timeLeft} onExpand={() => setView('timer')} />}

      {(view !== 'upload' && view !== 'master_challenges' && view !== 'timer') && <Navigation currentView={view} setView={setView} />}
      
      <style>{`
        :root {
          --primary-color: #7c3aed;
          --primary-shadow: #5b21b6;
        }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default App;
