"use client";
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Category → gradient mapping (since images are on paid APITube tier)
const CATEGORY_GRADIENTS = {
  'AI INDUSTRY NEWS':      'from-violet-900 via-purple-800 to-indigo-900',
  'CRYPTO INDUSTRY NEWS':  'from-yellow-900 via-orange-800 to-red-900',
  'TECHNOLOGY':            'from-cyan-900 via-blue-800 to-indigo-900',
  'SCIENCE AND TECHNOLOGY':'from-teal-900 via-cyan-800 to-blue-900',
  'STARTUPS':              'from-green-900 via-emerald-800 to-teal-900',
  'ENTERPRISE':            'from-slate-800 via-zinc-700 to-slate-900',
  'INNOVATION':            'from-fuchsia-900 via-pink-800 to-rose-900',
  'INFRASTRUCTURE':        'from-zinc-800 via-stone-700 to-zinc-900',
  'STRATEGY':              'from-blue-900 via-indigo-800 to-violet-900',
  'TRENDING NEWS':         'from-pink-900 via-rose-800 to-red-900',
  'LATEST NEWS':           'from-cyan-900 via-sky-800 to-blue-900',
  DEFAULT:                 'from-zinc-900 via-neutral-800 to-zinc-900',
};

function getCategoryGradient(category) {
  const key = (category || '').toUpperCase();
  return CATEGORY_GRADIENTS[key] || CATEGORY_GRADIENTS.DEFAULT;
}

function formatCount(n) {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(n);
}

