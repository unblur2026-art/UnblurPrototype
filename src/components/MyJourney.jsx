import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const BackButton = ({ target = 'main', label = 'Back to My Journey', setCurrentView }) => (
  <div className="w-full max-w-4xl px-4 flex items-center justify-between">
      <motion.button 
          whileHover={{ x: -5 }}
          onClick={() => setCurrentView(target)}
          className="text-zinc-400 hover:text-white transition-colors flex items-center gap-2 text-sm font-bold tracking-widest uppercase bg-white/5 px-4 py-2 rounded-full border border-white/10 backdrop-blur-md"
      >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6"/>
          </svg>
          {label}
      </motion.button>
  </div>
);

const MyJourney = () => {
  const [currentView, setCurrentView] = useState('main');

  if (currentView === 'completed') {
    return (
      <div className="w-full h-full flex flex-col items-center py-10 space-y-16 overflow-y-auto bg-zinc-950">
        <BackButton setCurrentView={setCurrentView} />

        <h2 className="text-4xl md:text-5xl font-extrabold tracking-tighter bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent uppercase">
          COMPLETED PATH
        </h2>

        <div className="flex flex-col space-y-6 w-full max-w-2xl px-4">
          <StackButton 
            label="WEB DEVELOPMENT" 
            color="rgba(34, 197, 94, 0.6)" 
            textColor="text-green-400" 
            borderColor="border-green-500/50"
            showTick={true}
          />
          <StackButton 
            label="PYTHON" 
            color="rgba(34, 197, 94, 0.6)" 
            textColor="text-green-400" 
            borderColor="border-green-500/50"
            showTick={true}
          />
          <StackButton 
            label="JAVA" 
            color="rgba(34, 197, 94, 0.6)" 
            textColor="text-green-400" 
            borderColor="border-green-500/50"
            showTick={true}
          />
        </div>
      </div>
    );
  }

  if (currentView === 'wish') {
    return (
      <div className="w-full h-full flex flex-col items-center py-10 space-y-16 overflow-y-auto bg-zinc-950">
        <BackButton setCurrentView={setCurrentView} />

        <h2 className="text-4xl md:text-5xl font-extrabold tracking-tighter bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent uppercase">
          WISH LEARN
        </h2>

        <div className="flex flex-col space-y-6 w-full max-w-4xl px-4">
          <WishTrack label="App Development" />
          <WishTrack label="Quantum Computing" />
          <WishTrack label="Cybersecurity Adv" />
        </div>
      </div>
    );
  }


  if (currentView === 'learning-path') {
    const careerNodes = [
        { id: 'cyber', title: "Cybersecurity Core", items: ["Networks", "Threats", "Soc Analyst"], x: 400, y: 300, completed: true, progress: 70, duration: "Mastery Path", category: "security", theme: "blue", targetView: 'cybersecurity-detail' },
        { id: 'alml', title: "AL and ML Specialist", items: ["Python", "Math", "Deep Learning"], x: 900, y: 450, completed: true, progress: 20, duration: "Specialist Path", category: "intelligence", theme: "purple", targetView: 'al-ml-detail' }
    ];

    return (
      <div className="w-full h-full relative overflow-hidden bg-zinc-950">
        <div className="absolute top-12 left-12 z-50">
          <BackButton target="main" label="Return to Journey" />
        </div>
        <LearningCanvas 
            initialNodes={careerNodes} 
            title="Global Hub" 
            completion={45} 
            theme="global"
            onNodePortal={(node) => setCurrentView(node.targetView)}
        />
      </div>
    );
  }


  // Refined Zen Layout Coordinates (S-Curve)
  const cyberNodes = [
    { id: 1, title: "IT Foundations", items: ["Networking", "Linux"], x: 300, y: 150, completed: true, duration: "2W", category: "foundations", resources: [{ name: "Network Basics", type: "youtube" }] },
    { id: 2, title: "Security Core", items: ["Cryptography", "Hacking 101"], x: 700, y: 300, completed: true, duration: "3W", category: "core", resources: [{ name: "Crypto Guide", type: "docs" }] },
    { id: 3, title: "Practical Lab", items: ["THM", "HTB"], x: 400, y: 550, completed: true, duration: "Ongoing", category: "practical" },
    { id: 4, title: "Certifications", items: ["CompTIA Sec+"], x: 850, y: 700, completed: true, duration: "1M", category: "career" },
    { id: 5, title: "SOC Analyst", items: ["Blue Team Ops"], x: 1200, y: 580, completed: false, duration: "Soon", category: "career" },
    { id: 6, title: "Eternal Growth", items: ["Always Up-to-date"], x: 1400, y: 300, completed: false, duration: "Zen", category: "growth" }
  ];

  const alMlNodes = [
    { id: 1, title: "Python Path", items: ["AI Syntax"], x: 300, y: 150, completed: true, duration: "3W", category: "foundations", resources: [{ name: "Python AI", type: "youtube" }] },
    { id: 2, title: "Applied Math", items: ["Linear Algebra"], x: 700, y: 300, completed: true, duration: "4W", category: "math", resources: [{ name: "Linear Algebra", type: "youtube" }] },
    { id: 3, title: "Data Handling", items: ["Pandas", "NumPy"], x: 500, y: 550, completed: false, duration: "2W", category: "core" },
    { id: 4, title: "ML Core", items: ["Regression", "Trees"], x: 900, y: 750, completed: false, duration: "4W", category: "core" },
    { id: 5, title: "Deep Learning", items: ["PyTorch"], x: 1300, y: 600, completed: false, duration: "Phase 2", category: "advanced" },
    { id: 6, title: "Generative AI", items: ["LLMs", "GenAI"], x: 1500, y: 300, completed: false, duration: "Phase 3", category: "advanced" },
    { id: 7, title: "MLOps Ops", items: ["Deployment"], x: 1100, y: 120, completed: false, duration: "Endgame", category: "career" }
  ];

  if (currentView === 'cybersecurity-detail') {
    return (
      <div className="w-full h-full relative overflow-hidden bg-zinc-950">
        <div className="absolute top-12 left-12 z-50">
          <BackButton target="learning-path" label="Exit to Path" setCurrentView={setCurrentView} />
        </div>
        <LearningCanvas initialNodes={cyberNodes} title="Cyber Core" completion={70} theme="blue" />
      </div>
    );
  }

  if (currentView === 'al-ml-detail') {
    return (
      <div className="w-full h-full relative overflow-hidden bg-zinc-950">
        <div className="absolute top-12 left-12 z-50">
          <BackButton target="learning-path" label="Exit to Path" setCurrentView={setCurrentView} />
        </div>
        <LearningCanvas initialNodes={alMlNodes} title="AL and ML Specialist" completion={20} theme="purple" />
      </div>
    );
  }


  return (
    <div className="w-full h-full flex flex-col items-center py-10 space-y-16 overflow-y-auto bg-zinc-950">
      <h2 className="text-4xl md:text-5xl font-black tracking-tighter bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent uppercase">
        YOUR JOURNEY UNTIL NOW
      </h2>

      <div className="flex flex-col items-center justify-center gap-12 w-full">
        {/* Journey Meter - Full Circle */}
        <div className="relative w-80 h-80 md:w-96 md:h-96 flex items-center justify-center group/meter cursor-help">
          <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90 group-hover:scale-105 transition-transform duration-700">
            <defs>
              <linearGradient id="meterGradientFull" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ef4444" />
                <stop offset="33%" stopColor="#f59e0b" />
                <stop offset="66%" stopColor="#f8fafc" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="12" />
            <motion.circle cx="50" cy="50" r="40" fill="none" stroke="url(#meterGradientFull)" strokeWidth="10" strokeLinecap="round"
                           initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.5, ease: "circOut" }} />
          </svg>

          <div className="absolute flex flex-col items-center">
              <span className="text-5xl font-black text-white/10 tracking-tighter uppercase leading-none">Status</span>
              <span className="text-[10px] text-zinc-600 font-bold tracking-[0.5em] uppercase mt-2">Authenticated</span>
          </div>
        </div>
      </div>


      {/* Action Buttons - Vertical Stack */}
      <div className="flex flex-col space-y-6 w-full max-w-2xl px-4 pt-10">
        <StackButton label="LEARNING PATH" color="rgba(59, 130, 246, 0.4)" textColor="text-cyan-400" onClick={() => setCurrentView('learning-path')} />
        <StackButton label="WISH LEARN" color="rgba(255, 255, 255, 0.1)" textColor="text-zinc-300" onClick={() => setCurrentView('wish')} />
        <StackButton label="COMPLETED PATH" color="rgba(34, 197, 94, 0.4)" textColor="text-green-400" onClick={() => setCurrentView('completed')} />
      </div>
    </div>
  );
};


