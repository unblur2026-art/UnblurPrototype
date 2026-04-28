import React from 'react';
import { motion } from 'framer-motion';
import { Plus, BookOpen, BarChart3, Binary } from 'lucide-react';

const ResourceHub = ({ onViewChange, onEnterResourceDetail }) => {
  const resources = [
    {
      title: "My notes",
      icon: <BookOpen className="w-8 h-8" />,
      color: "rgba(59, 130, 246, 0.5)", // Blue
      borderColor: "border-blue-500/30",
      hoverBorder: "group-hover:border-blue-400",
      glowColor: "shadow-blue-500/20",
      onClick: () => onViewChange('my-notes')
    },
    {
      title: "Data Analytics",
      icon: <BarChart3 className="w-8 h-8" />,
      color: "rgba(168, 85, 247, 0.5)", // Purple
      borderColor: "border-purple-500/30",
      hoverBorder: "group-hover:border-purple-400",
      glowColor: "shadow-purple-500/20",
      onClick: () => onEnterResourceDetail('DATA ANALYTICS')
    },
    {
      title: "Blockchain",
      icon: <Binary className="w-8 h-8" />,
      color: "rgba(16, 185, 129, 0.5)", // Emerald
      borderColor: "border-emerald-500/30",
      hoverBorder: "group-hover:border-emerald-400",
      glowColor: "shadow-emerald-500/20",
      onClick: () => onEnterResourceDetail('BLOCKCHAIN')
    }
  ];

  return (
    <div className="w-full flex flex-col items-center lg:pr-32">
      <motion.h2 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-4xl md:text-5xl font-extrabold tracking-tighter bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-transparent mb-16 uppercase text-center"
        style={{ fontFamily: "'Outfit', sans-serif" }}
      >
        Your Resource Hub
      </motion.h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 w-full max-w-4xl">
        {resources.map((resource, index) => (
          <ResourceCard key={index} {...resource} index={index} />
        ))}
        
        {/* Add More Option */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col items-center justify-center space-y-4"
        >
          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            className="w-20 h-20 rounded-full bg-white/5 border-2 border-white/10 flex items-center justify-center text-zinc-500 hover:text-white hover:border-white/40 transition-all duration-300 group relative"
          >
             <div className="absolute inset-0 rounded-full bg-white/0 group-hover:bg-white/5 blur-xl transition-all duration-300" />
             <Plus className="w-10 h-10 relative z-10" />
          </motion.button>
          <span className="text-zinc-500 font-bold uppercase tracking-[0.3em] text-[10px]">Add more</span>
        </motion.div>
      </div>
    </div>
  );
};

const ResourceCard = ({ title, icon, color, borderColor, hoverBorder, index, onClick }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.1 }}
    whileHover={{ y: -8, scale: 1.02 }}
    onClick={onClick}
    className={`group relative p-10 rounded-[2.5rem] bg-white/[0.03] border-2 ${borderColor} ${hoverBorder} transition-all duration-500 cursor-pointer overflow-hidden flex flex-col items-start space-y-6 h-56`}
  >
    {/* Glow Background */}
    <div 
      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-3xl pointer-events-none"
      style={{ background: `radial-gradient(circle at center, ${color} 0%, transparent 70%)` }}
    />
    
    <div className="relative z-10 p-3 rounded-2xl bg-white/5 text-white/80 group-hover:text-white transition-colors duration-300">
      {icon}
    </div>
    
    <h3 className="relative z-10 text-2xl font-black text-zinc-300 group-hover:text-white transition-colors duration-300 tracking-[0.1em] uppercase">
      {title}
    </h3>

    {/* Bottom Glow Line */}
    <div 
      className="absolute bottom-0 left-0 w-full h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
      style={{ backgroundColor: color }}
    />
  </motion.div>
);

export default ResourceHub;
