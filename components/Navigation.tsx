
import React from 'react';
import { Home, User, Settings, Layers, BookOpen } from 'lucide-react';
import { ViewType } from '../types';

interface NavigationProps {
  currentView: ViewType;
  setView: (view: ViewType) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, setView }) => {
  const navItems = [
    { id: 'home', icon: Home, label: 'Learn' },
    { id: 'progress', icon: Layers, label: 'Stats' },
    { id: 'references', icon: BookOpen, label: 'Library' },
    { id: 'profile', icon: User, label: 'Profile' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-[#131f24] border-t-2 border-[#e5e5e5] dark:border-[#37464f] pb-safe-area-inset-bottom z-50 transition-colors">
      <div className="flex justify-around items-center h-20 max-w-lg mx-auto px-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id as ViewType)}
            className={`flex flex-col items-center justify-center p-1.5 rounded-xl transition-all w-16 ${
              currentView === item.id 
                ? `text-[var(--primary-color)] bg-[#f1f1f1] dark:bg-[#1e2a33]` 
                : 'text-[#afafaf] dark:text-[#52656d]'
            }`}
          >
            <item.icon size={24} strokeWidth={currentView === item.id ? 3 : 2} />
            <span className={`text-[10px] font-bold mt-1 transition-all ${currentView === item.id ? 'opacity-100' : 'opacity-60'}`}>
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
};

export default Navigation;
