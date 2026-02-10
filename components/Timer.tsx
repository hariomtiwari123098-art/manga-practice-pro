
import React, { useState, useEffect } from 'react';
import { ArrowLeft, Play, Timer as TimerIcon, CheckCircle, Camera, ChevronRight, PartyPopper, X } from 'lucide-react';

interface TimerProps {
  timeLeft: number;
  isTimerRunning: boolean;
  onStart: (seconds: number) => void;
  onStop: () => void;
  onResume: () => void;
  onBack: () => void;
  onComplete: () => void;
  onNextLevel: () => void;
  onUploadArt: () => void;
}

const Timer: React.FC<TimerProps> = ({ 
  timeLeft, 
  isTimerRunning, 
  onStart, 
  onStop, 
  onResume,
  onBack, 
  onComplete, 
  onNextLevel, 
  onUploadArt 
}) => {
  const [stage, setStage] = useState<'selection' | 'countdown' | 'celebration'>('selection');
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [customMinutes, setCustomMinutes] = useState('');
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  // Handle stage transitions based on global timer state
  useEffect(() => {
    if (isTimerRunning && timeLeft > 0) {
      setStage('countdown');
    } else if (timeLeft === 0 && isTimerRunning === false && stage === 'countdown') {
      setStage('celebration');
    }
  }, [isTimerRunning, timeLeft, stage]);

  const timerPresets = [
    { label: '5 min', value: 5 * 60 },
    { label: '15 min', value: 15 * 60 },
    { label: '30 min', value: 30 * 60 },
    { label: '60 min', value: 60 * 60 },
  ];

  const handleStart = (seconds: number) => {
    setTotalSeconds(seconds);
    onStart(seconds);
    setStage('countdown');
  };

  const handleEndEarlyClick = () => {
    setShowCancelConfirm(true);
    onStop(); // Pause the timer globally
  };

  const handleResume = () => {
    setShowCancelConfirm(false);
    onResume(); // Resume from exact point
  };

  const handleStopDrawing = () => {
    setShowCancelConfirm(false);
    onBack(); // Navigate back to path
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  if (stage === 'selection') {
    return (
      <div className="min-h-screen bg-white dark:bg-[#131f24] p-6 flex flex-col max-w-md mx-auto animate-in slide-in-from-right duration-300">
        <div className="flex items-center gap-4 mb-10">
          <button onClick={onBack} className="p-2 -ml-2 text-gray-400 dark:text-gray-500 active:scale-90 transition-transform">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-black text-gray-800 dark:text-gray-100">Set Timer</h1>
        </div>

        <div className="flex-1 space-y-8">
          <div className="bg-[var(--primary-color)]/5 border-2 border-[var(--primary-color)]/20 p-8 rounded-[2.5rem] text-center space-y-4">
            <div className="w-20 h-20 bg-white dark:bg-[#1e1e1e] rounded-3xl mx-auto flex items-center justify-center shadow-sm text-[var(--primary-color)]">
              <TimerIcon size={40} strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-xl font-black text-gray-800 dark:text-gray-100">Practice Session</h2>
              <p className="text-sm font-bold text-gray-400 dark:text-gray-500">How long would you like to draw?</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {timerPresets.map(p => (
              <button
                key={p.value}
                onClick={() => handleStart(p.value)}
                className="p-6 bg-white dark:bg-[#1e1e1e] border-2 border-gray-100 dark:border-gray-800 rounded-3xl font-black text-gray-700 dark:text-gray-200 hover:border-[var(--primary-color)] active:scale-95 transition-all text-lg shadow-sm"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="pt-4">
            <div className="relative">
              <input
                type="number"
                placeholder="Custom minutes..."
                value={customMinutes}
                onChange={(e) => setCustomMinutes(e.target.value)}
                className="w-full p-5 pl-6 rounded-3xl bg-white dark:bg-[#1e1e1e] border-2 border-gray-100 dark:border-gray-800 outline-none focus:border-[var(--primary-color)] font-bold text-gray-800 dark:text-gray-100 transition-all shadow-sm"
              />
              <button
                disabled={!customMinutes || isNaN(Number(customMinutes)) || Number(customMinutes) <= 0}
                onClick={() => handleStart(Number(customMinutes) * 60)}
                className="absolute right-3 top-3 bottom-3 px-6 bg-[var(--primary-color)] text-white rounded-2xl font-black shadow-lg shadow-[var(--primary-color)]/20 disabled:opacity-30 disabled:shadow-none active:scale-95 transition-all"
              >
                Start
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-[10px] font-black uppercase text-gray-300 tracking-widest pb-8">Focus mode: No interruptions</p>
      </div>
    );
  }

  if (stage === 'countdown') {
    const progress = totalSeconds > 0 ? (timeLeft / totalSeconds) * 100 : 0;
    // Math for SVG circle: 2 * PI * r
    // r = 120, cx = 144, cy = 144
    const circumference = 753.98;

    return (
      <div className="min-h-screen bg-[var(--primary-color)] p-8 flex flex-col items-center justify-center text-white overflow-hidden relative">
        <div className="w-full max-w-sm space-y-16 flex flex-col items-center px-4">
          <div className="relative w-72 h-72 flex items-center justify-center">
             <svg 
               viewBox="0 0 288 288" 
               className="absolute inset-0 w-full h-full -rotate-90 overflow-visible"
             >
                <circle 
                  cx="144" 
                  cy="144" 
                  r="120" 
                  fill="transparent" 
                  stroke="rgba(255,255,255,0.15)" 
                  strokeWidth="12" 
                />
                <circle 
                  cx="144" 
                  cy="144" 
                  r="120" 
                  fill="transparent" 
                  stroke="white" 
                  strokeWidth="12" 
                  strokeLinecap="round" 
                  strokeDasharray={circumference} 
                  strokeDashoffset={circumference - (circumference * progress / 100)} 
                  className="transition-all duration-1000 ease-linear" 
                />
             </svg>
             <div className="text-7xl font-black tabular-nums drop-shadow-lg">{formatTime(timeLeft)}</div>
          </div>

          <div className="text-center space-y-4">
            <h2 className="text-3xl font-black drop-shadow-sm">Draw Free</h2>
            <p className="text-white/80 font-bold italic text-lg leading-relaxed">"Every stroke is a step toward your masterpiece."</p>
          </div>

          <div className="space-y-6 w-full flex flex-col items-center">
            <button 
              onClick={handleEndEarlyClick}
              className="px-10 py-5 bg-white/10 hover:bg-white/20 rounded-[1.5rem] font-black transition-all border border-white/10 active:scale-95"
            >
              End Session Early
            </button>
            <p className="text-center text-xs font-bold text-white/50 tracking-wider">Library references are available while drawing!</p>
          </div>
        </div>

        {/* Emotionally expressive cancel confirmation */}
        {showCancelConfirm && (
           <div className="fixed inset-0 z-[300] bg-black/40 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
             <div className="bg-white dark:bg-[#1e1e1e] w-full max-w-xs rounded-[2.5rem] p-8 text-center space-y-6 shadow-2xl animate-in zoom-in-95 duration-300">
                <div className="text-6xl animate-bounce">😔</div>
                <div className="space-y-2">
                  <h3 className="text-xl font-black text-gray-800 dark:text-gray-100">Oh no...</h3>
                  <p className="text-sm font-bold text-gray-500 dark:text-gray-400">
                    We'll miss seeing your progress! Remember, consistency is key. Are you sure you want to stop now?
                  </p>
                </div>
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={handleStopDrawing}
                    className="w-full py-4 bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 rounded-2xl font-black hover:text-red-500 transition-colors"
                  >
                    Yes, stop drawing
                  </button>
                  <button 
                    onClick={handleResume}
                    className="w-full py-4 bg-[var(--primary-color)] text-white rounded-2xl font-black shadow-lg shadow-[var(--primary-color)]/20 active:scale-95"
                  >
                    Keep Going!
                  </button>
                </div>
             </div>
           </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#131f24] p-8 flex flex-col items-center justify-center max-w-md mx-auto animate-in zoom-in-95 duration-500 overflow-hidden relative">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 40 }).map((_, i) => (
          <div 
            key={i} 
            className="confetti-piece"
            style={{
              left: `${Math.random() * 100}%`,
              backgroundColor: ['#ff9600', '#1cb0f6', '#7c3aed', '#58cc02'][Math.floor(Math.random() * 4)],
              animationDelay: `${Math.random() * 3}s`,
              width: `${Math.random() * 10 + 5}px`,
              height: `${Math.random() * 10 + 5}px`
            }}
          />
        ))}
      </div>

      <div className="text-center space-y-10 z-10 w-full">
        <div className="w-24 h-24 bg-green-500 text-white rounded-[2rem] mx-auto flex items-center justify-center shadow-xl animate-bounce">
          <PartyPopper size={48} strokeWidth={2.5} />
        </div>
        
        <div className="space-y-4">
          <h1 className="text-4xl font-black text-gray-800 dark:text-gray-100">Congratulations!</h1>
          <p className="text-gray-500 dark:text-gray-400 font-bold">You've successfully completed your drawing session. Your skills are growing every minute!</p>
        </div>

        <div className="space-y-4 w-full">
          <button
            onClick={onNextLevel}
            className="w-full bg-[var(--primary-color)] text-white p-6 rounded-3xl font-black text-xl shadow-lg shadow-[var(--primary-color)]/20 active:scale-95 transition-all flex items-center justify-center gap-3"
          >
            Go to Next Level
            <ChevronRight size={24} strokeWidth={3} />
          </button>
          
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={onUploadArt}
              className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 p-5 rounded-3xl font-bold active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <Camera size={20} />
              Upload Photo
            </button>
            <button
              onClick={onBack}
              className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 p-5 rounded-3xl font-bold active:scale-95 transition-all"
            >
              Back to Path
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .confetti-piece {
          position: absolute;
          top: -20px;
          opacity: 0.7;
          border-radius: 2px;
          animation: fall linear forwards 3s infinite;
        }

        @keyframes fall {
          0% { transform: translateY(0) rotate(0); opacity: 1; }
          100% { transform: translateY(100vh) rotate(360deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default Timer;