const LearningCanvas = ({ initialNodes, title, completion, theme = "blue", onNodePortal }) => {
  const [nodes, setNodes] = useState(initialNodes);
  const [selectedNode, setSelectedNode] = useState(null);
  const [canvasOffset] = useState({ x: -200, y: -100 });

  const themeColors = {
    blue: { hex: "#22d3ee", glow: "shadow-cyan-500/20" },
    purple: { hex: "#a855f7", glow: "shadow-purple-500/20" },
    global: { hex: "#f8fafc", glow: "shadow-white/20" },
    green: { hex: "#4ade80", glow: "shadow-green-500/20" },
    wish: { hex: "#ffffff", glow: "shadow-white/20" }
  };

  const currentTheme = themeColors[theme];

  return (
    <div className="w-full h-full relative cursor-auto bg-zinc-950 overflow-hidden">
      {/* Floating HUD - Sleek glass pill */}
      <div className="absolute top-12 right-12 z-[100] flex items-center gap-4 group/hud backdrop-blur-3xl bg-white/5 p-2 rounded-2xl border border-white/10 shadow-2xl">
        <div className="px-6 text-right">
          <div className="text-[9px] font-bold tracking-[0.3em] text-zinc-500 uppercase mb-0.5">LOCATION</div>
          <div className="text-lg font-black text-white tracking-tight uppercase leading-none">{title}</div>
        </div>
        <div className="w-14 h-14 rounded-xl bg-white/10 flex items-center justify-center font-black text-white text-lg">
          {completion}%
        </div>
      </div>

      {/* Floating MiniMap - Small bubble */}
      <div className="absolute bottom-12 right-12 z-[100] w-48 aspect-video bg-black/40 border border-white/10 rounded-2xl backdrop-blur-2xl p-4 overflow-hidden shadow-2xl group transition-all duration-500 hover:scale-105 active:scale-95">
        <div className="relative w-full h-full scale-[0.12] origin-top-left translate-x-3 translate-y-3 pointer-events-none">
          {nodes.map(n => (
            <div key={n.id} className={`absolute w-32 h-20 rounded-lg ${n.completed ? 'bg-white' : 'bg-white/10'} border border-white/20`}
                 style={{ left: n.x, top: n.y }} />
          ))}
        </div>
        <div className="absolute top-2 left-4 text-[7px] font-black tracking-widest text-zinc-600 uppercase">Interactive Map</div>
      </div>

      {/* Draggable Main Canvas Body */}
      <motion.div 
        drag dragConstraints={{ left: -1500, right: 1500, top: -1000, bottom: 1000 }}
        dragMomentum={false}
        className="w-[3000px] h-[2000px] relative pointer-events-auto"
        initial={{ x: canvasOffset.x, y: canvasOffset.y }}
      >
        {/* Minimalism Grid */}
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none" 
             style={{ backgroundImage: `radial-gradient(circle, white 1px, transparent 1px)`, backgroundSize: '60px 60px' }} />

        {/* Phase Labels - Ambient background typography */}
        <div className="absolute left-[300px] top-[100px] text-zinc-900 text-9xl font-black uppercase opacity-20 pointer-events-none select-none tracking-tighter">
            {theme === 'global' ? 'CAREER HUB' : theme === 'green' ? 'ACHIEVEMENTS' : theme === 'wish' ? 'AMBITIONS' : 'PHASE 01'}
        </div>
        <div className="absolute left-[800px] top-[400px] text-zinc-900 text-9xl font-black uppercase opacity-20 pointer-events-none select-none tracking-tighter mt-40">
            {theme === 'global' ? 'SPECIALIZE' : theme === 'green' ? 'MASTERED' : theme === 'wish' ? 'GOALS' : 'MASTERY'}
        </div>

        {/* Connections layer - Thinner, subtle paths */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            <linearGradient id={`canvas-grad-${theme}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={currentTheme.hex} strokeOpacity="0.2" />
                <stop offset="100%" stopColor="#ffffff" strokeOpacity="0.2" />
            </linearGradient>
            <filter id="pathGlow">
              <feGaussianBlur stdDeviation="2" result="edgeGlow"/>
              <feMerge><feMergeNode in="edgeGlow"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>
          
          {nodes.slice(0, -1).map((node, i) => {
            const nextNode = nodes[i + 1];
            const dx = nextNode.x - node.x;
            const path = `M ${node.x} ${node.y} C ${node.x + dx/2} ${node.y}, ${node.x + dx/2} ${nextNode.y}, ${nextNode.x} ${nextNode.y}`;
            return (
              <motion.path key={`link-${node.id}`} d={path} fill="none" stroke={`url(#canvas-grad-${theme})`} strokeWidth="1.5" strokeDasharray="6,12"
                           animate={{ strokeDashoffset: [0, -48] }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }} />
            );
          })}
        </svg>

        {/* Advanced Capsule Nodes */}
        {nodes.map((node) => (
          <motion.div
            key={node.id}
            drag dragMomentum={false}
            onDrag={(e, info) => {
              setNodes(prev => prev.map(n => n.id === node.id ? { ...n, x: n.x + info.delta.x, y: n.y + info.delta.y } : n));
            }}
            onClick={() => onNodePortal ? onNodePortal(node) : setSelectedNode(node)}
            animate={{ x: node.x, y: node.y }}
            className={`absolute z-10 ${theme === 'global' || theme === 'wish' ? 'w-80 p-8' : 'w-72 p-5'} roadmap-node rounded-[2.5rem] border backdrop-blur-2xl cursor-grab active:cursor-grabbing group transition-all duration-500
                       ${node.completed ? 'bg-white/5 border-white/20' : 'bg-black/40 border-white/5 opacity-50 gray-scale'}`}
            style={{ left: 0, top: 0, transform: 'translate(-50%, -50%)' }}
            whileHover={{ scale: 1.05 }}
          >
            {(theme === 'global' || theme === 'wish') && (
                <div className="absolute -top-12 -left-12 w-40 h-40 opacity-10 blur-3xl pointer-events-none"
                     style={{ background: node.theme === 'blue' ? '#22d3ee' : node.theme === 'purple' ? '#a855f7' : '#ffffff' }} />
            )}
            <div className="flex items-center justify-between mb-4">
              <span className={`text-[8px] font-black tracking-widest uppercase opacity-40`}>{node.category}</span>
              <span className={`text-[8px] font-black tracking-widest uppercase px-2 py-0.5 rounded-full bg-white/5 border border-white/10 ${node.completed ? 'text-white' : 'text-zinc-600'}`}>{node.duration}</span>
            </div>

            <h3 className={`${theme === 'global' || theme === 'wish' ? 'text-xl' : 'text-sm'} font-black tracking-widest text-white uppercase mb-3 line-clamp-1`}>{node.title}</h3>

            <div className="space-y-1.5 mb-2">
              {node.items.slice(0, 2).map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className={`w-1 h-1 rounded-full ${node.completed ? 'bg-white/40' : 'bg-white/10'}`} />
                  <span className={`${theme === 'global' || theme === 'wish' ? 'text-xs' : 'text-[10px]'} font-bold text-zinc-400 capitalize`}>{item}</span>
                </div>
              ))}
            </div>

            {theme === 'global' && (
                <div className="mt-6 w-full h-2 bg-white/5 rounded-full overflow-hidden border border-white/10">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${node.progress}%` }} className={`h-full ${node.theme === 'blue' ? 'bg-cyan-400' : 'bg-purple-500'}`} />
                </div>
            )}

            {/* Portal Action Indicator */}
            {(onNodePortal || node.isWish) && (
                <div className="mt-8 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <span className="text-[10px] font-black tracking-widest text-zinc-500 uppercase">{node.isWish ? 'Add to Journey' : 'Enter Sector'}</span>
                    {node.isWish ? (
                         <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                    ) : (
                         <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>
                    )}
                </div>
            )}

            {/* Success icon for completed/green theme */}
            {theme === 'green' && (
                <div className="mt-6 flex justify-center">
                    <div className="w-12 h-12 rounded-full bg-green-500/20 border border-green-500/50 flex items-center justify-center">
                         <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="4"><polyline points="20 6 9 17 4 12" /></svg>
                    </div>
                </div>
            )}

            {/* Heart icon for wish theme */}
            {theme === 'wish' && (
                <div className="absolute top-4 right-4">
                     <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2, repeat: Infinity }} className="text-white opacity-40">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>
                     </motion.div>
                </div>
            )}

            {/* Premium Handle Visuals */}
            <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-zinc-950 border border-white/10" />
            <div className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-zinc-950 border border-white/10" />
            
            {/* Visual indicator of completion (standard) */}
            {node.completed && theme !== 'green' && theme !== 'wish' && (
                <div className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-white text-black flex items-center justify-center border border-black shadow-xl">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4">
                        <polyline points="20 6 9 17 4 12" />
                    </svg>
                </div>
            )}
          </motion.div>
        ))}
      </motion.div>

      {/* Slide Detail Drawer - Zen Polish */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div initial={{ x: '100%', opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: '100%', opacity: 0 }}
                      className="absolute top-0 right-0 w-[450px] h-full bg-zinc-950 border-l border-white/10 backdrop-blur-3xl z-[200] shadow-2xl p-16 overflow-y-auto"
          >
            <button onClick={() => setSelectedNode(null)} className="mb-12 flex items-center gap-3 text-zinc-500 hover:text-white transition-all group">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><path d="m9 18 6-6-6-6"/></svg>
              <span className="text-[10px] font-black tracking-[0.4em] uppercase">Close Module</span>
            </button>

            <div className="space-y-16">
              <div>
                <div className="mb-6 text-[10px] font-black tracking-[0.5em] text-cyan-400 uppercase opacity-60 flex items-center gap-4">
                    <div className="w-12 h-px bg-cyan-400/30" />
                    {selectedNode.category}
                </div>
                <h2 className="text-6xl font-black text-white tracking-tighter leading-none mb-10 overflow-hidden">{selectedNode.title}</h2>
                <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/10 mb-8 backdrop-blur-md">
                    <p className="text-zinc-400 text-lg font-medium leading-relaxed tracking-wide">
                        Master the complexities of {selectedNode.title.toLowerCase()} inside our immersive learning environment. Curated by industry experts for maximum retention and core skill application.
                    </p>
                </div>
              </div>

              <div className="space-y-8">
                <div className="flex items-center justify-between border-b border-white/5 pb-6">
                    <h4 className="text-sm font-black tracking-[0.3em] text-white uppercase">Curated Resources</h4>
                    <span className="text-[10px] font-black text-zinc-600 bg-white/5 px-2 py-0.5 rounded uppercase">New</span>
                </div>
                <div className="grid gap-4">
                  {(selectedNode.resources || [{ name: "Standard Curriculum", type: "docs" }, { name: "Interactive Sandbox", type: "platform" }]).map((res, i) => (
                    <motion.div key={i} whileHover={{ x: 8, scale: 1.01 }} className="p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-white/20 flex items-center justify-between cursor-pointer transition-all">
                      <div className="flex items-center gap-5">
                        <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-xl">
                            {res.type === 'youtube' ? '▶' : '▤'}
                        </div>
                        <div>
                          <div className="text-base font-black text-white uppercase tracking-widest">{res.name}</div>
                          <div className="text-[10px] font-bold text-zinc-500 uppercase opacity-60">Source: {res.type.replace('-', ' ')}</div>
                        </div>
                      </div>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" className="text-zinc-700"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>
                    </motion.div>
                  ))}
                </div>
              </div>

              <button className="w-full py-8 rounded-[2.5rem] bg-white text-black font-black uppercase tracking-[0.3em] text-sm hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_50px_rgba(255,255,255,0.2)]">
                Mark Progress
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute bottom-12 left-12 p-3 bg-white/5 backdrop-blur-3xl border border-white/10 rounded-full flex items-center gap-4 opacity-40 pointer-events-none">
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-[8px] font-black tracking-[0.4em] uppercase text-zinc-500 pr-4">Precision Mode Active</span>
      </div>
    </div>
  );
};



const WishTrack = ({ label }) => (
    <div className="flex items-center gap-6 w-full group">
        <div className="flex-1">
            <StackButton 
                label={label.toUpperCase()} 
                color="rgba(255, 255, 255, 0.3)" 
                textColor="text-white" 
                borderColor="border-white/20"
                showHeart={true}
            />
        </div>
        <motion.button 
            whileHover={{ scale: 1.05, backgroundColor: "rgba(56, 189, 248, 0.2)" }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 bg-sky-500/10 border border-sky-500/30 rounded-full px-6 py-4 text-sky-400 font-bold uppercase tracking-widest whitespace-nowrap backdrop-blur-md shadow-lg shadow-sky-500/10"
        >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add to learning path
        </motion.button>
    </div>
);

const StackButton = ({ label, color, textColor, borderColor = "border-white/10", showTick = false, showHeart = false, onClick }) => (
  <motion.button
    whileHover={{ scale: 1.02, x: (showHeart || onClick) ? 0 : 10, borderColor: showTick ? "rgba(34, 197, 94, 0.8)" : showHeart ? "rgba(255, 255, 255, 0.6)" : (onClick ? "rgba(255, 255, 255, 0.4)" : "rgba(255, 255, 255, 0.2)") }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`relative w-full py-10 rounded-[2.5rem] bg-white/5 border ${borderColor} overflow-hidden group transition-all duration-500 flex items-center px-14 shadow-2xl backdrop-blur-xl`}
  >
    <div 
      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-[100px] pointer-events-none"
      style={{ background: `radial-gradient(circle at left, ${color} 0%, transparent 70%)` }}
    />
    <div className={`relative z-10 text-3xl font-black tracking-widest ${textColor} text-left uppercase`}>
      {label}
    </div>
    <div className="ml-auto relative z-10 opacity-20 group-hover:opacity-100 transition-all duration-500 flex items-center gap-4">
      {showTick ? (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="text-green-400">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : showHeart ? (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" stroke="white" strokeWidth="1" className="text-white drop-shadow-xl">
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      ) : (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="opacity-40 group-hover:opacity-100 transition-opacity">
            <path d="m9 18 6-6-6-6"/>
        </svg>
      )}
    </div>
    <div className="absolute inset-0 bg-white/[0.02] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
  </motion.button>
);

export default MyJourney;