function formatRelativeTime(iso) {
  if (!iso) return '';
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function formatCommentTime(date) {
  const diff = Math.floor((Date.now() - date) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

// ─── Article Image / Gradient ─────────────────────────────────────────────────

const ArticleVisual = ({ news, className = '' }) => (
  <div className={`relative w-full h-full ${className}`}>
    {news.image ? (
      <img
        src={news.image}
        alt={news.headline}
        className="absolute inset-0 w-full h-full object-cover"
        loading="lazy"
      />
    ) : (
      <div className={`absolute inset-0 bg-gradient-to-br ${getCategoryGradient(news.category)}`}>
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 30% 40%, rgba(255,255,255,0.15) 0%, transparent 60%)' }} />
      </div>
    )}
    {news.isBreaking && (
      <div className="absolute top-4 right-4 z-10 px-2 py-1 bg-red-500 rounded-full text-[9px] font-black tracking-widest uppercase text-white animate-pulse">
        Breaking
      </div>
    )}
  </div>
);

// ─── News Card ────────────────────────────────────────────────────────────────

const NewsCard = ({ news, onClick, isLarge = false, likeCount, liked }) => (
  <motion.div
    whileHover={{ y: -5, scale: 1.01 }}
    onClick={() => onClick(news)}
    className={`group relative overflow-hidden bg-black/40 border border-white/10 rounded-3xl cursor-pointer backdrop-blur-md transition-all duration-500 hover:border-white/30 hover:shadow-2xl hover:shadow-white/5 ${isLarge ? 'md:flex-row flex-col flex' : 'flex flex-col'}`}
  >
    <div className={`relative overflow-hidden ${isLarge ? 'md:w-1/2 w-full aspect-video md:aspect-auto min-h-[240px]' : 'w-full aspect-video'}`}>
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10" />
      <ArticleVisual news={news} className="absolute inset-0" />
      <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2">
        <span className="px-3 py-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-[10px] font-black tracking-widest uppercase text-white">
          {news.category}
        </span>
        {news.publishedAt && (
          <span className="text-[10px] text-white/50 font-medium">{formatRelativeTime(news.publishedAt)}</span>
        )}
      </div>
    </div>

    <div className={`p-6 flex flex-col justify-center ${isLarge ? 'md:w-1/2 w-full p-10' : 'flex-1'}`}>
      <h3 className={`font-black text-white uppercase tracking-tight mb-4 ${isLarge ? 'text-2xl md:text-4xl leading-none' : 'text-xl leading-tight'}`}>
        {news.headline}
      </h3>
      <p className="text-zinc-400 font-medium leading-relaxed mb-6 line-clamp-3">
        {news.summary}
      </p>

      <div className="mt-auto flex items-center justify-between">
        <div className="flex items-center gap-2 text-zinc-500 font-bold uppercase tracking-widest text-[10px] group-hover:text-white transition-colors">
          Read Full Article
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12h14m-7-7 7 7-7 7" /></svg>
        </div>
        <div className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest ${liked ? 'text-pink-500' : 'text-zinc-600'}`}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.5">
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
          {formatCount(likeCount)}
        </div>
      </div>
    </div>
  </motion.div>
);

// ─── News Modal ───────────────────────────────────────────────────────────────

const NewsModal = ({ news, onClose, liked, likeCount, onToggleLike, comments, onAddComment }) => {
  const [discussOpen, setDiscussOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const commentsEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (discussOpen && commentsEndRef.current) {
      commentsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [comments, discussOpen]);

  useEffect(() => {
    if (discussOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [discussOpen]);

  const handleSubmitComment = (e) => {
    e.preventDefault();
    const text = commentText.trim();
    if (!text) return;
    onAddComment(news.id, { text, replyTo: replyingTo });
    setCommentText('');
    setReplyingTo(null);
  };

  if (!news) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-8"
    >
      <div className="absolute inset-0 bg-black/80 backdrop-blur-xl" onClick={onClose} />

      <motion.div
        initial={{ y: 50, scale: 0.95, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 20, scale: 0.95, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative w-full max-w-4xl max-h-[90vh] bg-zinc-950 border border-white/10 rounded-[2.5rem] overflow-hidden flex flex-col shadow-2xl"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 z-50 w-10 h-10 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/10 hover:bg-white hover:text-black transition-colors"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1 w-full hide-scrollbar">
          {/* Hero Visual */}
          <div className="w-full relative h-[35vh] min-h-[240px]">
            <ArticleVisual news={news} className="absolute inset-0" />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent z-10" />

            <div className="absolute bottom-0 left-0 w-full p-8 md:p-12 z-20">
              <div className="flex items-center gap-3 mb-4">
                <span className="px-3 py-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-[10px] font-black tracking-widest uppercase text-white inline-block">
                  {news.category}
                </span>
                {news.publishedAt && (
                  <span className="text-[11px] text-white/50 font-medium">{formatRelativeTime(news.publishedAt)}</span>
                )}
                {news.readTime && (
                  <span className="text-[11px] text-white/40 font-medium">{news.readTime} min read</span>
                )}
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tighter leading-none drop-shadow-lg">
                {news.headline}
              </h2>
            </div>
          </div>

          {/* Article Body */}
          <div className="p-8 md:p-12 pt-4">
            <p className="text-zinc-300 text-lg md:text-xl font-medium leading-relaxed opacity-90">
              {news.fullText || news.summary}
            </p>
            {news.source && (
              <p className="mt-4 text-xs text-zinc-600 font-medium uppercase tracking-widest">
                Source: {news.source}
              </p>
            )}
          </div>

          {/* Comments Panel */}
          <AnimatePresence>
            {discussOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden border-t border-white/10"
              >
                <div className="p-8 md:p-12 pt-8 space-y-8">
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-black tracking-[0.4em] uppercase text-zinc-500">
                      Discussion
                    </span>
                    <span className="px-2.5 py-0.5 bg-white/5 border border-white/10 rounded-full text-[10px] font-black text-zinc-400">
                      {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
                    </span>
                  </div>

                  {comments.length === 0 ? (
                    <div className="text-center py-10 text-zinc-600 font-bold uppercase tracking-widest text-xs">
                      Be the first to share your thoughts
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {comments.map((c) => (
                        <motion.div
                          key={c.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="group"
                        >
                          {c.replyTo && (
                            <div className="text-[10px] font-black tracking-widest text-zinc-600 uppercase mb-2 ml-1 flex items-center gap-2">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="m9 18 6-6-6-6" /></svg>
                              Replying to <span className="text-zinc-400">{c.replyTo}</span>
                            </div>
                          )}
                          <div className="flex gap-4 items-start">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-500 to-violet-600 flex-shrink-0 flex items-center justify-center text-white text-xs font-black">
                              U
                            </div>
                            <div className="flex-1 bg-white/[0.03] border border-white/8 rounded-2xl px-5 py-4">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] font-black tracking-widest text-zinc-400 uppercase">You</span>
                                <span className="text-[10px] text-zinc-600 font-medium">{formatCommentTime(c.time)}</span>
                              </div>
                              <p className="text-white/80 text-sm font-medium leading-relaxed">{c.text}</p>
                              <button
                                onClick={() => setReplyingTo('You')}
                                className="mt-3 text-[10px] font-black tracking-widest text-zinc-600 hover:text-cyan-400 uppercase transition-colors opacity-0 group-hover:opacity-100"
                              >
                                Reply
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                      <div ref={commentsEndRef} />
                    </div>
                  )}

                  {/* Comment Input */}
                  <form onSubmit={handleSubmitComment} className="flex flex-col gap-3">
                    {replyingTo && (
                      <div className="flex items-center gap-2 text-[10px] font-black tracking-widest text-cyan-400 uppercase">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="m9 18 6-6-6-6" /></svg>
                        Replying to {replyingTo}
                        <button type="button" onClick={() => setReplyingTo(null)} className="ml-2 text-zinc-600 hover:text-white transition-colors">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 6 6 18M6 6l12 12" /></svg>
                        </button>
                      </div>
                    )}
                    <div className="flex gap-3 items-end">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-500 to-violet-600 flex-shrink-0 flex items-center justify-center text-white text-xs font-black">
                        U
                      </div>
                      <div className="flex-1 flex gap-3 items-end bg-white/[0.04] border border-white/10 rounded-2xl px-5 py-4 focus-within:border-white/30 transition-colors">
                        <textarea
                          ref={inputRef}
                          rows={1}
                          value={commentText}
                          onChange={(e) => {
                            setCommentText(e.target.value);
                            e.target.style.height = 'auto';
                            e.target.style.height = e.target.scrollHeight + 'px';
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleSubmitComment(e);
                            }
                          }}
                          placeholder="Share your thoughts..."
                          className="flex-1 bg-transparent border-none outline-none text-white/90 text-sm font-medium leading-relaxed resize-none placeholder:text-zinc-600 hide-scrollbar"
                          style={{ minHeight: '24px', maxHeight: '120px', overflow: 'hidden' }}
                        />
                        <motion.button
                          type="submit"
                          disabled={!commentText.trim()}
                          whileTap={{ scale: 0.9 }}
                          className="flex-shrink-0 w-9 h-9 rounded-full bg-white text-black flex items-center justify-center disabled:opacity-20 disabled:cursor-not-allowed hover:bg-zinc-200 transition-colors shadow-[0_0_15px_rgba(255,255,255,0.3)]"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                            <path d="M5 12h14m-7-7 7 7-7 7" />
                          </svg>
                        </motion.button>
                      </div>
                    </div>
                    <p className="text-[10px] text-zinc-700 ml-12 font-medium">Press Enter to post · Shift+Enter for new line</p>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Social Action Bar */}
        <div className="p-6 md:px-12 bg-zinc-900/50 border-t border-white/5 flex items-center justify-between backdrop-blur-lg flex-shrink-0">
          <div className="flex items-center gap-6">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => onToggleLike(news.id)}
              className="flex items-center gap-3 text-zinc-400 hover:text-pink-500 transition-colors group"
            >
              <div className={`w-12 h-12 rounded-full border flex items-center justify-center transition-all ${liked ? 'bg-pink-500/20 border-pink-500 text-pink-500 shadow-[0_0_20px_rgba(236,72,153,0.4)]' : 'bg-white/5 border-white/10 group-hover:border-pink-500/50'}`}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.5">
                  <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                </svg>
              </div>
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-0.5">Appreciate</div>
                <motion.div
                  key={likeCount}
                  initial={{ y: liked ? -8 : 8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className={`font-black ${liked ? 'text-pink-500' : 'text-white'}`}
                >
                  {formatCount(likeCount)}
                </motion.div>
              </div>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setDiscussOpen(!discussOpen)}
              className="flex items-center gap-3 text-zinc-400 hover:text-cyan-400 transition-colors group"
            >
              <div className={`w-12 h-12 rounded-full border flex items-center justify-center transition-all ${discussOpen ? 'bg-cyan-400/20 border-cyan-400 text-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.3)]' : 'bg-white/5 border-white/10 group-hover:border-cyan-400/50'}`}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z" /></svg>
              </div>
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-0.5">Discuss</div>
                <div className={`font-black ${discussOpen ? 'text-cyan-400' : 'text-white'}`}>
                  {comments.length > 0 ? formatCount(comments.length) : 'Join'}
                </div>
              </div>
            </motion.button>
          </div>

          <button className="hidden sm:flex px-8 py-4 bg-white text-black font-black uppercase tracking-widest text-[10px] rounded-full hover:scale-105 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.2)]">
            Share Story
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ─── Skeleton Loader ──────────────────────────────────────────────────────────

const SkeletonCard = ({ large = false }) => (
  <div className={`animate-pulse bg-black/40 border border-white/10 rounded-3xl overflow-hidden ${large ? 'md:flex' : ''}`}>
    <div className={`bg-white/5 ${large ? 'md:w-1/2 aspect-video' : 'w-full aspect-video'}`} />
    <div className={`p-6 space-y-3 ${large ? 'md:w-1/2 p-10' : ''}`}>
      <div className="h-3 bg-white/5 rounded w-1/4" />
      <div className="h-6 bg-white/5 rounded w-full" />
      <div className="h-6 bg-white/5 rounded w-3/4" />
      <div className="h-4 bg-white/5 rounded w-full mt-4" />
      <div className="h-4 bg-white/5 rounded w-2/3" />
    </div>
  </div>
);

// ─── Main News Component ──────────────────────────────────────────────────────

const News = () => {
  const [newsData, setNewsData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedNews, setSelectedNews] = useState(null);
  const [likes, setLikes] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('unblur_liked_news') || '[]');
      return stored.reduce((acc, a) => ({ ...acc, [a.id]: true }), {});
    } catch { return {}; }
  });
  const [comments, setComments] = useState({});

  const fetchNews = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await fetch('/api/news', { cache: 'no-store' });
      if (!res.ok) throw new Error(`Failed to load news (${res.status})`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setNewsData(data);
    } catch (err) {
      console.error('[News]', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch on every mount (i.e. every time user navigates to News tab)
  useEffect(() => {
    fetchNews();
  }, []);

  const getLikeCount = (article) => {
    const delta = likes[article.id] ? 1 : 0;
    return (article.baseLikes || 0) + delta;
  };

  const handleToggleLike = (newsId) => {
    const isNowLiked = !likes[newsId];
    setLikes(prev => ({ ...prev, [newsId]: isNowLiked }));
    // Persist to localStorage so Profile can display liked news
    try {
      const allArticles = [
        newsData?.latest,
        ...(newsData?.trending || []),
        ...(newsData?.tillDate || []),
      ].filter(Boolean);
      const article = allArticles.find(a => a.id === newsId);
      if (article) {
        const stored = JSON.parse(localStorage.getItem('unblur_liked_news') || '[]');
        const updated = isNowLiked
          ? [...stored.filter(a => a.id !== newsId), { id: article.id, title: article.title, source: article.source, category: article.category, url: article.url, image: article.image }]
          : stored.filter(a => a.id !== newsId);
        localStorage.setItem('unblur_liked_news', JSON.stringify(updated));
      }
    } catch {}
  };

  const handleAddComment = (newsId, { text, replyTo }) => {
    setComments(prev => ({
      ...prev,
      [newsId]: [
        ...(prev[newsId] || []),
        { id: Date.now(), text, time: Date.now(), replyTo },
      ],
    }));
  };

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    month: 'long', day: 'numeric', year: 'numeric'
  }).format(new Date()).toUpperCase();

  return (
    <div className="w-full h-full flex flex-col items-center py-10 pb-32 space-y-20">

      {/* Header */}
      <div className="text-center w-full relative">
        <h1 className="text-7xl md:text-9xl font-black text-white tracking-tighter uppercase mb-4 shadow-black drop-shadow-2xl relative z-10"
          style={{ fontFamily: "'Outfit', sans-serif" }}>
          News
        </h1>
        <div className="text-sm md:text-base font-bold tracking-[0.5em] text-zinc-500 uppercase z-10 relative flex items-center justify-center gap-4">
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
          The Intelligent Network
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
        </div>
        <motion.button
          onClick={fetchNews}
          disabled={isLoading}
          whileTap={{ scale: 0.9 }}
          className="mt-4 flex items-center gap-2 mx-auto px-5 py-2 bg-white/5 border border-white/10 rounded-full text-[10px] font-black tracking-widest uppercase text-zinc-500 hover:text-white hover:border-white/30 transition-all disabled:opacity-40"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"
            className={isLoading ? 'animate-spin' : ''}>
            <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
          </svg>
          {isLoading ? 'Fetching...' : 'Refresh Feed'}
        </motion.button>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-40 bg-zinc-600/20 blur-[100px] pointer-events-none" />
      </div>

      <div className="w-full max-w-6xl px-4 space-y-24">

        {/* Error State */}
        {error && (
          <div className="text-center py-12 text-zinc-500 font-medium">
            <p className="text-red-400 font-black uppercase tracking-widest text-sm mb-2">Failed to load news</p>
            <p className="text-xs">{error}</p>
          </div>
        )}

        {/* Latest News */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-lg md:text-xl font-black tracking-[0.4em] text-cyan-400 uppercase flex items-center gap-4">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              Latest News
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black tracking-widest text-zinc-500 uppercase">Live · APITube</span>
              <div className={`w-1.5 h-1.5 rounded-full ${isLoading ? 'bg-yellow-400 animate-pulse' : 'bg-cyan-400'}`} />
            </div>
          </div>
          {isLoading ? (
            <SkeletonCard large />
          ) : newsData?.latest ? (
            <NewsCard
              news={newsData.latest}
              onClick={setSelectedNews}
              isLarge
              liked={!!likes[newsData.latest.id]}
              likeCount={getLikeCount(newsData.latest)}
            />
          ) : null}
        </section>

        {/* Trending News */}
        {(isLoading || (newsData?.trending?.length > 0)) && (
          <section>
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10">
              <h2 className="text-base md:text-lg font-black tracking-[0.3em] text-white uppercase">
                Trending News
              </h2>
              <span className="px-2 py-1 bg-pink-500/20 text-pink-500 text-[8px] font-black tracking-widest uppercase rounded">Hot</span>
            </div>
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                <SkeletonCard /><SkeletonCard />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                {newsData.trending.map(item => (
                  <NewsCard
                    key={item.id}
                    news={item}
                    onClick={setSelectedNews}
                    liked={!!likes[item.id]}
                    likeCount={getLikeCount(item)}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* Dated News */}
        {(isLoading || (newsData?.tillDate?.length > 0)) && (
          <section>
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10">
              <h2 className="text-base md:text-lg font-black tracking-[0.3em] text-white uppercase">
                News till {formattedDate}
              </h2>
            </div>
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                {newsData.tillDate.map(item => (
                  <NewsCard
                    key={item.id}
                    news={item}
                    onClick={setSelectedNews}
                    liked={!!likes[item.id]}
                    likeCount={getLikeCount(item)}
                  />
                ))}
              </div>
            )}
          </section>
        )}

      </div>

      {/* Modal */}
      <AnimatePresence>
        {selectedNews && (
          <NewsModal
            news={selectedNews}
            onClose={() => setSelectedNews(null)}
            liked={!!likes[selectedNews.id]}
            likeCount={getLikeCount(selectedNews)}
            onToggleLike={handleToggleLike}
            comments={comments[selectedNews.id] || []}
            onAddComment={handleAddComment}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default News;
