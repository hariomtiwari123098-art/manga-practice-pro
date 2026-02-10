
import React, { useState } from 'react';
import { Difficulty, UserProfile } from '../types';
import { Sparkles, ChevronRight, Palette, Rocket } from 'lucide-react';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

const Mascot = () => (
  <div className="relative mb-12 flex justify-center">
    {/* Floating Animation Wrapper */}
    <div className="animate-float relative">
      <svg viewBox="0 0 100 120" className="w-48 h-48 drop-shadow-2xl filter brightness-105">
        <path d="M50 5 L35 30 L65 30 Z" fill="#e5c07b" />
        <path d="M50 5 L44 15 L56 15 Z" fill="#333" />
        <rect x="35" y="30" width="30" height="50" fill="#ffcc33" />
        <rect x="42" y="30" width="3" height="50" fill="#e5b800" opacity="0.5" />
        <rect x="55" y="30" width="3" height="50" fill="#e5b800" opacity="0.5" />
        <rect x="35" y="80" width="30" height="8" fill="#ddd" />
        <rect x="35" y="82" width="30" height="2" fill="#bbb" />
        <path d="M35 88 Q35 100 50 100 Q65 100 65 88 Z" fill="#ff8a8a" />
        
        {/* Blinking eyes group */}
        <g className="animate-blink">
          <circle cx="43" cy="52" r="4.5" fill="#333" />
          <circle cx="57" cy="52" r="4.5" fill="#333" />
          <circle cx="43" cy="50" r="1.5" fill="white" />
          <circle cx="57" cy="50" r="1.5" fill="white" />
        </g>
        
        <path d="M47 62 Q50 67 53 62" fill="none" stroke="#333" strokeWidth="2.5" strokeLinecap="round" />
        
        {/* Playful sketching lines */}
        <path d="M80 85 Q90 95 85 105" fill="none" stroke="#ff9600" strokeWidth="3" strokeLinecap="round" strokeDasharray="20" className="animate-draw-line" />
      </svg>
      
      {/* Dynamic Sparkles */}
      <div className="absolute -top-2 -right-6 text-yellow-400 animate-sparkle text-3xl">✨</div>
      <div className="absolute top-12 -left-8 text-yellow-400 animate-sparkle-delayed text-2xl">✨</div>
      <div className="absolute -bottom-4 right-10 text-orange-400 animate-sparkle text-xl opacity-60">✨</div>
    </div>
  </div>
);

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.BEGINNER);

  // Fix: Added missing mascotsLocked property to meet UserProfile interface requirements
  const handleFinish = () => {
    onComplete({
      name: name || 'Artist',
      difficulty,
      reminderTime: '21:00',
      onboarded: true,
      theme: 'system',
      primaryColor: '#ff9600',
      avatarType: 'avatar',
      avatarSeed: name || 'Artist',
      mascotsLocked: false,
    });
  };

  return (
    <div className="min-h-screen bg-[#fcfbf7] dark:bg-[#131f24] flex flex-col items-center justify-center p-6 transition-all relative overflow-hidden">
      {/* Background Decorative Accents */}
      <div className="absolute -top-20 -left-20 w-64 h-64 bg-orange-100 dark:bg-orange-900/10 rounded-full blur-3xl opacity-40 animate-pulse" />
      <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-purple-100 dark:bg-purple-900/10 rounded-full blur-3xl opacity-40 animate-pulse delay-1000" />

      <div className="w-full max-w-md relative z-10 flex flex-col h-full">
        {/* Step 1: Mascot & Name Entry */}
        {step === 1 ? (
          <div className="space-y-10 animate-in fade-in zoom-in duration-700">
            <Mascot />
            
            <div className="text-center space-y-3">
              <h1 className="text-5xl font-black text-gray-800 dark:text-gray-100 tracking-tight">
                Sketch<span className="text-[#ff9600]">Streak</span>
              </h1>
              <p className="text-lg font-bold text-gray-500 dark:text-gray-400 max-w-[280px] mx-auto leading-relaxed italic">
                Ready to transform your artistic potential into a daily superpower?
              </p>
            </div>

            <div className="space-y-6 pt-4">
              <div className="relative">
                <label className="absolute -top-3 left-6 bg-[#fcfbf7] dark:bg-[#131f24] px-2 text-[10px] font-black uppercase text-gray-400 tracking-widest z-10">
                  What's your artist tag?
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Picasso Jr"
                  className="w-full p-6 text-xl rounded-[2rem] border-4 border-gray-100 dark:border-gray-800 focus:border-[#ff9600] outline-none bg-white dark:bg-[#1e1e1e] dark:text-gray-100 shadow-xl dark:shadow-none transition-all placeholder:text-gray-300 dark:placeholder:text-gray-700"
                  autoFocus
                />
              </div>

              <button
                disabled={!name.trim()}
                onClick={() => setStep(2)}
                className="w-full group bg-[#ff9600] text-white py-6 rounded-[2rem] font-black text-xl shadow-2xl shadow-orange-200 dark:shadow-none disabled:opacity-50 active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                Let's Go!
                <ChevronRight size={28} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        ) : (
          /* Step 2: Mastery Choice */
          <div className="space-y-8 animate-in fade-in slide-in-from-right duration-500">
             <div className="text-center space-y-2">
                <div className="inline-flex p-3 bg-orange-100 dark:bg-orange-900/30 text-[#ff9600] rounded-2xl mb-4">
                  <Rocket size={32} />
                </div>
                <h2 className="text-3xl font-black text-gray-800 dark:text-gray-100">Pick your starting path</h2>
                <p className="text-gray-500 dark:text-gray-400 font-bold">Don't worry, you'll grow fast!</p>
             </div>

             <div className="space-y-4">
               {[Difficulty.BEGINNER, Difficulty.INTERMEDIATE, Difficulty.ADVANCED].map((level) => (
                 <button
                   key={level}
                   onClick={() => setDifficulty(level)}
                   className={`w-full p-6 rounded-[2rem] border-4 text-left transition-all relative overflow-hidden group active:scale-[0.98] ${
                     difficulty === level 
                       ? 'border-[#ff9600] bg-orange-50 dark:bg-orange-900/20 text-[#ff9600] ring-4 ring-orange-400/10' 
                       : 'border-gray-100 dark:border-gray-800 bg-white dark:bg-[#1e1e1e] text-gray-600 dark:text-gray-400 hover:border-gray-200'
                   }`}
                 >
                   <div className="flex justify-between items-center relative z-10">
                      <div>
                        <div className="text-lg font-black uppercase tracking-tight">{level}</div>
                        <div className="text-sm font-bold opacity-70">
                          {level === Difficulty.BEGINNER ? 'Mastering the basic strokes.' : 
                           level === Difficulty.INTERMEDIATE ? 'Pushing boundaries of form.' : 
                           'Elite challenges for pros.'}
                        </div>
                      </div>
                      {difficulty === level && (
                        <div className="w-8 h-8 bg-[#ff9600] text-white rounded-full flex items-center justify-center animate-in zoom-in">
                          <Rocket size={16} />
                        </div>
                      )}
                   </div>
                 </button>
               ))}
             </div>

             <div className="flex gap-4 pt-4">
               <button
                 onClick={() => setStep(1)}
                 className="flex-1 p-6 rounded-[2rem] font-black text-gray-500 dark:text-gray-400 border-4 border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
               >
                 Back
               </button>
               <button
                 onClick={handleFinish}
                 className="flex-[2] bg-[#ff9600] text-white p-6 rounded-[2rem] font-black text-xl shadow-2xl shadow-orange-200 dark:shadow-none active:scale-95 transition-all flex items-center justify-center gap-2"
               >
                 <Sparkles size={20} />
                 Start Creating
               </button>
             </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(3deg); }
        }
        @keyframes blink {
          0%, 90%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(0.1); }
        }
        @keyframes sparkle {
          0%, 100% { opacity: 0; transform: scale(0.5); }
          50% { opacity: 1; transform: scale(1.2) rotate(15deg); }
        }
        @keyframes draw-line {
          0% { stroke-dashoffset: 20; opacity: 0; }
          50% { stroke-dashoffset: 0; opacity: 1; }
          100% { stroke-dashoffset: -20; opacity: 0; }
        }
        .animate-float { animation: float 5s ease-in-out infinite; }
        .animate-blink { animation: blink 4s ease-in-out infinite; transform-origin: 50% 52%; }
        .animate-sparkle { animation: sparkle 2.5s ease-in-out infinite; }
        .animate-sparkle-delayed { animation: sparkle 2.5s ease-in-out infinite 1.25s; }
        .animate-draw-line { animation: draw-line 3s linear infinite; }
        
        .handwritten { font-family: 'Indie Flower', cursive; }
      `}</style>
    </div>
  );
};

export default Onboarding;
