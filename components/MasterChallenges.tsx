
import React from 'react';
import { ArrowLeft, Star, Lock, CheckCircle2 } from 'lucide-react';

interface MasterChallengesProps {
  nodeIndex: number;
  currentStars: number;
  onBack: () => void;
  onComplete: (stars: number) => void;
}

const MasterChallenges: React.FC<MasterChallengesProps> = ({ nodeIndex, currentStars, onBack, onComplete }) => {
  const challenges = [
    { id: 1, title: "Speed Sketch", desc: "Draw today's prompt in under 60 seconds." },
    { id: 2, title: "Blind Contour", desc: "Draw without looking at your paper once!" },
    { id: 3, title: "Miniature Master", desc: "Draw the entire prompt within a 1x1 inch square." }
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#131f24] p-6 flex flex-col max-w-md mx-auto animate-in slide-in-from-right duration-300">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-400 dark:text-gray-500 active:scale-90 transition-transform">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-2xl font-black text-gray-800 dark:text-gray-100">Level {nodeIndex + 1} Mastery</h1>
      </div>

      <div className="flex-1 space-y-6">
        <div className="bg-[var(--primary-color)]/5 border-2 border-[var(--primary-color)]/20 p-6 rounded-[2.5rem] text-center space-y-4">
          <div className="flex justify-center gap-4">
            {[1, 2, 3].map(s => (
              <Star 
                key={s} 
                size={40} 
                fill={s <= currentStars ? "var(--primary-color)" : "none"} 
                className={s <= currentStars ? "text-[var(--primary-color)] drop-shadow-[0_0_10px_var(--primary-color)]" : "text-gray-300"}
              />
            ))}
          </div>
          <p className="text-sm font-bold text-gray-500 dark:text-gray-400">Complete these extreme challenges to earn Mastery Stars and massive XP!</p>
        </div>

        <div className="space-y-4">
          {challenges.map((c, i) => {
            const isCompleted = currentStars > i;
            const isLocked = i > currentStars;

            return (
              <button
                key={c.id}
                disabled={isCompleted || isLocked}
                onClick={() => onComplete(i + 1)}
                className={`w-full p-6 rounded-3xl border-2 flex items-center gap-4 transition-all active:scale-[0.98] ${
                  isCompleted 
                    ? 'bg-green-50 dark:bg-green-900/10 border-green-500/30 opacity-80' 
                    : isLocked 
                    ? 'bg-gray-50 dark:bg-gray-800/50 border-gray-100 dark:border-gray-800 opacity-60 grayscale' 
                    : 'bg-white dark:bg-[#1e1e1e] border-gray-100 dark:border-gray-800 shadow-sm'
                }`}
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${isCompleted ? 'bg-green-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}>
                  {isCompleted ? <CheckCircle2 size={24} /> : isLocked ? <Lock size={20} /> : <Star size={24} className="text-[var(--primary-color)]" />}
                </div>
                <div className="text-left">
                  <div className="font-black text-gray-800 dark:text-gray-100">{c.title}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 font-bold">{c.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="py-6 text-center">
        <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Mastery progress earns 50 bonus XP per star</p>
      </div>
    </div>
  );
};

export default MasterChallenges;
