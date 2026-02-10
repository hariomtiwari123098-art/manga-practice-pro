
import React, { useState, useRef } from 'react';
import { UserStats, UserProfile } from '../types';
import { BADGES, THEME_COLORS } from '../constants';
import { Camera, Edit2, Palette, ChevronRight, User as UserIcon, Check } from 'lucide-react';

interface ProfileProps {
  stats: UserStats;
  profile: UserProfile;
  setProfile: (profile: UserProfile) => void;
}

const Profile: React.FC<ProfileProps> = ({ stats, profile, setProfile }) => {
  const [editingAvatar, setEditingAvatar] = useState(false);
  const [editingTheme, setEditingTheme] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setProfile({
          ...profile,
          avatarType: 'photo',
          photoUri: event.target?.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const updateAvatarSeed = (part: string, val: string) => {
    // Basic seed manipulation for DiceBear Avataaars
    // In a real app, this would be a more complex mapping
    setProfile({
      ...profile,
      avatarType: 'avatar',
      avatarSeed: `${profile.avatarSeed}_${part}${val}`
    });
  };

  const AvatarDisplay = () => {
    if (profile.avatarType === 'photo' && profile.photoUri) {
      return <img src={profile.photoUri} alt="profile" className="w-full h-full object-cover" />;
    }
    return <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.avatarSeed}`} alt="avatar" className="w-full h-full" />;
  };

  return (
    <div className="px-6 pt-10 pb-32 space-y-8 max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 h-full overflow-y-auto scrollbar-hide">
      
      {/* Profile Header */}
      <div className="flex flex-col items-center text-center space-y-6">
        <div className="relative group">
          <div className="w-32 h-32 rounded-full border-4 border-[var(--primary-color)] overflow-hidden bg-purple-100 shadow-xl transition-transform group-active:scale-95">
            <AvatarDisplay />
          </div>
          <button 
            onClick={() => setEditingAvatar(true)}
            className="absolute bottom-0 right-0 bg-[var(--primary-color)] text-white p-2 rounded-full border-4 border-white dark:border-[#131f24] shadow-lg active:scale-90 transition-all"
          >
            <Camera size={20} />
          </button>
        </div>
        
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-gray-800 dark:text-gray-100">{profile.name}</h1>
          <div className="flex items-center justify-center gap-2">
            <div className="px-3 py-1 bg-[var(--primary-color)]/10 text-[var(--primary-color)] rounded-full text-xs font-black uppercase tracking-widest">
              Level {stats.level}
            </div>
            <div className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 rounded-full text-xs font-black uppercase tracking-widest">
              {profile.difficulty}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Settings Section */}
      <div className="space-y-3">
        <button 
          onClick={() => setEditingTheme(true)}
          className="w-full flex items-center justify-between p-5 bg-white dark:bg-[#1e1e1e] rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm active:scale-[0.98] transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-2xl bg-[var(--primary-color)] flex items-center justify-center text-white shadow-sm">
              <Palette size={22} />
            </div>
            <div className="text-left">
              <div className="font-bold text-gray-800 dark:text-gray-100">Primary Theme</div>
              <div className="text-xs text-gray-400 dark:text-gray-500">Customize app-wide colors</div>
            </div>
          </div>
          <ChevronRight size={20} className="text-gray-300" />
        </button>

        <button 
          onClick={() => setEditingAvatar(true)}
          className="w-full flex items-center justify-between p-5 bg-white dark:bg-[#1e1e1e] rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm active:scale-[0.98] transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-2xl bg-[#1cb0f6] flex items-center justify-center text-white shadow-sm">
              <UserIcon size={22} />
            </div>
            <div className="text-left">
              <div className="font-bold text-gray-800 dark:text-gray-100">Avatar Studio</div>
              <div className="text-xs text-gray-400 dark:text-gray-500">Edit character or upload photo</div>
            </div>
          </div>
          <ChevronRight size={20} className="text-gray-300" />
        </button>
      </div>

      {/* Badges Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-black text-gray-800 dark:text-gray-100 text-xl">My Collection</h2>
          <span className="text-xs font-bold text-[var(--primary-color)] uppercase tracking-wider">{stats.badges.length}/{BADGES.length} Unlocked</span>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {BADGES.map((badge) => {
            const isUnlocked = stats.badges.includes(badge.id);
            return (
              <div 
                key={badge.id}
                className={`p-5 rounded-[2.5rem] border transition-all flex flex-col items-center text-center space-y-3 ${
                  isUnlocked 
                    ? 'bg-white dark:bg-[#1e1e1e] border-[var(--primary-color)]/20 shadow-sm' 
                    : 'bg-gray-50 dark:bg-gray-800/30 border-gray-100 dark:border-gray-800 opacity-50 grayscale'
                }`}
              >
                <div className="text-4xl">{badge.icon}</div>
                <div>
                  <div className="font-black text-sm text-gray-800 dark:text-gray-100 leading-tight mb-1">{badge.name}</div>
                  <div className="text-[10px] text-gray-500 dark:text-gray-500 leading-tight px-2">{badge.description}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Avatar Studio Modal */}
      {editingAvatar && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-end sm:items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-[#1e1e1e] w-full max-w-md rounded-[2.5rem] p-8 space-y-8 animate-in slide-in-from-bottom-10 duration-500">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-black text-gray-800 dark:text-gray-100">Avatar Studio</h2>
              <button onClick={() => setEditingAvatar(false)} className="text-gray-400 hover:text-gray-600"><Check size={28} /></button>
            </div>

            <div className="flex justify-center">
               <div className="w-32 h-32 rounded-full border-4 border-[var(--primary-color)] overflow-hidden bg-purple-100">
                  <AvatarDisplay />
               </div>
            </div>

            <div className="space-y-6">
               <div className="flex gap-4">
                  <button 
                    onClick={() => setProfile({...profile, avatarType: 'avatar'})}
                    className={`flex-1 py-3 rounded-2xl font-bold border-2 transition-all ${profile.avatarType === 'avatar' ? 'border-[var(--primary-color)] bg-[var(--primary-color)]/5 text-[var(--primary-color)]' : 'border-gray-100 dark:border-gray-800 text-gray-400'}`}
                  >
                    Avatar
                  </button>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className={`flex-1 py-3 rounded-2xl font-bold border-2 transition-all ${profile.avatarType === 'photo' ? 'border-[var(--primary-color)] bg-[var(--primary-color)]/5 text-[var(--primary-color)]' : 'border-gray-100 dark:border-gray-800 text-gray-400'}`}
                  >
                    Upload Photo
                  </button>
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
               </div>

               {profile.avatarType === 'avatar' && (
                 <div className="space-y-4">
                    <div>
                      <div className="text-xs font-black uppercase text-gray-400 dark:text-gray-600 mb-2">Shuffle Styles</div>
                      <div className="flex flex-wrap gap-2">
                        {['hair', 'face', 'accessories', 'body'].map(p => (
                          <button 
                            key={p} 
                            onClick={() => updateAvatarSeed(p, Math.random().toString(36).substring(7))}
                            className="px-4 py-2 bg-gray-50 dark:bg-gray-800 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-gray-700 active:scale-95 transition-all"
                          >
                            New {p}
                          </button>
                        ))}
                      </div>
                    </div>
                    <button 
                      onClick={() => setProfile({...profile, avatarSeed: Math.random().toString(36).substring(7)})}
                      className="w-full py-4 bg-[var(--primary-color)] text-white rounded-2xl font-black shadow-lg shadow-[var(--primary-color)]/20 active:scale-95 transition-all"
                    >
                      Surprise Me! 🎲
                    </button>
                 </div>
               )}
            </div>
          </div>
        </div>
      )}

      {/* Theme Picker Modal */}
      {editingTheme && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-end sm:items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-[#1e1e1e] w-full max-w-md rounded-[2.5rem] p-8 space-y-8 animate-in slide-in-from-bottom-10 duration-500">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-black text-gray-800 dark:text-gray-100">App Theme</h2>
              <button onClick={() => setEditingTheme(false)} className="text-gray-400"><Check size={28} /></button>
            </div>

            <p className="text-sm text-gray-500 dark:text-gray-400">Choose your signature primary color. This will be applied everywhere from buttons to progress paths.</p>

            <div className="grid grid-cols-3 gap-4">
              {THEME_COLORS.map(c => (
                <button
                  key={c.hex}
                  onClick={() => setProfile({...profile, primaryColor: c.hex})}
                  className={`flex flex-col items-center gap-2 p-4 rounded-3xl border-2 transition-all ${profile.primaryColor === c.hex ? 'border-[var(--primary-color)] bg-[var(--primary-color)]/5' : 'border-transparent bg-gray-50 dark:bg-gray-800'}`}
                >
                  <div className="w-12 h-12 rounded-2xl shadow-inner" style={{ backgroundColor: c.hex }} />
                  <span className={`text-[10px] font-black uppercase ${profile.primaryColor === c.hex ? 'text-[var(--primary-color)]' : 'text-gray-400'}`}>{c.name}</span>
                </button>
              ))}
            </div>

            <button 
              onClick={() => setEditingTheme(false)}
              className="w-full py-4 bg-[var(--primary-color)] text-white rounded-2xl font-black shadow-lg shadow-[var(--primary-color)]/20 active:scale-95 transition-all"
            >
              Apply Theme
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
