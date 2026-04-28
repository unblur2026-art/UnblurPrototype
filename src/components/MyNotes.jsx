"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, FileText, PenTool, Calendar, Lightbulb, BookOpen, Code, X, Loader2 } from 'lucide-react';
import { createClient } from '../utils/supabase/client';

const ICON_OPTIONS = [
  { key: 'file',    icon: FileText,   color: 'rgba(59,130,246,0.5)',   border: 'border-blue-500/30',    hover: 'group-hover:border-blue-400' },
  { key: 'pen',     icon: PenTool,    color: 'rgba(168,85,247,0.5)',   border: 'border-purple-500/30',  hover: 'group-hover:border-purple-400' },
  { key: 'cal',     icon: Calendar,   color: 'rgba(16,185,129,0.5)',   border: 'border-emerald-500/30', hover: 'group-hover:border-emerald-400' },
  { key: 'idea',    icon: Lightbulb,  color: 'rgba(234,179,8,0.5)',    border: 'border-yellow-500/30',  hover: 'group-hover:border-yellow-400' },
  { key: 'book',    icon: BookOpen,   color: 'rgba(239,68,68,0.5)',    border: 'border-red-500/30',     hover: 'group-hover:border-red-400' },
  { key: 'code',    icon: Code,       color: 'rgba(20,184,166,0.5)',   border: 'border-teal-500/30',    hover: 'group-hover:border-teal-400' },
];

function getIconConfig(key) {
  return ICON_OPTIONS.find(o => o.key === key) || ICON_OPTIONS[0];
}

// Fallback notebooks shown when user is not logged in or no notes yet
const DEFAULT_NOTEBOOKS = [
  { id: 'local-1', title: 'HACKSPECTRA IDEATION', icon_key: 'idea',  section: 'HACKSPECTRA IDEATION' },
  { id: 'local-2', title: 'ROUGH WORK',           icon_key: 'pen',   section: 'ROUGH WORK' },
  { id: 'local-3', title: 'ACADEMIC PLANNING',    icon_key: 'cal',   section: 'ACADEMIC PLANNING' },
];

