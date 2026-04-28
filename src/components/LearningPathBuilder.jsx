"use client";
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Utility Icons ────────────────────────────────────────────────────────────

function FolderIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
    </svg>
  );
}
function ArrowLeft() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>;
}
function StarIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
}
function TrashIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>;
}
function RefreshIcon({ spinning }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={spinning ? 'animate-spin' : ''}>
      <path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
    </svg>
  );
}
function ChevronDown({ open }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
      className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`}>
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  );
}
function LinkIcon() {
  return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>;
}

// ─── Level Color ──────────────────────────────────────────────────────────────

const LEVEL_COLOR = {
  'Beginner':     'bg-green-500/15 text-green-400 border-green-500/25',
  'Intermediate': 'bg-yellow-500/15 text-yellow-400 border-yellow-500/25',
  'Advanced':     'bg-red-500/15 text-red-400 border-red-500/25',
};

const RESOURCE_ICON = { docs: '📄', course: '🎓', video: '🎬', book: '📚' };

function CheckIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>;
}

// ─── Progress Hook ────────────────────────────────────────────────────────────

function useProgress() {
  const [progress, setProgress] = useState(() => {
    try { return JSON.parse(localStorage.getItem('unblur_lp_progress') || '{}'); } catch { return {}; }
  });

  const togglePhase = (pathId, phaseIndex) => {
    setProgress(prev => {
      const p = prev[pathId] || { completedPhases: [], startedAt: new Date().toISOString() };
      const already = p.completedPhases.includes(phaseIndex);
      const next = {
        ...prev,
        [pathId]: {
          ...p,
          completedPhases: already
            ? p.completedPhases.filter(i => i !== phaseIndex)
            : [...p.completedPhases, phaseIndex],
          lastActivityAt: new Date().toISOString(),
        },
      };
      localStorage.setItem('unblur_lp_progress', JSON.stringify(next));
      return next;
    });
  };

  const getPathProgress = (pathId, totalPhases) => {
    const p = progress[pathId];
    const completed = p?.completedPhases?.length || 0;
    const total = totalPhases || 0;
    return { completed, total, percent: total > 0 ? Math.round((completed / total) * 100) : 0, startedAt: p?.startedAt };
  };

  return { progress, togglePhase, getPathProgress };
}

// ─── Folder Card ──────────────────────────────────────────────────────────────

const FolderCard = ({ path, onOpen, onDelete, pathProgress }) => {
  const total = path.phases?.length || 0;
  const completed = pathProgress?.completedPhases?.length || 0;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  const isComplete = percent === 100 && total > 0;
  return (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className={`bg-black/40 border rounded-3xl p-6 backdrop-blur-md hover:border-white/20 transition-colors group cursor-pointer ${isComplete ? 'border-emerald-500/30' : 'border-white/10'}`}
    onClick={() => onOpen(path)}
  >
    <div className="flex items-start justify-between mb-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isComplete ? 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-400' : 'bg-white/5 border border-white/10 text-zinc-400 group-hover:text-white group-hover:border-white/20'}`}>
        {isComplete ? <CheckIcon /> : <FolderIcon />}
      </div>
      <div className="flex items-center gap-2">
        {total > 0 && (
          <span className={`text-xs font-black px-2.5 py-1 rounded-full ${isComplete ? 'bg-emerald-500/20 text-emerald-400' : percent > 0 ? 'bg-violet-500/20 text-violet-400' : 'bg-white/5 text-zinc-600'}`}>
            {isComplete ? '✓ Done' : percent > 0 ? `${percent}%` : 'Not started'}
          </span>
        )}
        <button
          onClick={e => { e.stopPropagation(); onDelete(path.id); }}
          className="w-8 h-8 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-center text-zinc-700 hover:text-red-400 hover:border-red-500/30 transition-all opacity-0 group-hover:opacity-100"
          title="Delete path"
        >
          <TrashIcon />
        </button>
      </div>
    </div>

    <h3 className="text-base font-black text-white mb-1 leading-snug">{path.title}</h3>
    <p className="text-xs text-zinc-600 leading-relaxed mb-3 line-clamp-2">{path.subtitle}</p>

    {/* Progress bar */}
    {total > 0 && (
      <div className="mb-3">
        <div className="h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className={`h-full rounded-full ${isComplete ? 'bg-emerald-500' : 'bg-gradient-to-r from-violet-500 to-cyan-500'}`}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[10px] text-zinc-700 font-medium">{completed}/{total} phases</span>
          {pathProgress?.startedAt && (
            <span className="text-[10px] text-zinc-700 font-medium">
              Started {new Date(pathProgress.startedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          )}
        </div>
      </div>
    )}

    <div className="flex flex-wrap gap-1.5 mb-4">
      {(path.technologies || []).slice(0, 3).map(t => (
        <span key={t} className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/20 text-xs font-medium text-cyan-400">{t}</span>
      ))}
      {(path.technologies || []).length > 3 && (
        <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-xs font-medium text-zinc-500">+{path.technologies.length - 3}</span>
      )}
    </div>

    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className={`px-2.5 py-1 rounded-full text-xs font-black border ${LEVEL_COLOR[path.level] || LEVEL_COLOR['Beginner']}`}>
          {path.level || 'Beginner'}
        </span>
        <span className="text-xs text-zinc-600 font-medium">{path.duration}</span>
      </div>
      <span className="text-xs font-black text-zinc-600 group-hover:text-white transition-colors">Open →</span>
    </div>

    {path.sourceInnovation && (
      <div className="mt-3 pt-3 border-t border-white/[0.05]">
        <span className="text-[10px] text-zinc-700 font-medium truncate">From: {path.sourceInnovation.name}</span>
      </div>
    )}
  </motion.div>
  );
};

