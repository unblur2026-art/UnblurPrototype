"use client";
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, MessageSquare, Bookmark, Hash, Users, Zap, BookOpen, Code2, Cpu, Globe, Share2, ChevronUp, Filter, Send, X } from 'lucide-react';

// ─── Seed comments per post ───────────────────────────────────────────────────
const SEED_COMMENTS = {
  1: [
    { id: 'c1-1', author: 'Rohan S.', avatar: 'RS', avatarColor: 'from-pink-500 to-rose-500', time: '1h ago', text: 'The sub-step reasoning is what sets it apart. Tried it on a graph problem and it literally drew a mental model before coding.' },
    { id: 'c1-2', author: 'Mei L.', avatar: 'ML', avatarColor: 'from-sky-500 to-cyan-500', time: '45m ago', text: 'Still getting 500 errors on complex dynamic programming. It thinks well but collapses on edge cases.' },
  ],
  2: [
    { id: 'c2-1', author: 'Fatima A.', avatar: 'FA', avatarColor: 'from-emerald-500 to-green-500', time: '4h ago', text: 'Server Actions with optimistic UI is next level. useOptimistic hook makes the UX buttery smooth.' },
  ],
  3: [
    { id: 'c3-1', author: 'Jake T.', avatar: 'JT', avatarColor: 'from-amber-500 to-yellow-500', time: '6h ago', text: 'StatefulSets were the biggest learning curve for me too. Persistent volumes especially.' },
    { id: 'c3-2', author: 'Nina K.', avatar: 'NK', avatarColor: 'from-violet-500 to-purple-500', time: '5h ago', text: 'What tool do you use for local Kubernetes dev? I switched to k3d and it cut setup time drastically.' },
  ],
  4: [
    { id: 'c4-1', author: 'Sam P.', avatar: 'SP', avatarColor: 'from-red-500 to-orange-500', time: '10h ago', text: "Agreed on RAG for production. But I'd add: fine-tuning still wins when your domain vocabulary is unique and doesn't appear in training data." },
    { id: 'c4-2', author: 'Aisha R.', avatar: 'AR', avatarColor: 'from-violet-500 to-pink-500', time: '9h ago', text: 'The cost argument is underrated. Fine-tuning a 7B model for a niche task costs less than RAG at scale with a 70B model.' },
    { id: 'c4-3', author: 'Dev K.', avatar: 'DK', avatarColor: 'from-cyan-500 to-blue-500', time: '8h ago', text: 'What similarity threshold do you use for RAG retrieval? Getting a lot of irrelevant chunks at 0.7.' },
  ],
  5: [
    { id: 'c5-1', author: 'Leon W.', avatar: 'LW', avatarColor: 'from-blue-500 to-indigo-500', time: '22h ago', text: 'The Oxide engine speed difference is insane. Cold build on my project went from 4.2s to 0.6s.' },
  ],
  6: [
    { id: 'c6-1', author: 'Priya M.', avatar: 'PM', avatarColor: 'from-emerald-500 to-teal-500', time: '20h ago', text: 'What VRAM is actually required for 70B? I have a 3090 (24GB) and it keeps OOMing.' },
    { id: 'c6-2', author: 'Marco T.', avatar: 'MT', avatarColor: 'from-orange-500 to-red-500', time: '18h ago', text: 'You need Q4 quantization for 70B on a single 24GB card. Use `ollama pull llama3.3:70b-instruct-q4_K_M`.' },
  ],
};