const MyNotes = ({ onEnterEditor }) => {
  const [notebooks, setNotebooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newIconKey, setNewIconKey] = useState('file');
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const supabase = createClient();

  useEffect(() => {
    loadNotebooks();
  }, []);

  const loadNotebooks = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setNotebooks(DEFAULT_NOTEBOOKS);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('notes')
        .select('id, title, section, icon_key, created_at')
        .eq('user_id', user.id)
        .is('parent_id', null)           // top-level notebooks only
        .order('created_at', { ascending: true });

      if (error || !data?.length) {
        // Table might not exist yet or no notes — use defaults
        setNotebooks(DEFAULT_NOTEBOOKS);
      } else {
        setNotebooks(data);
      }
    } catch {
      setNotebooks(DEFAULT_NOTEBOOKS);
    } finally {
      setLoading(false);
    }
  };

  const createNotebook = async () => {
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const title = newTitle.trim().toUpperCase();

      if (user) {
        const { data, error } = await supabase
          .from('notes')
          .insert([{ title, section: title, icon_key: newIconKey, content: '', user_id: user.id }])
          .select()
          .single();
        if (data && !error) {
          setNotebooks(prev => [...prev, data]);
        }
      } else {
        // Unauthenticated — add locally
        const local = { id: `local-${Date.now()}`, title, section: title, icon_key: newIconKey };
        setNotebooks(prev => [...prev, local]);
      }
      setNewTitle('');
      setNewIconKey('file');
      setShowCreate(false);
    } catch {}
    finally { setCreating(false); }
  };

  const deleteNotebook = async (id, e) => {
    e.stopPropagation();
    if (!id.toString().startsWith('local-')) {
      setDeletingId(id);
      try {
        await supabase.from('notes').delete().eq('id', id);
      } catch {}
      setDeletingId(null);
    }
    setNotebooks(prev => prev.filter(n => n.id !== id));
  };

  const filtered = notebooks.filter(n =>
    !searchQuery || n.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full flex flex-col items-center">
      {/* Header */}
      <div className="relative w-full max-w-4xl flex items-center justify-center mb-16">
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-extrabold tracking-tighter bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent uppercase text-center"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          MY NOTES
        </motion.h2>

        {/* Search */}
        <div className="absolute right-0 flex items-center">
          <AnimatePresence mode="wait">
            {!isSearchOpen ? (
              <motion.button key="search-icon" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8, x: 20 }}
                onClick={() => setIsSearchOpen(true)}
                className="p-3 rounded-full bg-white/5 border-2 border-white/10 text-zinc-400 hover:text-white hover:border-white/40 transition-all duration-300">
                <Search className="w-6 h-6" />
              </motion.button>
            ) : (
              <motion.div key="search-bar" initial={{ opacity: 0, width: 0, x: 20 }} animate={{ opacity: 1, width: '300px', x: 0 }} exit={{ opacity: 0, width: 0, x: 20 }}
                className="flex items-center bg-white/5 border-2 border-white/20 rounded-full px-4 py-2 backdrop-blur-xl">
                <Search className="w-5 h-5 text-zinc-500 mr-2" />
                <input autoFocus type="text" placeholder="SEARCH NOTES..." value={searchQuery || ''}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="bg-transparent border-none outline-none text-white text-sm font-bold tracking-widest w-full placeholder:text-zinc-600" />
                <button onClick={() => { setIsSearchOpen(false); setSearchQuery(''); }} className="ml-2 text-zinc-500 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="flex items-center gap-3 text-zinc-600 py-16">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm font-medium">Loading notebooks...</span>
        </div>
      ) : (
        <>
          {/* Notebooks Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
            {filtered.map((note, i) => (
              <NoteCard
                key={note.id}
                note={note}
                index={i}
                onDelete={(e) => deleteNotebook(note.id, e)}
                deleting={deletingId === note.id}
                onClick={() => onEnterEditor(note.section || note.title)}
              />
            ))}

            {/* Create New Button */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: filtered.length * 0.1 }}
              className="flex flex-col items-center justify-center space-y-4 min-h-[14rem]"
            >
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowCreate(true)}
                className="w-20 h-20 rounded-full bg-white/5 border-2 border-white/10 flex items-center justify-center text-zinc-500 hover:text-white hover:border-white/40 transition-all duration-300 group relative"
              >
                <div className="absolute inset-0 rounded-full bg-white/0 group-hover:bg-white/5 blur-xl transition-all duration-300" />
                <Plus className="w-10 h-10 relative z-10" />
              </motion.button>
              <span className="text-zinc-500 font-bold uppercase tracking-[0.3em] text-[10px]">CREATE MORE</span>
            </motion.div>
          </div>

          {/* Create Modal */}
          <AnimatePresence>
            {showCreate && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
                onClick={() => setShowCreate(false)}
              >
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 20, scale: 0.95 }}
                  onClick={e => e.stopPropagation()}
                  className="bg-zinc-950 border border-white/15 rounded-3xl p-8 w-full max-w-md shadow-2xl"
                >
                  <h3 className="text-lg font-black text-white tracking-widest uppercase mb-6">New Notebook</h3>

                  <input
                    autoFocus
                    type="text"
                    placeholder="Notebook title..."
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && createNotebook()}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30 text-sm font-medium mb-5"
                  />

                  {/* Icon picker */}
                  <div className="mb-6">
                    <div className="text-[10px] font-black tracking-widest uppercase text-zinc-600 mb-3">Choose icon</div>
                    <div className="flex gap-2.5">
                      {ICON_OPTIONS.map(opt => {
                        const Icon = opt.icon;
                        return (
                          <button key={opt.key} onClick={() => setNewIconKey(opt.key)}
                            className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all ${newIconKey === opt.key ? 'bg-white/15 border-white/40 text-white' : 'bg-white/5 border-white/10 text-zinc-500 hover:text-white hover:border-white/25'}`}>
                            <Icon className="w-5 h-5" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => setShowCreate(false)}
                      className="flex-1 py-3 rounded-2xl bg-white/5 border border-white/10 text-zinc-400 text-sm font-black hover:text-white transition-all">
                      Cancel
                    </button>
                    <button onClick={createNotebook} disabled={!newTitle.trim() || creating}
                      className="flex-1 py-3 rounded-2xl bg-white text-black text-sm font-black hover:bg-zinc-200 transition-all disabled:opacity-40 flex items-center justify-center gap-2">
                      {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                      Create
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
};

const NoteCard = ({ note, index, onClick, onDelete, deleting }) => {
  const cfg = getIconConfig(note.icon_key);
  const Icon = cfg.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      whileHover={{ y: -8, scale: 1.02 }}
      onClick={onClick}
      className={`group relative p-10 rounded-[2.5rem] bg-white/[0.03] border-2 ${cfg.border} ${cfg.hover} transition-all duration-500 cursor-pointer overflow-hidden flex flex-col items-start space-y-6 h-56`}
    >
      {/* Glow */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-3xl pointer-events-none"
        style={{ background: `radial-gradient(circle at center, ${cfg.color} 0%, transparent 70%)` }} />

      {/* Delete button */}
      <button
        onClick={onDelete}
        className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-zinc-700 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100 z-20"
      >
        {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
      </button>

      <div className="relative z-10 p-3 rounded-2xl bg-white/5 text-white/80 group-hover:text-white transition-colors duration-300">
        <Icon className="w-8 h-8" />
      </div>

      <h3 className="relative z-10 text-2xl font-black text-zinc-300 group-hover:text-white transition-colors duration-300 tracking-[0.1em] uppercase">
        {note.title}
      </h3>

      <div className="absolute bottom-0 left-0 w-full h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ backgroundColor: cfg.color }} />
    </motion.div>
  );
};

export default MyNotes;
