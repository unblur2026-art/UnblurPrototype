import React from 'react';
import { motion } from 'framer-motion';

const HeroSection = () => {
  return (
    <div className="flex flex-col items-center justify-center text-center mt-24 z-10 relative">
      <motion.h1 
        initial={{ opacity: 0, filter: 'blur(10px)', scale: 0.95 }}
        animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
        transition={{ duration: 1.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="text-7xl md:text-9xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-100 to-zinc-500 pb-2 drop-shadow-[0_0_40px_rgba(255,255,255,0.15)]"
        style={{ fontFamily: "'Outfit', sans-serif" }}
      >
        UNBLUR
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.8, ease: 'easeOut' }}
        className="text-xl md:text-2xl font-medium text-zinc-400 mt-2 tracking-wide"
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        STOP DROWNING. <span className="text-white font-bold text-glow">START GROWING.</span>
      </motion.p>
    </div>
  );
};

export default HeroSection;
