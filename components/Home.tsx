
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Flame, Star, Trophy, List, Lock, Unlock, Lightbulb, Zap, Trophy as TrophyIcon, RotateCcw, PartyPopper, Move, Coins } from 'lucide-react';
import { UserStats, UserProfile } from '../types';
import { generateDailyPrompt } from '../services/geminiService';

interface HomeProps {
  stats: UserStats;
  profile: UserProfile;
  setStats: React.Dispatch<React.SetStateAction<UserStats>>;
  onStartTimer: () => void;
  onViewProfile: () => void;
  onOpenReferences: () => void;
  onOpenMasterChallenges: (nodeIndex: number) => void;
  onDismissTask: (prompt: string) => void;
}

const SKILL_LEVELS = [
  "Beginner",
  "Novice",
  "Sketcher",
  "Apprentice",
  "Illustrator",
  "Mangaka",
  "Grand Mangaka"
];

const MINI_CHALLENGES = [
  { title: "Circle Sprint", task: "Draw 20 circles of different sizes in 60 seconds. Keep them smooth!", xp: 30, color: "#ff9600", duration: 60 },
  { title: "Hatch Master", task: "Fill a small square with perfectly parallel hatch lines. Don't let them touch!", xp: 40, color: "#1cb0f6", duration: 60 },
  { title: "Blind Contour", task: "Draw your non-dominant hand without looking at the paper for 2 minutes.", xp: 50, color: "#58cc02", duration: 120 },
  { title: "Box Builder", task: "Draw 5 cubes from different perspectives (above, below, side) in 3D space.", xp: 60, color: "#7c3aed", duration: 180 },
  { title: "Gesture Rush", task: "Find a photo of a person and sketch their main action line in 15 seconds.", xp: 80, color: "#f43f5e", duration: 15 },
  { title: "Ink Weight", task: "Draw a single long spiral, varying the pressure to make thick and thin lines.", xp: 100, color: "#06b6d4", duration: 60 },
  { title: "Epic Focal", task: "Sketch a simple scene and use high contrast to lead the eye to one specific spot.", xp: 150, color: "#ff9600", duration: 120 },
];

const STEPS_PER_LEVEL = 5;
const TOTAL_PATH_STEPS = SKILL_LEVELS.length * STEPS_PER_LEVEL;

const PencilMascotArtwork = ({ size = 60 }: { size?: number }) => (
  <svg viewBox="0 0 100 120" width={size} height={size} className="drop-shadow-xl" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" style={{ stopColor: '#FFD93D' }} />
        <stop offset="50%" style={{ stopColor: '#FFC107' }} />
        <stop offset="100%" style={{ stopColor: '#FFA000' }} />
      </linearGradient>
      <linearGradient id="woodGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" style={{ stopColor: '#FFE5B4' }} />
        <stop offset="100%" style={{ stopColor: '#E5C07B' }} />
      </linearGradient>
      <linearGradient id="eraserGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" style={{ stopColor: '#FF8A8A' }} />
        <stop offset="100%" style={{ stopColor: '#F44336' }} />
      </linearGradient>
      <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
        <feOffset dx="0" dy="4" result="offsetblur" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="0.3" />
        </feComponentTransfer>
        <feMerge>
          <feMergeNode />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <g filter="url(#softShadow)">
      <rect x="30" y="35" width="40" height="50" rx="20" fill="url(#bodyGrad)" />
      <rect x="35" y="35" width="10" height="50" rx="5" fill="white" opacity="0.2" />
      <path d="M30 38 L50 10 L70 38 Q50 45 30 38" fill="url(#woodGrad)" />
      <path d="M44 18 L50 10 L56 18 Q50 21 44 18" fill="#333" />
      <rect x="30" y="80" width="40" height="12" fill="#CFD8DC" />
      <rect x="30" y="84" width="40" height="2" fill="#90A4AE" />
      <path d="M30 90 Q30 110 50 110 Q70 110 70 90 Z" fill="url(#eraserGrad)" />
      <g className="animate-pulse">
        <circle cx="40" cy="62" r="5" fill="#333" />
        <circle cx="60" cy="62" r="5" fill="#333" />
        <circle cx="41.5" cy="60" r="1.5" fill="white" />
        <circle cx="61.5" cy="60" r="1.5" fill="white" />
        <circle cx="36" cy="68" r="3" fill="#FF8A8A" opacity="0.6" />
        <circle cx="64" cy="68" r="3" fill="#FF8A8A" opacity="0.6" />
        <path d="M46 72 Q50 76 54 72" fill="none" stroke="#333" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </g>
  </svg>
);