// ─── Master Path Card ─────────────────────────────────────────────────────────

const MasterPathCard = ({ masterPath, pathCount, generating, onGenerate, onOpen }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className="relative bg-gradient-to-br from-yellow-500/10 via-orange-500/5 to-violet-500/10 border border-yellow-500/25 rounded-3xl p-6 backdrop-blur-md overflow-hidden cursor-pointer hover:border-yellow-500/40 transition-colors group"
    onClick={() => masterPath && onOpen()}
  >
    {/* Glow */}
    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent pointer-events-none" />

    <div className="relative flex items-start justify-between mb-4">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center text-yellow-400">
          <StarIcon />
        </div>
        <div>
          <div className="text-xs font-black tracking-[0.25em] uppercase text-yellow-500/80 mb-0.5">Master Path</div>
          <h3 className="text-lg font-black text-white">{masterPath?.title || 'Master Learning Path'}</h3>
        </div>
      </div>
      <button
        onClick={e => { e.stopPropagation(); onGenerate(); }}
        disabled={generating}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-xs font-black text-yellow-400 hover:bg-yellow-500/20 transition-all disabled:opacity-50"
        title={masterPath ? 'Regenerate master path' : 'Generate master path'}
      >
        <RefreshIcon spinning={generating} />
        {generating ? 'Generating...' : masterPath ? 'Regenerate' : 'Generate'}
      </button>
    </div>

    {masterPath ? (
      <>
        <p className="text-sm text-zinc-400 mb-4">{masterPath.subtitle}</p>
        <div className="flex flex-wrap gap-1.5 mb-4">
          {(masterPath.technologies || []).slice(0, 5).map(t => (
            <span key={t} className="px-2 py-0.5 rounded-md bg-yellow-500/10 border border-yellow-500/20 text-xs font-medium text-yellow-400">{t}</span>
          ))}
          {(masterPath.technologies || []).length > 5 && (
            <span className="text-xs text-zinc-600 self-center">+{masterPath.technologies.length - 5} more</span>
          )}
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="font-black text-white">{masterPath.totalWeeks} weeks total</span>
          <span className="text-zinc-600">·</span>
          <span className="text-zinc-400">{masterPath.phases?.length} phases</span>
          <span className="text-zinc-600">·</span>
          <span className="text-zinc-400">Combines {pathCount} paths</span>
          <span className="ml-auto text-xs font-black text-yellow-500/70 group-hover:text-yellow-400 transition-colors">View Journey →</span>
        </div>
      </>
    ) : (
      <div className="text-sm text-zinc-600 leading-relaxed">
        {pathCount >= 2
          ? `You have ${pathCount} learning paths. Generate a Master Path to combine them into one unified curriculum.`
          : 'Create at least 2 learning paths to unlock the Master Path — a single combined curriculum.'}
      </div>
    )}
  </motion.div>
);

// ─── Path Detail View ─────────────────────────────────────────────────────────

