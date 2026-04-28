import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Edit2, Mail, Phone, Briefcase, Settings, Bell, Shield,
  LogOut, ChevronRight, Camera, X, Share2, Copy,
  MessageCircle, Globe, Link, Check, Bookmark, Heart,
  Newspaper, Cpu, ExternalLink, Trash2
} from 'lucide-react';

// ─── Share Modal ──────────────────────────────────────────────────────────────
const ShareModal = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md bg-zinc-900 border border-white/10 p-8 rounded-3xl flex flex-col items-center text-center shadow-[0_8px_32px_rgba(0,0,0,0.8)] relative"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors bg-white/5 p-2 rounded-full">
          <X size={20} />
        </button>
        <div className="w-16 h-16 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-2xl flex items-center justify-center text-blue-400 mb-6">
          <Share2 size={32} />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Share Profile</h2>
        <p className="text-zinc-400 mb-8 text-sm">Anyone with this link can view your public profile.</p>
        <div className="w-full flex items-center gap-2 p-2 bg-black/40 border border-white/10 rounded-xl mb-8">
          <span className="flex-1 text-sm text-zinc-300 truncate pl-3 font-medium text-left">unblur.io/u/shrutidaware</span>
          <button onClick={() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors">
            {copied ? <Check size={18} className="text-emerald-400" /> : <Copy size={18} />}
          </button>
        </div>
        <div className="flex gap-4">
          <button className="w-12 h-12 rounded-full bg-[#1DA1F2]/10 text-[#1DA1F2] border border-[#1DA1F2]/20 flex items-center justify-center hover:bg-[#1DA1F2]/20 transition-all"><MessageCircle size={20} /></button>
          <button className="w-12 h-12 rounded-full bg-[#0A66C2]/10 text-[#0A66C2] border border-[#0A66C2]/20 flex items-center justify-center hover:bg-[#0A66C2]/20 transition-all"><Globe size={20} /></button>
          <button className="w-12 h-12 rounded-full bg-white/10 text-white border border-white/10 flex items-center justify-center hover:bg-white/20 transition-all"><Link size={20} /></button>
        </div>
      </motion.div>
    </div>
  );
};

// ─── Settings row ─────────────────────────────────────────────────────────────
const SettingItem = ({ icon, title, subtitle, onClick }) => (
  <button onClick={onClick}
    className="w-full flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-transparent hover:border-white/10 transition-all text-left group"
  >
    <div className="flex items-center gap-4">
      <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-zinc-400 group-hover:text-white group-hover:bg-white/10 transition-all">
        {icon}
      </div>
      <div>
        <h3 className="text-white font-medium text-[15px]">{title}</h3>
        <p className="text-zinc-500 text-sm mt-0.5">{subtitle}</p>
      </div>
    </div>
    <ChevronRight size={20} className="text-zinc-600 group-hover:text-white transition-colors" />
  </button>
);

// ─── Saved & Liked helpers ────────────────────────────────────────────────────
function readLS(key) {
  try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
}