const PathNode = ({ 
  index, 
  status, 
  onClick, 
  isMilestone
}: { 
  index: number; 
  status: 'completed' | 'active' | 'locked'; 
  onClick?: () => void;
  isMilestone: boolean;
}) => {
  const getXOffset = (i: number) => {
    const pattern = [0, 60, 110, 60, 0, -60, -110, -60];
    return pattern[i % pattern.length];
  };

  const currentX = getXOffset(index);
  const nextX = index < TOTAL_PATH_STEPS - 1 ? getXOffset(index + 1) : currentX;

  const colors = {
    completed: { top: 'bg-[var(--primary-color)]', shadow: 'bg-[var(--primary-shadow)]', icon: 'text-white', glowClass: 'animate-soft-glow' },
    active: { top: 'bg-[var(--primary-color)]', shadow: 'bg-[var(--primary-shadow)]', icon: 'text-white', glowClass: 'animate-strong-glow' },
    locked: { top: 'bg-[#e5e5e5] dark:bg-[#37464f]', shadow: 'bg-[#afafaf] dark:bg-[#202b33]', icon: 'text-[#afafaf] dark:text-[#52656d]', glowClass: '' },
    milestone: { top: 'bg-[#ff9600]', shadow: 'bg-[#cc7a00]', icon: 'text-white', glowClass: 'animate-soft-glow-gold' },
    milestoneLocked: { top: 'bg-[#afafaf] dark:bg-[#2a353c]', shadow: 'bg-[#8e8e8e] dark:bg-[#1a2329]', icon: 'text-white/40', glowClass: '' }
  };

  let style = colors[status];
  if (isMilestone) {
    style = status === 'locked' ? colors.milestoneLocked : colors.milestone;
  }

  return (
    <div className="flex w-full justify-center mb-16 relative">
      {index < TOTAL_PATH_STEPS - 1 && (
        <svg 
          className="absolute top-8 left-1/2 -translate-x-1/2 pointer-events-none z-0 overflow-visible" 
          width="300" 
          height="128" 
          viewBox="0 0 300 128" 
          fill="none"
        >
          <path 
            d={`M ${currentX + 150} 0 C ${currentX + 150} 64 ${nextX + 150} 64 ${nextX + 150} 128`} 
            stroke="white" 
            strokeWidth="5" 
            strokeDasharray="8 8" 
            className="opacity-100 dark:opacity-40 drop-shadow-[0_0_2px_rgba(0,0,0,0.1)]"
          />
        </svg>
      )}

      <div className="relative group z-10" style={{ transform: `translateX(${currentX}px)` }}>
        <div className={`${style.shadow} absolute top-[6px] left-0 w-16 h-16 rounded-full transition-colors`} />
        <button 
          onClick={status !== 'locked' ? onClick : undefined}
          className={`relative w-16 h-16 rounded-full flex items-center justify-center transition-all active:top-[4px] active:shadow-none shadow-sm ${style.top} ${status === 'active' ? 'scale-110' : ''} ${style.glowClass}`}
        >
          {isMilestone ? (
            <Trophy size={32} fill="white" className="text-white drop-shadow-sm" />
          ) : status === 'locked' ? (
            <Lock size={20} className={style.icon} fill="currentColor" />
          ) : (
            <Star size={28} fill="white" className="text-white" />
          )}
        </button>
        {status === 'active' && <div className="absolute -top-3 -left-3 w-22 h-22 rounded-full border-4 border-[var(--primary-color)] opacity-20 animate-ping pointer-events-none" />}
      </div>
    </div>
  );
};

