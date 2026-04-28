import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Image, Presentation, NotebookPen, ArrowLeft, ChevronRight } from 'lucide-react';

const ResourceDetail = ({ title, onBack, onEnterSubDetail }) => {
  const actions = [
    { label: "PDFs", icon: <FileText size={24} />, color: "rgba(239, 68, 68, 0.6)", textColor: "text-red-400" },
    { label: "IMAGES", icon: <Image size={24} />, color: "rgba(249, 115, 22, 0.6)", textColor: "text-orange-400" },
    { label: "PPT", icon: <Presentation size={24} />, color: "rgba(168, 85, 247, 0.6)", textColor: "text-purple-400" },
    { label: "NOTES", icon: <NotebookPen size={24} />, color: "rgba(6, 182, 212, 0.6)", textColor: "text-cyan-400" }
  ];

  return (
    <div className="w-full flex flex-col items-center py-10 space-y-16 lg:pr-64">
      {/* Back Button */}
      <div className="w-full max-w-2xl px-4 flex justify-start">
        <button 
          onClick={onBack}
          className="flex items-center space-x-2 text-zinc-500 hover:text-white transition-colors group px-4 py-2 bg-white/5 rounded-full border border-white/5 hover:border-white/20"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-bold uppercase tracking-widest">BACK TO HUB</span>
        </button>
      </div>

      <motion.h2 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-4xl md:text-6xl font-black tracking-tighter bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent uppercase text-center"
        style={{ fontFamily: "'Outfit', sans-serif" }}
      >
        {title}
      </motion.h2>

      {/* Action Buttons - Vertical Stack */}
      <div className="flex flex-col space-y-6 w-full max-w-2xl px-4">
        {actions.map((action, index) => (
          <StackButton key={index} {...action} index={index} onClick={() => onEnterSubDetail(action.label)} />
        ))}
      </div>
    </div>
  );
};

const StackButton = ({ label, icon, color, textColor, index, onClick }) => (
  <motion.button
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: index * 0.1 }}
    whileHover={{ scale: 1.02, x: 10 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`relative w-full py-8 rounded-3xl bg-white/5 border-2 border-white/10 overflow-hidden group transition-all duration-300 flex items-center px-12`}
  >
    <div 
      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-3xl pointer-events-none"
      style={{ background: `radial-gradient(circle at left, ${color} 0%, transparent 80%)` }}
    />
    
    <div className={`relative z-10 p-3 rounded-2xl bg-white/5 ${textColor} mr-6`}>
      {icon}
    </div>

    <div className={`relative z-10 text-2xl font-black tracking-widest ${textColor} text-left`}>
      {label}
    </div>

    <div className="ml-auto relative z-10 opacity-20 group-hover:opacity-100 group-hover:translate-x-2 transition-all duration-300">
      <ChevronRight size={32} className={textColor} />
    </div>

    <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
  </motion.button>
);

export default ResourceDetail;