const PathDetail = ({ path, isMaster, onBack, completedPhases = [], onTogglePhase }) => {
  const [openPhase, setOpenPhase] = useState(0);
  const total = path.phases?.length || 0;
  const doneCount = completedPhases.length;
  const percent = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  return (
    <div className="w-full space-y-6">
      {/* Back + Header */}
      <div className="flex items-start gap-4">
        <button onClick={onBack}
          className="mt-1 w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white hover:border-white/25 transition-all flex-shrink-0">
          <ArrowLeft />
        </button>
        <div className="flex-1">
          {isMaster && (
            <div className="text-xs font-black tracking-[0.25em] uppercase text-yellow-500/80 mb-1">Master Learning Path</div>
          )}
          <h2 className="text-3xl font-black text-white leading-tight">{path.title}</h2>
          <p className="text-base text-zinc-500 mt-1">{path.subtitle}</p>
        </div>
      </div>

      {/* Progress bar (non-master paths only) */}
      {!isMaster && total > 0 && (
        <div className="bg-black/40 border border-white/10 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-black tracking-widest uppercase text-zinc-500">Your Progress</span>
            <span className={`text-sm font-black ${percent === 100 ? 'text-emerald-400' : 'text-white'}`}>
              {percent === 100 ? '🎉 Complete!' : `${percent}% · ${doneCount}/${total} phases`}
            </span>
          </div>
          <div className="h-2 bg-white/[0.05] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className={`h-full rounded-full ${percent === 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-violet-500 to-cyan-500'}`}
            />
          </div>
        </div>
      )}

      {/* Meta */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Duration', value: isMaster ? `${path.totalWeeks} weeks` : path.duration },
          { label: 'Phases', value: `${path.phases?.length || 0} phases` },
          { label: 'Technologies', value: `${(path.technologies || []).length} techs` },
          { label: 'Level', value: isMaster ? 'All levels' : (path.level || 'Beginner') },
        ].map(s => (
          <div key={s.label} className="bg-black/40 border border-white/10 rounded-2xl p-4">
            <div className="text-xs font-black tracking-widest uppercase text-zinc-600 mb-1">{s.label}</div>
            <div className="text-base font-black text-white">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Technologies */}
      <div className="bg-black/40 border border-white/10 rounded-2xl p-5">
        <div className="text-xs font-black tracking-widest uppercase text-zinc-500 mb-3">Tech Stack</div>
        <div className="flex flex-wrap gap-2">
          {(path.technologies || []).map(t => (
            <span key={t} className={`px-3 py-1 rounded-xl text-xs font-bold border ${isMaster ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'}`}>{t}</span>
          ))}
        </div>
      </div>

      {/* Phases / Timeline */}
      <div className="space-y-3">
        <div className="text-xs font-black tracking-[0.3em] uppercase text-zinc-500 px-1">
          {isMaster ? 'Master Phases' : 'Learning Phases'}
        </div>
        {(path.phases || []).map((phase, i) => {
          const isDone = !isMaster && completedPhases.includes(i);
          return (
          <div key={i} className={`bg-black/40 border rounded-2xl overflow-hidden transition-colors ${isDone ? 'border-emerald-500/20' : openPhase === i ? 'border-white/20' : 'border-white/10 hover:border-white/15'}`}>
            {/* Phase header */}
            <div className="flex items-center gap-0">
              {/* Check button (non-master only) */}
              {!isMaster && (
                <button
                  onClick={() => onTogglePhase && onTogglePhase(i)}
                  className={`ml-4 w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 border transition-all ${isDone ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' : 'bg-white/[0.03] border-white/10 text-zinc-700 hover:border-emerald-500/30 hover:text-emerald-500'}`}
                  title={isDone ? 'Mark incomplete' : 'Mark complete'}
                >
                  <CheckIcon />
                </button>
              )}
              <button
                onClick={() => setOpenPhase(openPhase === i ? -1 : i)}
                className="flex-1 flex items-center gap-4 px-4 py-4 text-left"
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black flex-shrink-0 ${
                  isDone
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : isMaster
                      ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                      : 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                }`}>
                  {isDone ? <CheckIcon /> : isMaster ? `P${phase.phase || i + 1}` : `W${phase.week || i + 1}`}
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`font-black text-sm ${isDone ? 'text-zinc-500 line-through' : 'text-white'}`}>{phase.title}</div>
                  <div className="text-xs text-zinc-600 mt-0.5">
                    {isMaster
                      ? `Weeks ${phase.weeks || `${i * 2 + 1}-${i * 2 + 2}`} · From: ${(phase.fromPaths || []).join(', ')}`
                      : phase.goal}
                  </div>
                </div>
                <ChevronDown open={openPhase === i} />
              </button>
            </div>

            {/* Phase detail */}
            <AnimatePresence>
              {openPhase === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-5 pt-1 space-y-4 border-t border-white/[0.06]">
                    {/* Skills */}
                    {phase.skills?.length > 0 && (
                      <div>
                        <div className="text-[10px] font-black tracking-widest uppercase text-zinc-600 mb-2">Skills You'll Learn</div>
                        <div className="flex flex-wrap gap-1.5">
                          {phase.skills.map(s => (
                            <span key={s} className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs font-medium text-zinc-300">{s}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Focus (master only) */}
                    {isMaster && phase.focus && (
                      <div>
                        <div className="text-[10px] font-black tracking-widest uppercase text-zinc-600 mb-1">Focus</div>
                        <p className="text-sm text-zinc-400 leading-relaxed">{phase.focus}</p>
                      </div>
                    )}

                    {/* Milestone / Project */}
                    {(phase.milestone || phase.project) && (
                      <div className={`rounded-xl p-3 border ${isMaster ? 'bg-yellow-500/5 border-yellow-500/15' : 'bg-violet-500/5 border-violet-500/15'}`}>
                        <div className="text-[10px] font-black tracking-widest uppercase text-zinc-600 mb-1">
                          {isMaster ? 'Milestone' : 'Project'}
                        </div>
                        <p className="text-sm text-zinc-300 leading-relaxed">{phase.milestone || phase.project}</p>
                      </div>
                    )}

                    {/* Resources */}
                    {!isMaster && phase.resources?.length > 0 && (
                      <div>
                        <div className="text-[10px] font-black tracking-widest uppercase text-zinc-600 mb-2">Resources</div>
                        <div className="space-y-1.5">
                          {phase.resources.map((r, ri) => (
                            <a key={ri} href={r.url} target="_blank" rel="noopener noreferrer"
                              className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-white/15 hover:bg-white/[0.06] transition-all group">
                              <span className="text-base">{RESOURCE_ICON[r.type] || '🔗'}</span>
                              <span className="text-xs font-medium text-zinc-400 group-hover:text-white transition-colors flex-1 min-w-0 truncate">{r.name}</span>
                              <LinkIcon />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          );
        })}
      </div>

      {/* Outcome */}
      {path.outcome && (
        <div className={`rounded-3xl p-6 border ${isMaster ? 'bg-yellow-500/5 border-yellow-500/20' : 'bg-emerald-500/5 border-emerald-500/20'}`}>
          <div className="text-xs font-black tracking-widest uppercase text-zinc-500 mb-2">Your Outcome</div>
          <p className={`text-base font-semibold leading-relaxed ${isMaster ? 'text-yellow-200/80' : 'text-emerald-200/80'}`}>{path.outcome}</p>
        </div>
      )}
    </div>
  );
};

// ─── Empty State ──────────────────────────────────────────────────────────────

const EmptyState = () => (
  <div className="py-24 text-center bg-black/20 border border-white/[0.06] rounded-3xl">
    <div className="text-6xl mb-5">🗺️</div>
    <h3 className="text-xl font-black text-white mb-2">No learning paths yet</h3>
    <p className="text-sm text-zinc-500 max-w-md mx-auto leading-relaxed mb-6">
      Go to <span className="text-zinc-300 font-bold">Explorer → Data</span>, find an AI innovation you're curious about, and click the <span className="text-violet-400 font-bold">Ask</span> button. After chatting with the AI, click <span className="text-violet-400 font-bold">Create Learning Path</span> to generate your first path.
    </p>
    <div className="flex items-center justify-center gap-6 text-xs text-zinc-700 font-medium">
      <span>① Explorer → Data tab</span>
      <span className="text-zinc-800">→</span>
      <span>② Click Ask button</span>
      <span className="text-zinc-800">→</span>
      <span>③ Chat with AI</span>
      <span className="text-zinc-800">→</span>
      <span>④ Create Learning Path</span>
    </div>
  </div>
);

// ─── Main LearningPathBuilder ─────────────────────────────────────────────────

const LearningPathBuilder = () => {
  const [paths, setPaths] = useState([]);
  const [masterPath, setMasterPath] = useState(null);
  const [selectedPath, setSelectedPath] = useState(null);
  const [viewingMaster, setViewingMaster] = useState(false);
  const [generatingMaster, setGeneratingMaster] = useState(false);
  const [masterError, setMasterError] = useState(null);
  const { progress, togglePhase, getPathProgress } = useProgress();

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('unblur_learning_paths') || '[]');
      setPaths(stored);
      const storedMaster = JSON.parse(localStorage.getItem('unblur_master_path') || 'null');
      setMasterPath(storedMaster);
    } catch {}
  }, []);

  const deletePath = (id) => {
    setPaths(prev => {
      const next = prev.filter(p => p.id !== id);
      localStorage.setItem('unblur_learning_paths', JSON.stringify(next));
      return next;
    });
    // Invalidate master path
    setMasterPath(null);
    localStorage.removeItem('unblur_master_path');
  };

  const generateMaster = async () => {
    if (paths.length < 2 || generatingMaster) return;
    setGeneratingMaster(true);
    setMasterError(null);

    try {
      const res = await fetch('/api/learning-path/master', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paths }),
      });

      if (!res.ok) throw new Error(`Failed (${res.status})`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setMasterPath(data);
      localStorage.setItem('unblur_master_path', JSON.stringify(data));
    } catch (err) {
      setMasterError(err.message);
    } finally {
      setGeneratingMaster(false);
    }
  };

  // Path detail view
  if (viewingMaster && masterPath) {
    return (
      <div className="w-full flex flex-col items-center py-10 pb-32">
        <div className="w-full max-w-4xl px-4">
          <PathDetail path={masterPath} isMaster onBack={() => setViewingMaster(false)} completedPhases={[]} />
        </div>
      </div>
    );
  }

  if (selectedPath) {
    return (
      <div className="w-full flex flex-col items-center py-10 pb-32">
        <div className="w-full max-w-4xl px-4">
          <PathDetail
            path={selectedPath}
            isMaster={false}
            onBack={() => setSelectedPath(null)}
            completedPhases={progress[selectedPath.id]?.completedPhases || []}
            onTogglePhase={(i) => togglePhase(selectedPath.id, i)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center py-10 pb-32 space-y-10">

      {/* Header */}
      <div className="text-center w-full relative">
        <h1 className="text-7xl md:text-9xl font-black text-white tracking-tighter uppercase mb-4 drop-shadow-2xl"
          style={{ fontFamily: "'Outfit', sans-serif" }}>
          Journeys
        </h1>
        <p className="text-base font-bold tracking-[0.4em] text-zinc-500 uppercase flex items-center justify-center gap-4">
          <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse shadow-[0_0_10px_rgba(250,204,21,0.8)]" />
          AI-Generated Learning Paths
          <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse shadow-[0_0_10px_rgba(250,204,21,0.8)]" />
        </p>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-40 bg-yellow-600/10 blur-[100px] pointer-events-none" />
      </div>

      <div className="w-full max-w-6xl px-4 space-y-6">

        {/* Stats bar */}
        {paths.length > 0 && (
          <div className="flex items-center gap-6 px-6 py-4 bg-black/40 border border-white/10 rounded-3xl backdrop-blur-md">
            <div className="text-center">
              <div className="text-2xl font-black text-white">{paths.length}</div>
              <div className="text-[10px] font-black tracking-widest uppercase text-zinc-600">Paths</div>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div className="text-center">
              <div className="text-2xl font-black text-white">
                {paths.reduce((sum, p) => sum + (p.phases?.length || 0), 0)}
              </div>
              <div className="text-[10px] font-black tracking-widest uppercase text-zinc-600">Total Phases</div>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div className="text-center">
              <div className="text-2xl font-black text-white">
                {[...new Set(paths.flatMap(p => p.technologies || []))].length}
              </div>
              <div className="text-[10px] font-black tracking-widest uppercase text-zinc-600">Technologies</div>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div className="flex-1 flex flex-wrap gap-1.5">
              {[...new Set(paths.flatMap(p => p.technologies || []))].slice(0, 6).map(t => (
                <span key={t} className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/20 text-xs font-medium text-cyan-400">{t}</span>
              ))}
            </div>
          </div>
        )}

        {/* Master Path Card — always shown if paths > 0 */}
        {paths.length > 0 && (
          <MasterPathCard
            masterPath={masterPath}
            pathCount={paths.length}
            generating={generatingMaster}
            onGenerate={generateMaster}
            onOpen={() => setViewingMaster(true)}
          />
        )}

        {masterError && (
          <div className="px-4 py-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
            ⚠ Master path generation failed: {masterError}
          </div>
        )}

        {/* Individual Path Folders */}
        {paths.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="text-xs font-black tracking-[0.3em] uppercase text-zinc-500 px-1">
              Individual Paths
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {paths.map((path, i) => (
                <FolderCard
                  key={path.id || i}
                  path={path}
                  onOpen={setSelectedPath}
                  onDelete={deletePath}
                  pathProgress={progress[path.id]}
                />
              ))}
            </div>
          </>
        )}

      </div>
    </div>
  );
};

export default LearningPathBuilder;
