
import React from 'react';
import { UserStats } from '../types';
import { Flame, Trophy, Clock, Zap, Award, CheckCircle2, Lock, TrendingUp } from 'lucide-react';

interface ProgressProps {
  stats: UserStats;
}

const Progress: React.FC<ProgressProps> = ({ stats }) => {
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const today = new Date();
  const currentDayOfWeek = (today.getDay() + 6) % 7; // Adjusting so Mon is 0
  
  const getDayData = () => {
    return weekDays.map((day, index) => {
      // Find the date for this specific day of the current week
      const d = new Date();
      d.setDate(today.getDate() - (currentDayOfWeek - index));
      const dateStr = d.toDateString();
      return {
        label: day,
        minutes: stats.dailyMinutes[dateStr] || 0,
        isToday: index === currentDayOfWeek
      };
    });
  };

  const weekData = getDayData();
  const totalMinutesThisWeek = weekData.reduce((acc, d) => acc + d.minutes, 0);
  const maxMinutesInWeek = Math.max(...weekData.map(d => d.minutes), 60);

  const tiers = [
    {
      id: 'bronze',
      label: 'Bronze',
      color: 'text-orange-400',
      bgColor: 'bg-orange-400/10',
      items: [
        { id: 'b1', name: 'First Flame', desc: '3-day practice streak', requirement: () => stats.maxStreak >= 3 },
        { id: 'b2', name: 'Getting Started', desc: 'Complete 5 focus sessions', requirement: () => stats.totalDrawings >= 5 },
        { id: 'b3', name: 'First Hour', desc: 'Practice for 60 total minutes', requirement: () => stats.totalMinutes >= 60 },
      ]
    },
    {
      id: 'platinum',
      label: 'Platinum',
      color: 'text-blue-400',
      bgColor: 'bg-blue-400/10',
      items: [
        { id: 'p1', name: 'Unbreakable Will', desc: '30-day practice streak', requirement: () => stats.maxStreak >= 30 },
        { id: 'p2', name: 'Practice Machine', desc: 'Complete 60 focus sessions', requirement: () => stats.totalDrawings >= 60 },
        { id: 'p3', name: '25 Hour Dedication', desc: 'Practice for 1500 total minutes', requirement: () => stats.totalMinutes >= 1500 },
      ]
    },
    {
      id: 'diamond',
      label: 'Diamond',
      color: 'text-cyan-400',
      bgColor: 'bg-cyan-400/10',
      items: [
        { id: 'd1', name: 'Eternal Flame', desc: '60-day practice streak', requirement: () => stats.maxStreak >= 60 },
        { id: 'd2', name: 'Session Master', desc: 'Complete 100 focus sessions', requirement: () => stats.totalDrawings >= 100 },
        { id: 'd3', name: '50 Hour Mastery', desc: 'Practice for 3000 total minutes', requirement: () => stats.totalMinutes >= 3000 },
      ]
    },
    {
      id: 'grand_master',
      label: 'Grand Master',
      color: 'text-red-500',
      bgColor: 'bg-red-500/10',
      items: [
        { id: 'gm1', name: 'Legend of Discipline', desc: '100-day practice streak', requirement: () => stats.maxStreak >= 100 },
        { id: 'gm2', name: 'Relentless Creator', desc: '200 focus sessions', requirement: () => stats.totalDrawings >= 200 },
        { id: 'gm3', name: 'Grand Artist', desc: 'Complete all skill levels', requirement: () => stats.totalDrawings >= 35 },
      ]
    }
  ];

  const totalRewards = tiers.reduce((acc, tier) => acc + tier.items.length, 0);
  const unlockedRewardsCount = tiers.reduce((acc, tier) => acc + tier.items.filter(item => item.requirement()).length, 0);
  const collectionProgress = Math.round((unlockedRewardsCount / totalRewards) * 100);

  const StatCard = ({ icon: Icon, value, label, colorClass, iconBgClass }: { icon: any, value: any, label: string, colorClass: string, iconBgClass: string }) => (
    <div className="bg-[#1e1e1e] p-5 rounded-[2rem] border border-gray-800/40 transition-all hover:border-gray-700 shadow-lg">
      <div className={`w-10 h-10 rounded-xl ${iconBgClass} flex items-center justify-center mb-6`}>
        <Icon size={20} className={colorClass} fill={label.includes('Streak') ? "currentColor" : "none"} />
      </div>
      <div className="text-3xl font-black text-white mb-1 tabular-nums">{value}</div>
      <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest leading-none">{label}</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#131f24] text-white overflow-y-auto pb-32 scrollbar-hide animate-in fade-in duration-500">
      <div className="px-6 pt-10 space-y-10 max-w-md mx-auto">
        <div className="grid grid-cols-2 gap-4">
          <StatCard icon={Flame} value={stats.streak} label="Current Streak" colorClass="text-orange-500" iconBgClass="bg-orange-500/10" />
          <StatCard icon={Trophy} value={stats.maxStreak} label="Longest Streak" colorClass="text-yellow-500" iconBgClass="bg-yellow-500/10" />
          <StatCard icon={Clock} value={stats.totalMinutes} label="Total Minutes" colorClass="text-[#1de9b6]" iconBgClass="bg-[#1de9b6]/10" />
          <StatCard icon={Zap} value={stats.totalDrawings} label="Total Sessions" colorClass="text-blue-400" iconBgClass="bg-blue-400/10" />
        </div>

        {/* This Week Chart - Exactly matches requested design */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xl font-black flex items-center gap-2">
              <TrendingUp className="text-[#1de9b6]" size={20} />
              This Week
            </h2>
            <div className="px-3 py-1 bg-[#1de9b6]/15 text-[#1de9b6] rounded-xl text-xs font-black border border-[#1de9b6]/20 shadow-[0_0_10px_rgba(29,233,182,0.1)]">
              {totalMinutesThisWeek}m
            </div>
          </div>
          
          <div className="bg-[#1e1e1e] p-6 rounded-[2.5rem] border border-gray-800/60 shadow-xl flex flex-col gap-6">
            <div className="h-44 flex items-end justify-between px-1">
              {weekData.map((d, i) => {
                const height = (d.minutes / maxMinutesInWeek) * 100;
                const isActive = d.minutes > 0;
                return (
                  <div key={i} className="flex flex-col items-center flex-1 h-full justify-end px-1.5 group">
                    <div className="w-full flex-1 flex items-end justify-center relative">
                      {isActive && (
                        <div className="absolute -top-6 text-[10px] font-black text-[#1de9b6] opacity-0 group-hover:opacity-100 transition-opacity">
                          {d.minutes}m
                        </div>
                      )}
                      <div 
                        style={{ height: `${Math.max(height, 8)}%` }}
                        className={`w-full max-w-[28px] rounded-full transition-all duration-700 cubic-bezier(0.175, 0.885, 0.32, 1.275) ${isActive ? 'bg-[#1de9b6] shadow-[0_0_15px_rgba(29,233,182,0.4)]' : 'bg-[#1a232e]'}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between px-1 border-t border-gray-800/30 pt-4">
              {weekData.map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                  <span className={`text-[10px] font-black tabular-nums transition-colors duration-500 ${d.minutes > 0 ? 'text-[#1de9b6]' : 'text-gray-600'}`}>
                    {d.minutes > 0 ? d.minutes : ''}
                  </span>
                  <span className={`text-[10px] font-black uppercase tracking-widest transition-colors duration-500 ${d.minutes > 0 ? 'text-gray-400' : 'text-gray-600'}`}>
                    {d.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Rewards Section */}
        <div className="space-y-6 pt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black flex items-center gap-2">
              <Award className="text-orange-400" size={24} /> 
              Mastery Rewards
            </h2>
            <div className="px-3 py-1 bg-orange-400/10 text-orange-400 rounded-lg text-xs font-black">
              {unlockedRewardsCount}/{totalRewards}
            </div>
          </div>
          
          <div className="bg-[#1e1e1e] p-8 rounded-[2.5rem] border border-gray-800 space-y-4 shadow-lg">
            <div className="flex justify-between items-center">
              <span className="text-xs font-black text-gray-300 uppercase tracking-widest">Global Progress</span>
              <span className="text-lg font-black text-orange-400 tabular-nums">{collectionProgress}%</span>
            </div>
            <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden shadow-inner">
              <div 
                className="h-full bg-gradient-to-r from-orange-600 to-orange-400 transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(251,146,60,0.5)]" 
                style={{ width: `${collectionProgress}%` }} 
              />
            </div>
          </div>

          {tiers.map((tier) => (
            <div key={tier.id} className="space-y-4 pt-2">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${tier.color.replace('text', 'bg')}`} />
                  <span className={`text-sm font-black uppercase tracking-widest ${tier.color}`}>{tier.label} Tier</span>
                </div>
              </div>
              <div className="space-y-3">
                {tier.items.map((item) => {
                  const unlocked = item.requirement();
                  return (
                    <div 
                      key={item.id} 
                      className={`p-5 bg-[#1e1e1e] rounded-[1.5rem] border transition-all flex items-center justify-between group shadow-md ${unlocked ? 'border-orange-400/20' : 'border-gray-800/40 opacity-60'}`}
                    >
                      <div className="flex items-center gap-5">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-all ${unlocked ? tier.bgColor + ' ' + tier.color : 'bg-gray-800/50 text-gray-600'}`}>
                          {unlocked ? <CheckCircle2 size={24} /> : <Lock size={20} />}
                        </div>
                        <div className="text-left">
                          <div className={`font-black transition-colors ${unlocked ? 'text-white' : 'text-gray-500'}`}>{item.name}</div>
                          <div className="text-[10px] text-gray-500 font-bold uppercase tracking-tight">{item.desc}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Progress;