const DraggableMascot = ({ 
  bonusStars, 
  initialPos, 
  onDragEnd,
  onClick,
  isLocked 
}: { 
  bonusStars: number, 
  initialPos: {x: number, y: number}, 
  onDragEnd: (pos: {x: number, y: number}) => void,
  onClick: () => void,
  isLocked: boolean
}) => {
  const [pos, setPos] = useState(initialPos);
  const [isDragging, setIsDragging] = useState(false);
  const [hasMoved, setHasMoved] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!isDragging) {
      setPos(initialPos);
    }
  }, [initialPos, isDragging]);

  const handleStart = (clientX: number, clientY: number) => {
    if (isLocked) return;
    setIsDragging(true);
    setHasMoved(false);
    dragStart.current = {
      x: clientX - pos.x,
      y: clientY - pos.y
    };
  };

  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging) return;
    setHasMoved(true);
    const newX = clientX - dragStart.current.x;
    const newY = clientY - dragStart.current.y;
    setPos({ x: newX, y: newY });
  }, [isDragging]);

  const handleEnd = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);
    if (hasMoved) {
      onDragEnd({ x: Math.round(pos.x), y: Math.round(pos.y) });
    }
  }, [isDragging, pos, hasMoved, onDragEnd]);

  useEffect(() => {
    const onGlobalMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const onGlobalMouseUp = () => handleEnd();
    const onGlobalTouchMove = (e: TouchEvent) => handleMove(e.touches[0].clientX, e.touches[0].clientY);
    const onGlobalTouchEnd = () => handleEnd();

    if (isDragging) {
      window.addEventListener('mousemove', onGlobalMouseMove);
      window.addEventListener('mouseup', onGlobalMouseUp);
      window.addEventListener('touchmove', onGlobalTouchMove, { passive: false });
      window.addEventListener('touchend', onGlobalTouchEnd);
    }

    return () => {
      window.removeEventListener('mousemove', onGlobalMouseMove);
      window.removeEventListener('mouseup', onGlobalMouseUp);
      window.removeEventListener('touchmove', onGlobalTouchMove);
      window.removeEventListener('touchend', onGlobalTouchEnd);
    };
  }, [isDragging, handleMove, handleEnd]);

  return (
    <div 
      className={`absolute z-20 flex flex-col items-center gap-2 transition-all ${
        isDragging ? 'scale-110 z-30 cursor-grabbing' : 
        !isLocked ? 'cursor-grab hover:scale-105 active:scale-95' : 'cursor-default'
      }`}
      style={{ 
        top: '50%',
        left: '50%',
        transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))`,
        touchAction: 'none'
      }}
      onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
      onTouchStart={(e) => handleStart(e.touches[0].clientX, e.touches[0].clientY)}
      onClick={(e) => {
        if (!hasMoved) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      <div className="relative group">
        <div className={`relative w-[5.2rem] h-[5.2rem] rounded-full bg-white dark:bg-[#1e1e1e] border-[5px] border-[var(--primary-color)] shadow-[0_12px_30px_rgba(var(--primary-rgb),0.3)] flex items-center justify-center overflow-visible animate-pulse-glow`}>
           <div className={`scale-105 pointer-events-none transition-opacity`}>
             <PencilMascotArtwork size={78} />
           </div>
           
           {!isLocked && (
             <div className="absolute -top-1.5 -right-1.5 p-1.5 rounded-full bg-[var(--primary-color)] text-white shadow-lg animate-bounce duration-1000">
               <Move size={10} />
             </div>
           )}

           {/* Stars: Lowered and adjusted to Medium size as requested */}
           <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 flex items-center justify-center w-full h-12 pointer-events-none">
             <svg viewBox="0 0 100 40" className="w-24 h-12 drop-shadow-md overflow-visible">
               {[
                 { cx: 18, cy: 30, rot: -30, idx: 1 },
                 { cx: 50, cy: 22, rot: 0, idx: 2 },
                 { cx: 82, cy: 30, rot: 30, idx: 3 }
               ].map((s) => {
                 const isLit = s.idx <= bonusStars;
                 return (
                   <g key={s.idx} transform={`translate(${s.cx}, ${s.cy}) rotate(${s.rot})`}>
                     <path 
                       d="M0 -6.5 L2.2 -2.2 L6.5 0 L2.2 2.2 L0 6.5 L-2.2 2.2 L-6.5 0 L-2.2 -2.2 Z" 
                       fill={isLit ? "#FFC107" : "#E0E0E0"}
                       className={`transition-all duration-500 ${isLit ? 'animate-pulse' : 'opacity-40'}`}
                       style={{ 
                         filter: isLit ? 'drop-shadow(0 0 5px #FFD54F)' : 'none',
                         transform: isLit ? 'scale(1.2)' : 'scale(1)'
                       }}
                     />
                   </g>
                 );
               })}
             </svg>
           </div>
        </div>
      </div>
    </div>
  );
};