// ─── Demo data ────────────────────────────────────────────────────────────────
const POSTS = [
  {
    id: 1,
    author: 'Aisha R.',
    avatar: 'AR',
    avatarColor: 'from-violet-500 to-pink-500',
    time: '2h ago',
    tag: 'ML/AI',
    tagColor: 'text-violet-400 bg-violet-400/10 border-violet-400/20',
    title: "OpenAI's o3-mini is wild for coding tasks",
    body: 'Just benchmarked o3-mini against GPT-4o on competitive programming. 73% pass rate on hard LeetCode vs 41%. The reasoning chain is legit — it breaks problems into sub-steps before writing a single line.',
    code: null,
    upvotes: 142,
    tags: ['openai', 'llm', 'coding'],
  },
  {
    id: 2,
    author: 'Dev K.',
    avatar: 'DK',
    avatarColor: 'from-cyan-500 to-blue-500',
    time: '5h ago',
    tag: 'Web Dev',
    tagColor: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
    title: 'Next.js 15 Server Actions completely replaced my API routes',
    body: "Deleted 12 route files last week. Server Actions with `use server` + Zod validation is cleaner than any REST layer I've built. Mutation latency dropped by 30% too — no round trip JSON serialization.",
    code: `// Before: separate API route\nawait fetch('/api/update-user', { method: 'POST', body: JSON.stringify(data) })\n\n// After: Server Action\n"use server";\nexport async function updateUser(data: FormData) {\n  const parsed = UserSchema.parse(Object.fromEntries(data));\n  await db.users.update(parsed);\n}`,
    upvotes: 98,
    tags: ['nextjs', 'react', 'serveractions'],
  },
  {
    id: 3,
    author: 'Priya M.',
    avatar: 'PM',
    avatarColor: 'from-emerald-500 to-teal-500',
    time: '8h ago',
    tag: 'DevOps',
    tagColor: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    title: "Migrated from Docker Compose to Kubernetes in a weekend — here's what I learned",
    body: "The hardest part wasn't the YAML — it was rethinking stateful services. If you're running Postgres in a pod without a StatefulSet and PVC, you will lose data. Also: Helm charts save hours once you stop being scared of them.",
    code: null,
    upvotes: 76,
    tags: ['kubernetes', 'docker', 'devops'],
  },
  {
    id: 4,
    author: 'Marco T.',
    avatar: 'MT',
    avatarColor: 'from-orange-500 to-red-500',
    time: '12h ago',
    tag: 'ML/AI',
    tagColor: 'text-violet-400 bg-violet-400/10 border-violet-400/20',
    title: "RAG vs Fine-tuning: I've done both, here's the honest comparison",
    body: 'Fine-tuning wins on style/tone consistency. RAG wins on factual accuracy with live data. For most production use cases, RAG + prompt engineering beats fine-tuning cost-wise by 10x. Fine-tune only if latency and cost are not constraints.',
    code: null,
    upvotes: 215,
    tags: ['rag', 'finetuning', 'llmops'],
  },
  {
    id: 5,
    author: 'Sunita V.',
    avatar: 'SV',
    avatarColor: 'from-yellow-500 to-amber-500',
    time: '1d ago',
    tag: 'Web Dev',
    tagColor: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
    title: 'Tailwind v4 alpha: what actually changed',
    body: "CSS-first config (no more tailwind.config.js), lightning-fast Oxide engine written in Rust, and native cascade layers. The DX jump is noticeable. Migration is painless if you don't use too many custom plugins.",
    code: null,
    upvotes: 134,
    tags: ['tailwind', 'css', 'frontend'],
  },
  {
    id: 6,
    author: 'Leon W.',
    avatar: 'LW',
    avatarColor: 'from-blue-500 to-indigo-500',
    time: '1d ago',
    tag: 'ML/AI',
    tagColor: 'text-violet-400 bg-violet-400/10 border-violet-400/20',
    title: 'Building a local AI stack with Ollama + Open WebUI — full setup guide',
    body: 'Running Llama 3.3 70B locally on a 4090 with Ollama. 35 tok/s — good enough for dev work. Open WebUI gives you a ChatGPT-like interface with RAG, web search, and image gen. Total cost: $0/month after hardware.',
    code: null,
    upvotes: 189,
    tags: ['ollama', 'localai', 'llm'],
  },
];

const TRENDING_TAGS = [
  { tag: 'llm', count: 284 },
  { tag: 'nextjs', count: 197 },
  { tag: 'rag', count: 163 },
  { tag: 'kubernetes', count: 142 },
  { tag: 'tailwind', count: 118 },
  { tag: 'rust', count: 97 },
  { tag: 'webgpu', count: 84 },
  { tag: 'agents', count: 76 },
];

