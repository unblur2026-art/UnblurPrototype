import React from 'react';
import { Home, Newspaper, Milestone, Search, Archive, User, Workflow, Users } from 'lucide-react';

const Sidebar = ({ currentView, onViewChange }) => {
  return (
    <div className="fixed left-0 top-0 h-full w-32 flex flex-col items-center py-10 bg-black/20 backdrop-blur-3xl border-r border-white/5 z-50">
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 mb-16 shadow-[0_0_20px_rgba(59,130,246,0.4)] flex items-center justify-center text-white font-bold text-xl">U</div>

      <div className="flex flex-col space-y-6 flex-1 w-full px-2 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
        <NavItem
          icon={<Home size={24} />}
          title="Home"
          active={currentView === 'home'}
          onClick={() => onViewChange('home')}
        />
        <NavItem
          icon={<Newspaper size={24} />}
          title="News"
          active={currentView === 'news'}
          onClick={() => onViewChange('news')}
        />
        <NavItem
          icon={<Workflow size={24} />}
          title="Architecture"
          active={currentView === 'architecture'}
          onClick={() => onViewChange('architecture')}
        />
        <NavItem
          icon={<Milestone size={24} />}
          title="My Journey"
          active={currentView === 'journey'}
          onClick={() => onViewChange('journey')}
        />
        <NavItem
          icon={<Search size={24} />}
          title="Explorer"
          active={currentView === 'explore'}
          onClick={() => onViewChange('explore')}
        />
        <NavItem
          icon={<Archive size={24} />}
          title="Resource Hub"
          active={currentView === 'vault'}
          onClick={() => onViewChange('vault')}
        />
        <NavItem
          icon={<Users size={24} />}
          title="Community"
          active={currentView === 'community'}
          onClick={() => onViewChange('community')}
        />
        <NavItem
          icon={<User size={24} />}
          title="Profile"
          active={currentView === 'profile'}
          onClick={() => onViewChange('profile')}
        />
      </div>
    </div>
  );
};

const NavItem = ({ icon, title, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full py-3 rounded-xl transition-all duration-300 relative group flex flex-col items-center justify-center space-y-2
      ${active ? 'text-white bg-white/10 shadow-[0_0_15px_rgba(255,255,255,0.05)]' : 'text-zinc-500 hover:text-white hover:bg-white/5'}`}
  >
    {icon}
    <span className="text-[10px] font-medium uppercase tracking-wider opacity-80">{title}</span>
    {active && (
      <span className="absolute -left-2 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
    )}
  </button>
);

export default Sidebar;