// Saved tab: innovations saved from Explorer + community posts bookmarked
const SavedTab = () => {
  const [innovations, setInnovations] = useState(() => readLS('unblur_saved_items'));
  const [posts, setPosts] = useState(() => readLS('unblur_saved_posts'));

  const removeInnovation = (id) => {
    const updated = innovations.filter(i => i.id !== id);
    setInnovations(updated);
    localStorage.setItem('unblur_saved_items', JSON.stringify(updated));
    const ids = readLS('unblur_saved_ids').filter(i => i !== id);
    localStorage.setItem('unblur_saved_ids', JSON.stringify(ids));
  };

  const removePost = (id) => {
    const updated = posts.filter(p => p.id !== id);
    setPosts(updated);
    localStorage.setItem('unblur_saved_posts', JSON.stringify(updated));
    const ids = readLS('unblur_saved_posts_ids').filter(i => i !== id);
    localStorage.setItem('unblur_saved_posts_ids', JSON.stringify(ids));
  };

  if (!innovations.length && !posts.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Bookmark size={40} className="text-zinc-700 mb-4" />
        <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs">Nothing saved yet</p>
        <p className="text-zinc-700 text-xs mt-2">Save innovations from Explorer or bookmark community posts</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Saved Innovations */}
      {innovations.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Cpu size={14} className="text-violet-400" />
            <span className="text-[10px] font-black tracking-widest uppercase text-zinc-500">Saved Innovations ({innovations.length})</span>
          </div>
          <div className="space-y-3">
            {innovations.map(item => (
              <motion.div key={item.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="flex items-start justify-between gap-4 p-4 bg-white/5 border border-white/8 rounded-2xl hover:border-white/15 transition-all group">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-sm font-bold text-white truncate">{item.name}</span>
                    <span className="text-[10px] font-black text-violet-400 bg-violet-400/10 border border-violet-400/20 px-2 py-0.5 rounded-full uppercase tracking-wider flex-shrink-0">{item.category}</span>
                  </div>
                  <p className="text-xs text-zinc-500 mb-2">{item.company}</p>
                  {item.techStack?.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {item.techStack.slice(0, 4).map(t => (
                        <span key={t} className="text-[10px] px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-medium">{t}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {item.url && (
                    <a href={item.url} target="_blank" rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-500 hover:text-white transition-all">
                      <ExternalLink size={14} />
                    </a>
                  )}
                  <button onClick={() => removeInnovation(item.id)}
                    className="p-2 rounded-xl bg-white/5 hover:bg-red-500/20 text-zinc-600 hover:text-red-400 transition-all opacity-0 group-hover:opacity-100">
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Saved Community Posts */}
      {posts.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <MessageCircle size={14} className="text-yellow-400" />
            <span className="text-[10px] font-black tracking-widest uppercase text-zinc-500">Bookmarked Posts ({posts.length})</span>
          </div>
          <div className="space-y-3">
            {posts.map(post => (
              <motion.div key={post.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="flex items-start justify-between gap-4 p-4 bg-white/5 border border-white/8 rounded-2xl hover:border-white/15 transition-all group">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white mb-1 leading-snug">{post.title}</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-zinc-500">{post.author}</span>
                    <span className="text-zinc-700 text-xs">·</span>
                    <span className="text-[10px] font-black text-yellow-400 bg-yellow-400/10 border border-yellow-400/20 px-2 py-0.5 rounded-full uppercase tracking-wider">{post.tag}</span>
                  </div>
                </div>
                <button onClick={() => removePost(post.id)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-red-500/20 text-zinc-600 hover:text-red-400 transition-all opacity-0 group-hover:opacity-100 flex-shrink-0">
                  <Trash2 size={14} />
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Liked tab: news articles liked from News + community posts upvoted
const LikedTab = () => {
  const [news, setNews] = useState(() => readLS('unblur_liked_news'));
  const [posts, setPosts] = useState(() => {
    const ids = new Set(readLS('unblur_liked_posts'));
    // Reconstruct liked posts from TechCommunity's POSTS array stored in localStorage
    // We only have IDs, so we'll show what we can from ids
    return readLS('unblur_liked_posts_data');
  });

  const removeNews = (id) => {
    const updated = news.filter(n => n.id !== id);
    setNews(updated);
    localStorage.setItem('unblur_liked_news', JSON.stringify(updated));
  };

  if (!news.length && !posts.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Heart size={40} className="text-zinc-700 mb-4" />
        <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs">No likes yet</p>
        <p className="text-zinc-700 text-xs mt-2">Like news articles or upvote community posts to see them here</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Liked News */}
      {news.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Newspaper size={14} className="text-pink-400" />
            <span className="text-[10px] font-black tracking-widest uppercase text-zinc-500">Liked News ({news.length})</span>
          </div>
          <div className="space-y-3">
            {news.map(article => (
              <motion.div key={article.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="flex items-start justify-between gap-4 p-4 bg-white/5 border border-white/8 rounded-2xl hover:border-white/15 transition-all group">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white mb-1 leading-snug">{article.title}</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    {article.source && <span className="text-xs text-zinc-500">{article.source}</span>}
                    {article.category && (
                      <>
                        <span className="text-zinc-700 text-xs">·</span>
                        <span className="text-[10px] font-black text-pink-400 bg-pink-400/10 border border-pink-400/20 px-2 py-0.5 rounded-full uppercase tracking-wider">{article.category}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {article.url && (
                    <a href={article.url} target="_blank" rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-500 hover:text-white transition-all">
                      <ExternalLink size={14} />
                    </a>
                  )}
                  <button onClick={() => removeNews(article.id)}
                    className="p-2 rounded-xl bg-white/5 hover:bg-red-500/20 text-zinc-600 hover:text-red-400 transition-all opacity-0 group-hover:opacity-100">
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Liked Community Posts */}
      {posts.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <MessageCircle size={14} className="text-violet-400" />
            <span className="text-[10px] font-black tracking-widest uppercase text-zinc-500">Upvoted Posts ({posts.length})</span>
          </div>
          <div className="space-y-3">
            {posts.map(post => (
              <motion.div key={post.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-white/5 border border-white/8 rounded-2xl hover:border-white/15 transition-all">
                <p className="text-sm font-bold text-white mb-1 leading-snug">{post.title}</p>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-500">{post.author}</span>
                  <span className="text-zinc-700 text-xs">·</span>
                  <span className="text-[10px] font-black text-violet-400 bg-violet-400/10 border border-violet-400/20 px-2 py-0.5 rounded-full uppercase tracking-wider">{post.tag}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Main Profile ─────────────────────────────────────────────────────────────
const Profile = ({ onViewChange }) => {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [activeActivityTab, setActiveActivityTab] = useState('saved');

  return (
    <div className="w-full flex flex-col items-center lg:pr-32">
      {/* Page Title */}
      <motion.h2
        initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="text-4xl md:text-5xl font-extrabold tracking-tighter bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-transparent mb-12 uppercase text-center"
        style={{ fontFamily: "'Outfit', sans-serif" }}
      >
        Your Profile
      </motion.h2>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-3xl self-start pb-20 space-y-6">

        {/* ── Profile card ── */}
        <div className="relative px-8 pt-8 pb-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.5)] mt-10">
          {/* Picture & buttons */}
          <div className="flex justify-between items-start mb-8">
            <div className="relative group">
              <div className="w-32 h-32 rounded-full border-4 border-zinc-950 overflow-hidden shadow-[0_0_30px_rgba(59,130,246,0.3)] bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center">
                <span className="text-4xl font-bold text-zinc-600">S</span>
              </div>
              <button className="absolute bottom-2 right-2 p-2 bg-blue-600 rounded-full text-white shadow-lg hover:bg-blue-500 transition-colors">
                <Camera size={16} />
              </button>
            </div>
            <div className="flex gap-3 mt-2">
              <button onClick={() => onViewChange('edit-profile')}
                className="px-5 py-2.5 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 rounded-xl text-white font-medium flex items-center gap-2 transition-all">
                <Edit2 size={16} /> Edit Profile
              </button>
              <button onClick={() => setIsShareModalOpen(true)}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl text-white font-medium flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(59,130,246,0.4)]">
                <Share2 size={16} /> Share Profile
              </button>
            </div>
          </div>

          {/* Text details */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-1">Shruti Daware</h1>
            <p className="text-blue-400 font-medium flex items-center gap-2 mb-4">
              <Briefcase size={16} /> Software Engineer / Tech Enthusiast
            </p>
            <div className="flex flex-col sm:flex-row gap-6 mt-6">
              <div className="flex items-center gap-3 text-zinc-300 bg-white/5 py-3 px-4 rounded-xl border border-white/5 flex-1">
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400"><Mail size={20} /></div>
                <div>
                  <p className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Email directly</p>
                  <p className="text-sm font-medium">shruti.daware@unblur.io</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-zinc-300 bg-white/5 py-3 px-4 rounded-xl border border-white/5 flex-1">
                <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400"><Phone size={20} /></div>
                <div>
                  <p className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Mobile number</p>
                  <p className="text-sm font-medium">+91 98765 43210</p>
                </div>
              </div>
            </div>
          </div>

          <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent my-8" />

          {/* Settings */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-white mb-6">Account Settings</h2>
            <div className="grid grid-cols-1 gap-4 border-b border-white/5 pb-8 mb-4">
              <SettingItem icon={<Settings />} title="General Preferences" subtitle="Language, timezone, appearance" onClick={() => onViewChange('settings-general')} />
              <SettingItem icon={<Shield />} title="Login & Security" subtitle="Passwords, 2FA, connected devices" onClick={() => onViewChange('settings-security')} />
              <SettingItem icon={<Bell />} title="Notifications" subtitle="Email updates, push notifications" onClick={() => onViewChange('settings-notifications')} />
            </div>
            <button className="w-full mt-4 py-4 px-6 rounded-2xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-500 font-semibold flex items-center justify-center gap-3 transition-all">
              <LogOut size={20} /> Log Out of Unblur
            </button>
          </div>
        </div>

        {/* ── Saved & Liked activity card ── */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.5)] overflow-hidden">
          {/* Tab header */}
          <div className="flex border-b border-white/8">
            <button
              onClick={() => setActiveActivityTab('saved')}
              className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-black uppercase tracking-widest transition-all ${activeActivityTab === 'saved' ? 'text-white border-b-2 border-white' : 'text-zinc-600 hover:text-zinc-400'}`}
            >
              <Bookmark size={15} className={activeActivityTab === 'saved' ? 'text-yellow-400' : ''} />
              Saved
            </button>
            <button
              onClick={() => setActiveActivityTab('liked')}
              className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-black uppercase tracking-widest transition-all ${activeActivityTab === 'liked' ? 'text-white border-b-2 border-white' : 'text-zinc-600 hover:text-zinc-400'}`}
            >
              <Heart size={15} className={activeActivityTab === 'liked' ? 'text-pink-400 fill-pink-400' : ''} />
              Liked
            </button>
          </div>

          {/* Tab content */}
          <div className="p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeActivityTab}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                {activeActivityTab === 'saved' ? <SavedTab /> : <LikedTab />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {isShareModalOpen && <ShareModal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} />}
      </AnimatePresence>
    </div>
  );
};

export default Profile;