const LEARNING_NOW = [
  { tech: 'LangGraph', learners: 1240, color: 'text-violet-400' },
  { tech: 'Next.js App Router', learners: 980, color: 'text-cyan-400' },
  { tech: 'Rust', learners: 870, color: 'text-orange-400' },
  { tech: 'Kubernetes', learners: 720, color: 'text-emerald-400' },
  { tech: 'pgvector / RAG', learners: 640, color: 'text-yellow-400' },
];

const TABS = ['All', 'ML/AI', 'Web Dev', 'DevOps'];

const TAG_ICONS = {
  'ML/AI': <Cpu className="w-3 h-3" />,
  'Web Dev': <Globe className="w-3 h-3" />,
  'DevOps': <Zap className="w-3 h-3" />,
};

// ─── Comment section ──────────────────────────────────────────────────────────
const CommentSection = ({ postId, initialComments }) => {
  const [comments, setComments] = useState(initialComments || []);
  const [input, setInput] = useState('');

  const submit = () => {
    const text = input.trim();
    if (!text) return;
    const newComment = {
      id: `user-${Date.now()}`,
      author: 'You',
      avatar: 'ME',
      avatarColor: 'from-white/20 to-white/10',
      time: 'just now',
      text,
    };
    setComments(prev => [...prev, newComment]);
    setInput('');
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.25 }}
      className="overflow-hidden"
    >
      <div className="mt-4 pt-4 border-t border-white/5 space-y-4">
        {/* Existing comments */}
        {comments.map(c => (
          <div key={c.id} className="flex gap-3">
            <div className={`w-7 h-7 rounded-full bg-gradient-to-br ${c.avatarColor} flex items-center justify-center text-white text-[9px] font-black flex-shrink-0 mt-0.5`}>
              {c.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2 mb-0.5">
                <span className="text-xs font-black text-white">{c.author}</span>
                <span className="text-[10px] text-zinc-600">{c.time}</span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">{c.text}</p>
            </div>
          </div>
        ))}

        {/* Input */}
        <div className="flex gap-3 items-start">
          <div className="w-7 h-7 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white text-[9px] font-black flex-shrink-0 mt-0.5">
            ME
          </div>
          <div className="flex-1 flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl px-3 py-2 focus-within:border-white/25 transition-colors">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Add a comment..."
              className="flex-1 bg-transparent border-none outline-none text-white text-xs font-medium placeholder:text-zinc-600"
            />
            <button
              onClick={submit}
              disabled={!input.trim()}
              className="text-zinc-600 hover:text-white disabled:opacity-30 transition-colors flex-shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// ─── Post card ────────────────────────────────────────────────────────────────
const PostCard = ({ post, index, upvoted, bookmarked, onUpvote, onBookmark }) => {
  const [showCode, setShowCode] = useState(false);
  const [showComments, setShowComments] = useState(false);

  const seedComments = SEED_COMMENTS[post.id] || [];
  // Total comment count = seed + any user-added (tracked inside CommentSection)
  // We show the seed count as the base number in the button
  const [commentCount, setCommentCount] = useState(seedComments.length);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="bg-white/[0.03] border border-white/8 rounded-3xl p-6 hover:border-white/15 transition-all duration-300 group"
    >
      {/* Author row */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${post.avatarColor} flex items-center justify-center text-white text-xs font-black flex-shrink-0`}>
            {post.avatar}
          </div>
          <div>
            <span className="text-sm font-bold text-white">{post.author}</span>
            <span className="text-zinc-600 text-xs ml-2">{post.time}</span>
          </div>
        </div>
        <span className={`flex items-center gap-1 text-[10px] font-black tracking-widest uppercase px-2.5 py-1 rounded-full border ${post.tagColor}`}>
          {TAG_ICONS[post.tag]} {post.tag}
        </span>
      </div>

      {/* Content */}
      <h3 className="text-base font-black text-white mb-2 leading-snug group-hover:text-white/90 transition-colors">
        {post.title}
      </h3>
      <p className="text-sm text-zinc-400 leading-relaxed mb-4">{post.body}</p>

      {/* Code snippet */}
      {post.code && (
        <div className="mb-4">
          <button
            onClick={() => setShowCode(v => !v)}
            className="flex items-center gap-1.5 text-[10px] font-black tracking-widest uppercase text-zinc-500 hover:text-cyan-400 transition-colors mb-2"
          >
            <Code2 className="w-3 h-3" />
            {showCode ? 'Hide' : 'Show'} Code
          </button>
          <AnimatePresence>
            {showCode && (
              <motion.pre
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-[11px] text-cyan-300/80 font-mono leading-relaxed overflow-x-auto"
              >
                {post.code}
              </motion.pre>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {post.tags.map(t => (
          <span key={t} className="text-[10px] font-bold text-zinc-600 tracking-wider">#{t}</span>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4 pt-3 border-t border-white/5">
        <button
          onClick={() => onUpvote(post.id)}
          className={`flex items-center gap-1.5 text-xs font-black transition-all ${upvoted ? 'text-violet-400' : 'text-zinc-600 hover:text-white'}`}
        >
          <ChevronUp className={`w-4 h-4 transition-transform ${upvoted ? 'scale-125' : ''}`} />
          {post.upvotes + (upvoted ? 1 : 0)}
        </button>

        <button
          onClick={() => setShowComments(v => !v)}
          className={`flex items-center gap-1.5 text-xs font-black transition-colors ${showComments ? 'text-white' : 'text-zinc-600 hover:text-white'}`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          {commentCount}
          {showComments
            ? <X className="w-3 h-3 ml-0.5" />
            : null}
        </button>

        <div className="flex-1" />

        <button
          onClick={() => onBookmark(post.id)}
          className={`transition-colors ${bookmarked ? 'text-yellow-400' : 'text-zinc-600 hover:text-white'}`}
        >
          <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-yellow-400' : ''}`} />
        </button>
        <button className="text-zinc-600 hover:text-white transition-colors">
          <Share2 className="w-4 h-4" />
        </button>
      </div>

      {/* Comments section */}
      <AnimatePresence>
        {showComments && (
          <CommentSection
            postId={post.id}
            initialComments={seedComments}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ─── Main component ───────────────────────────────────────────────────────────
const TechCommunity = () => {
  const [activeTab, setActiveTab] = useState('All');
  const [upvoted, setUpvoted] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem('unblur_liked_posts') || '[]')); }
    catch { return new Set(); }
  });
  const [bookmarked, setBookmarked] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem('unblur_saved_posts_ids') || '[]')); }
    catch { return new Set(); }
  });

  const filtered = useMemo(
    () => activeTab === 'All' ? POSTS : POSTS.filter(p => p.tag === activeTab),
    [activeTab]
  );

  const toggleUpvote = (id) => {
    setUpvoted(s => {
      const next = new Set(s);
      next.has(id) ? next.delete(id) : next.add(id);
      try {
        localStorage.setItem('unblur_liked_posts', JSON.stringify([...next]));
        // Persist full post data for Profile display
        const likedPosts = POSTS.filter(p => next.has(p.id)).map(p => ({ id: p.id, title: p.title, author: p.author, tag: p.tag, time: p.time }));
        localStorage.setItem('unblur_liked_posts_data', JSON.stringify(likedPosts));
      } catch {}
      return next;
    });
  };

  const toggleBookmark = (id) => {
    setBookmarked(s => {
      const next = new Set(s);
      next.has(id) ? next.delete(id) : next.add(id);
      try {
        localStorage.setItem('unblur_saved_posts_ids', JSON.stringify([...next]));
        // Also persist full post objects for Profile display
        const posts = POSTS.filter(p => next.has(p.id)).map(p => ({ id: p.id, title: p.title, author: p.author, tag: p.tag, time: p.time, tags: p.tags }));
        localStorage.setItem('unblur_saved_posts', JSON.stringify(posts));
      } catch {}
      return next;
    });
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-6xl mb-10"
      >
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tighter bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent uppercase"
              style={{ fontFamily: "'Outfit', sans-serif" }}>
              TECH COMMUNITY
            </h2>
            <p className="text-zinc-600 text-xs font-bold uppercase tracking-[0.3em] mt-2">
              What builders are talking about
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-zinc-500 text-xs font-bold uppercase tracking-widest">
            <Users className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-emerald-400">4.2k</span> online
          </div>
        </div>
      </motion.div>

      <div className="w-full max-w-6xl flex gap-8">
        {/* ─── Feed ─── */}
        <div className="flex-1 min-w-0">
          {/* Tabs */}
          <div className="flex items-center gap-2 mb-6">
            <Filter className="w-4 h-4 text-zinc-600 mr-1" />
            {TABS.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-xl text-xs font-black tracking-widest uppercase transition-all ${
                  activeTab === tab
                    ? 'bg-white text-black'
                    : 'bg-white/5 border border-white/10 text-zinc-500 hover:text-white hover:border-white/20'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {filtered.map((post, i) => (
                <PostCard
                  key={post.id}
                  post={post}
                  index={i}
                  upvoted={upvoted.has(post.id)}
                  bookmarked={bookmarked.has(post.id)}
                  onUpvote={toggleUpvote}
                  onBookmark={toggleBookmark}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* ─── Sidebar ─── */}
        <div className="w-72 flex-shrink-0 space-y-6">
          {/* Trending topics */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white/[0.03] border border-white/8 rounded-3xl p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-orange-400" />
              <span className="text-xs font-black tracking-widest uppercase text-white">Trending Tags</span>
            </div>
            <div className="space-y-2.5">
              {TRENDING_TAGS.map((t, i) => (
                <div key={t.tag} className="flex items-center justify-between group cursor-pointer">
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-700 text-[10px] font-black w-4">{i + 1}</span>
                    <span className="text-zinc-400 text-sm font-bold group-hover:text-white transition-colors">
                      <Hash className="w-3 h-3 inline text-zinc-600 -mt-0.5" />{t.tag}
                    </span>
                  </div>
                  <span className="text-zinc-600 text-[10px] font-bold">{t.count} posts</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* What's being learned now */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.18 }}
            className="bg-white/[0.03] border border-white/8 rounded-3xl p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-black tracking-widest uppercase text-white">People Learning Now</span>
            </div>
            <div className="space-y-3">
              {LEARNING_NOW.map((item, i) => (
                <div key={item.tech}>
                  <div className="flex justify-between items-center mb-1">
                    <span className={`text-xs font-bold ${item.color}`}>{item.tech}</span>
                    <span className="text-zinc-600 text-[10px] font-bold">{(item.learners / 1000).toFixed(1)}k</span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(item.learners / 1240) * 100}%` }}
                      transition={{ delay: 0.3 + i * 0.08, duration: 0.8, ease: 'easeOut' }}
                      className={`h-full rounded-full bg-gradient-to-r ${
                        i === 0 ? 'from-violet-500 to-pink-500' :
                        i === 1 ? 'from-cyan-500 to-blue-500' :
                        i === 2 ? 'from-orange-500 to-red-500' :
                        i === 3 ? 'from-emerald-500 to-teal-500' :
                        'from-yellow-500 to-amber-500'
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Bookmarks summary */}
          {bookmarked.size > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-yellow-400/5 border border-yellow-400/15 rounded-3xl p-5"
            >
              <div className="flex items-center gap-2 mb-2">
                <Bookmark className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <span className="text-xs font-black tracking-widest uppercase text-white">Saved</span>
              </div>
              <p className="text-yellow-400/70 text-xs font-medium">
                {bookmarked.size} post{bookmarked.size > 1 ? 's' : ''} bookmarked this session
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TechCommunity;