const MiniChallengeModal = ({ 
  levelIndex, 
  currentStars,
  onClose, 
  onComplete 
}: { 
  levelIndex: number, 
  currentStars: number,
  onClose: () => void, 
  onComplete: (xp: number, starIdx: number) => void 
}) => {
  const challenge = MINI_CHALLENGES[levelIndex];
  const [phase, setPhase] = useState<'info' | 'timer' | 'congrats'>('info');
  const [timeLeft, setTimeLeft] = useState(challenge.duration);

  useEffect(() => {
    let timer: number;
    if (phase === 'timer' && timeLeft > 0) {
      timer = window.setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (phase === 'timer' && timeLeft === 0) {
      setPhase('congrats');
    }
    return () => clearInterval(timer);
  }, [phase, timeLeft]);

  const handleStart = () => {
    setPhase('timer');
    setTimeLeft(challenge.duration);
  };

  const handleRetry = () => {
    setPhase('timer');
    setTimeLeft(challenge.duration);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const currentTaskNum = Math.min(3, currentStars + 1);

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white dark:bg-[#1e1e1e] w-full max-w-sm rounded-[2.5rem] p-8 space-y-8 animate-in zoom-in-95 duration-500 shadow-2xl relative overflow-hidden">
        {phase === 'info' && (
          <>
            <div className="absolute -top-12 -right-12 w-32 h-32 opacity-10 rotate-12" style={{ color: challenge.color }}>
              <TrophyIcon size={120} fill="currentColor" />
            </div>
            <div className="text-center space-y-4">
              <div className="inline-flex p-4 rounded-3xl bg-gray-50 dark:bg-gray-800" style={{ color: challenge.color }}>
                <Zap size={40} fill="currentColor" />
              </div>
              <div className="space-y-1">
                <h2 className="text-2xl font-black text-gray-800 dark:text-gray-100">{challenge.title}</h2>
                <div className="text-xs font-black uppercase tracking-widest opacity-60">
                   Task {currentTaskNum} of 3 • Level Bonus
                </div>
              </div>
              <div className="flex justify-center gap-2">
                {[1, 2, 3].map(i => (
                  <Star 
                    key={i} 
                    size={20} 
                    fill={i <= currentStars ? challenge.color : 'none'} 
                    className={i <= currentStars ? "" : "text-gray-200 dark:text-gray-700"} 
                    style={{ color: i <= currentStars ? challenge.color : undefined }}
                  />
                ))}
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-700">
              <p className="text-sm font-bold text-gray-600 dark:text-gray-300 leading-relaxed text-center italic">
                "{challenge.task}"
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <button onClick={handleStart} disabled={currentStars >= 3} className={`w-full py-5 ${currentStars >= 3 ? 'bg-gray-100 text-gray-400' : 'bg-[var(--primary-color)] text-white'} rounded-2xl font-black text-lg shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2`}>
                {currentStars >= 3 ? "All Missions Done!" : `Start Task ${currentTaskNum} (${formatTime(challenge.duration)})`}
              </button>
              <button onClick={onClose} className="w-full py-4 text-gray-400 font-bold hover:text-gray-600 transition-colors">Maybe later</button>
            </div>
          </>
        )}
        {phase === 'timer' && (
          <div className="text-center space-y-10 py-4">
            <div className="space-y-2"><h2 className="text-xl font-black text-gray-800 dark:text-gray-100 uppercase tracking-widest">Focusing...</h2><p className="text-xs font-bold text-gray-400">Complete the task before time runs out!</p></div>
            <div className="relative w-52 h-52 mx-auto flex items-center justify-center overflow-visible">
              <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full -rotate-90 overflow-visible">
                <circle cx="100" cy="100" r="90" fill="none" stroke="#f1f1f1" strokeWidth="12" strokeLinecap="round" />
                <circle cx="100" cy="100" r="90" fill="none" stroke={challenge.color} strokeWidth="12" strokeDasharray={565.48} strokeDashoffset={565.48 - (565.48 * timeLeft / challenge.duration)} strokeLinecap="round" className="transition-all duration-1000 ease-linear shadow-sm" />
              </svg>
              <div className="text-5xl font-black tabular-nums text-gray-800 dark:text-gray-100 z-10">{formatTime(timeLeft)}</div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-2xl"><p className="text-xs font-bold text-gray-500 italic">"{challenge.task}"</p></div>
            <button onClick={onClose} className="w-full py-4 text-red-400 font-bold active:scale-95 transition-all">Cancel Mission</button>
          </div>
        )}
        {phase === 'congrats' && (
          <div className="text-center space-y-8 py-4 animate-in zoom-in duration-500">
            <div className="w-24 h-24 bg-green-500 text-white rounded-[2rem] mx-auto flex items-center justify-center shadow-xl animate-bounce"><PartyPopper size={48} strokeWidth={2.5} /></div>
            <div className="space-y-2"><h2 className="text-3xl font-black text-gray-800 dark:text-gray-100">Brilliant!</h2><p className="text-sm font-bold text-gray-500 dark:text-gray-400">Mission Accomplished!</p></div>
            <div className="p-6 bg-green-50 dark:bg-green-900/10 rounded-3xl border-2 border-green-500/20"><div className="text-4xl font-black text-green-500 mb-1">+{challenge.xp} XP</div><div className="text-[10px] font-black uppercase text-green-500/60 tracking-widest">Pending Collection</div></div>
            <div className="flex flex-col gap-3">
              <button onClick={() => onComplete(challenge.xp, currentTaskNum)} className="w-full py-5 bg-green-500 text-white rounded-2xl font-black text-lg shadow-xl shadow-green-500/20 active:scale-95 transition-all flex items-center justify-center gap-2">
                Collect {challenge.xp} XP
              </button>
              <button onClick={handleRetry} className="w-full py-4 bg-gray-100 dark:bg-gray-800 text-gray-500 rounded-2xl font-black flex items-center justify-center gap-2 active:scale-95 transition-all">
                <RotateCcw size={18} />Retry Challenge
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const IdeaModal = ({ prompt, onClose }: { prompt: string, onClose: () => void }) => (
  <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
    <div className="bg-white dark:bg-[#1e1e1e] w-full max-w-sm rounded-[2.5rem] p-8 space-y-6 shadow-2xl animate-in zoom-in-95 duration-300 relative overflow-hidden">
      <div className="absolute -top-10 -right-10 w-24 h-24 bg-yellow-400/10 rounded-full blur-xl" />
      <div className="text-center space-y-4"><div className="inline-flex p-4 rounded-3xl bg-yellow-100 dark:bg-yellow-900/30 text-yellow-500"><Lightbulb size={40} fill="currentColor" className="animate-pulse" /></div><div className="space-y-1"><h2 className="text-2xl font-black text-gray-800 dark:text-gray-100">Daily Inspiration</h2><p className="text-xs font-bold uppercase tracking-widest text-gray-400">Keep the streak alive!</p></div></div>
      <div className="bg-gray-50 dark:bg-gray-800/50 p-6 rounded-3xl border-2 border-gray-100 dark:border-gray-800"><p className="text-lg font-bold text-gray-600 dark:text-gray-300 leading-tight handwritten italic text-center">"{prompt}"</p></div>
      <button onClick={onClose} className="w-full py-5 bg-yellow-500 text-white rounded-2xl font-black text-lg shadow-xl shadow-yellow-500/20 active:scale-95 transition-all">Let's Draw!</button>
    </div>
  </div>
);

const Home: React.FC<HomeProps> = ({ stats, profile, setStats, onStartTimer, onViewProfile, onOpenReferences, onOpenMasterChallenges, onDismissTask }) => {
  const [prompt, setPrompt] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [activeMiniChallengeLevel, setActiveMiniChallengeLevel] = useState<number | null>(null);
  const [showIdeaModal, setShowIdeaModal] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedPrompt = localStorage.getItem('today_prompt');
    const savedPromptDate = localStorage.getItem('today_prompt_date');
    const today = new Date().toDateString();
    if (savedPrompt && savedPromptDate === today) {
      setPrompt(savedPrompt);
      setLoading(false);
    } else {
      generateDailyPrompt(profile.difficulty).then(p => {
        if (p) {
          setPrompt(p);
          localStorage.setItem('today_prompt', p);
          localStorage.setItem('today_prompt_date', today);
          setLoading(false);
        }
      });
    }
  }, [profile.difficulty]);

  const todayStr = new Date().toDateString();
  const isCompletedToday = stats.lastDrawingDate === todayStr;
  const currentLevelIndex = Math.min(SKILL_LEVELS.length - 1, Math.floor(stats.totalDrawings / STEPS_PER_LEVEL));
  const currentLevelName = SKILL_LEVELS[currentLevelIndex];

  const AvatarPreview = () => {
    if (profile.avatarType === 'photo' && profile.photoUri) return <img src={profile.photoUri} alt="profile" className="w-full h-full object-cover" />;
    return <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.avatarSeed}`} alt="avatar" className="w-full h-full" />;
  };

  const handleMiniChallengeComplete = (xp: number, starIdx: number) => {
    setStats(prev => {
      const levelIdx = activeMiniChallengeLevel !== null ? activeMiniChallengeLevel : 0;
      const currentStars = prev.bonusProgress[levelIdx] || 0;
      return {
        ...prev,
        xp: prev.xp + xp,
        level: Math.floor((prev.xp + xp) / 100) + 1,
        bonusProgress: { ...prev.bonusProgress, [levelIdx]: Math.max(currentStars, starIdx) }
      };
    });
    setActiveMiniChallengeLevel(null);
  };

  const updateMascotPosition = (levelIdx: number, pos: {x: number, y: number}) => {
    setStats(prev => ({
      ...prev,
      mascotStates: {
        ...prev.mascotStates,
        [levelIdx]: { x: pos.x, y: pos.y }
      }
    }));
  };

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-[#131f24] overflow-hidden transition-colors duration-300">
      <div className="px-6 py-4 flex justify-between items-center bg-white dark:bg-[#131f24] z-50 shadow-sm">
        <div className="flex items-center gap-3">
          {/* Streak with subtle glow */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-500/10 rounded-full border border-orange-500/20 shadow-[0_0_12px_rgba(255,150,0,0.15)]">
            <Flame size={20} fill="#ff9600" stroke="#ff9600" className="drop-shadow-[0_0_6px_rgba(255,150,0,0.6)]" />
            <span className="font-black text-lg text-[#ff9600]">{stats.streak}</span>
          </div>
          {/* Total XP Display */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--primary-color)]/10 rounded-full border border-[var(--primary-color)]/20 transition-all">
             <Coins size={18} className="text-[var(--primary-color)]" />
             <span className="font-black text-sm text-[var(--primary-color)] tabular-nums">{stats.xp} XP</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowIdeaModal(true)} className="w-10 h-10 rounded-full flex items-center justify-center text-yellow-500 bg-yellow-50 dark:bg-yellow-900/10 transition-all active:scale-90 relative"><div className="absolute inset-0 bg-yellow-400/20 rounded-full blur-md animate-pulse" /><Lightbulb size={24} fill="currentColor" className="relative drop-shadow-[0_0_8px_rgba(234,179,8,0.4)]" /></button>
          <button onClick={onViewProfile} className="group relative flex items-center gap-2 active:scale-95 transition-all"><div className="w-10 h-10 rounded-full border-2 border-[var(--primary-color)] overflow-hidden bg-purple-200 shadow-sm"><AvatarPreview /></div></button>
        </div>
      </div>

      <div className="mx-4 mt-2 mb-6 bg-[var(--primary-color)] rounded-2xl flex items-center justify-between p-5 shadow-[0_4px_0_0_var(--primary-shadow)] z-40">
        <div className="text-white">
          <h2 className="text-[11px] font-black uppercase tracking-wider opacity-80">Skill: {currentLevelName}</h2>
          <h1 className="text-xl font-black leading-tight">{isCompletedToday ? "Mission Complete!" : "Step " + (stats.totalDrawings % STEPS_PER_LEVEL + 1) + " of " + STEPS_PER_LEVEL}</h1>
        </div>
        <div className="bg-white/20 p-2 rounded-xl"><List size={24} className="text-white" /></div>
      </div>

      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto pt-4 pb-40 relative scrollbar-hide">
        <div className="flex flex-col items-center">
          {Array.from({ length: TOTAL_PATH_STEPS }).map((_, i) => {
            const levelIdx = Math.floor(i / STEPS_PER_LEVEL);
            const isLevelStart = i % STEPS_PER_LEVEL === 0;
            const isThirdStep = i % STEPS_PER_LEVEL === 2;
            const isMilestone = (i + 1) % STEPS_PER_LEVEL === 0;
            let status: 'completed' | 'active' | 'locked' = 'locked';
            if (i < stats.totalDrawings) status = 'completed';
            else if (i === stats.totalDrawings) status = isCompletedToday ? 'completed' : 'active';
            
            const mascotState = stats.mascotStates[levelIdx] || { x: -170, y: 0 };
            const bonusStars = stats.bonusProgress[levelIdx] || 0;

            return (
              <React.Fragment key={i}>
                {isLevelStart && (
                   <div className="w-full py-16 flex flex-col items-center gap-4">
                     <div className="flex items-center gap-4 w-full px-12"><div className="flex-1 h-[2px] bg-[#e5e5e5] dark:bg-[#37464f]" /><h3 className="font-black text-[#afafaf] dark:text-[#52656d] uppercase text-[15px] tracking-widest whitespace-nowrap">{SKILL_LEVELS[levelIdx]}</h3><div className="flex-1 h-[2px] bg-[#e5e5e5] dark:bg-[#37464f]" /></div>
                   </div>
                )}
                <div className="w-full relative">
                  {isThirdStep && (
                    <DraggableMascot 
                      bonusStars={bonusStars}
                      initialPos={{ x: mascotState.x, y: mascotState.y }}
                      onDragEnd={(pos) => updateMascotPosition(levelIdx, pos)}
                      onClick={() => setActiveMiniChallengeLevel(levelIdx)}
                      isLocked={profile.mascotsLocked}
                    />
                  )}
                  <PathNode index={i} status={status} isMilestone={isMilestone} onClick={() => onStartTimer()} />
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {activeMiniChallengeLevel !== null && (
        <MiniChallengeModal 
          levelIndex={activeMiniChallengeLevel} 
          currentStars={stats.bonusProgress[activeMiniChallengeLevel] || 0}
          onClose={() => setActiveMiniChallengeLevel(null)} 
          onComplete={handleMiniChallengeComplete}
        />
      )}

      {showIdeaModal && <IdeaModal prompt={loading ? "Generating some magic..." : prompt} onClose={() => setShowIdeaModal(false)} />}

      <style>{`
        @keyframes soft-glow { 0% { box-shadow: 0 0 10px 0px var(--primary-color); } 50% { box-shadow: 0 0 20px 4px var(--primary-color); } 100% { box-shadow: 0 0 10px 0px var(--primary-color); } }
        @keyframes soft-glow-gold { 0% { box-shadow: 0 0 10px 0px #ff9600; } 50% { box-shadow: 0 0 20px 4px #ff9600; } 100% { box-shadow: 0 0 10px 0px #ff9600; } }
        @keyframes strong-pulse-glow { 0% { box-shadow: 0 0 15px 0px var(--primary-color); transform: scale(1.1); } 50% { box-shadow: 0 0 35px 8px var(--primary-color); transform: scale(1.15); } 100% { box-shadow: 0 0 15px 0px var(--primary-color); transform: scale(1.1); } }
        @keyframes glow-pulse { 0% { box-shadow: 0 0 0 0 rgba(var(--primary-rgb), 0.4); } 70% { box-shadow: 0 0 0 20px rgba(var(--primary-rgb), 0); } 100% { box-shadow: 0 0 0 0 rgba(var(--primary-rgb), 0); } }
        .animate-soft-glow { animation: soft-glow 3s infinite ease-in-out; }
        .animate-soft-glow-gold { animation: soft-glow-gold 3s infinite ease-in-out; }
        .animate-strong-glow { animation: strong-pulse-glow 2s infinite ease-in-out; }
        .animate-pulse-glow { animation: glow-pulse 2s infinite; }
      `}</style>
    </div>
  );
};

export default Home;
