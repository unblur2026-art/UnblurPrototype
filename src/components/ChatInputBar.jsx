"use client";
import React, { useState, useRef, useEffect } from 'react';
import { Plus, Mic, FileText, Send, Bot, X, CheckCircle, AlertCircle, Loader2, BookOpen, Map } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ACCEPTED_TYPES = '.txt,.md,.markdown,.pdf';
const MAX_FILE_MB = 10;

const ChatInputBar = ({ setIsThinking, onViewChange }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // RAG / upload state
  const [uploadedDocs, setUploadedDocs] = useState([]);
  const [uploadState, setUploadState] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const [uploadingName, setUploadingName] = useState('');

  // Innovation context (from Explorer "Ask" button)
  const [askContext, setAskContext] = useState(null);
  const [lpOffered, setLpOffered] = useState(false);   // show LP card after first AI response
  const [lpLoading, setLpLoading] = useState(false);
  const [lpSuccess, setLpSuccess] = useState(null);    // { title } on success

  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);

  // Auto-scroll chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, lpOffered]);

  // Read innovation context from localStorage (set by Explorer Ask button)
  useEffect(() => {
    try {
      const raw = localStorage.getItem('unblur_ask_context');
      if (raw) {
        const ctx = JSON.parse(raw);
        setAskContext(ctx);
        setLpOffered(false);
        setLpSuccess(null);
        localStorage.removeItem('unblur_ask_context');
      }
    } catch {}
  }, []);

  // ─── File upload ─────────────────────────────────────────────────────────────
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setUploadError(`File too large. Max size is ${MAX_FILE_MB}MB.`);
      setUploadState('error');
      setTimeout(() => setUploadState(null), 5000);
      e.target.value = '';
      return;
    }

    setMenuOpen(false);
    setUploadingName(file.name);
    setUploadState('uploading');
    setUploadError('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('name', file.name);

      const res = await fetch('/api/rag/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Upload failed (${res.status})`);

      setUploadedDocs(prev => [...prev, { id: data.document_id, name: file.name, chunks: data.chunks_created }]);
      setUploadState('success');
      setTimeout(() => setUploadState(null), 3000);
    } catch (err) {
      setUploadError(err.message);
      setUploadState('error');
      setTimeout(() => setUploadState(null), 6000);
    } finally {
      e.target.value = '';
    }
  };

  const removeDoc = (id) => {
    // Remove from session view only — the indexed document stays in ResourceHub
    setUploadedDocs(prev => prev.filter(d => d.id !== id));
  };

  // ─── Chat submit ──────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim() || isLoading) return;

    const userMessage = { id: Date.now(), role: 'user', content: query.trim() };
    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setQuery('');
    setIsLoading(true);
    setError(null);
    if (setIsThinking) setIsThinking(true);

    try {
      // Enrich message with innovation context if present
      let enrichedContent = userMessage.content;
      if (askContext) {
        enrichedContent = `[INNOVATION CONTEXT — You are answering about this specific AI innovation:
Title: "${askContext.name}"
Company: ${askContext.company}
Category: ${askContext.category}
Description: ${askContext.description}
Tech Stack: ${(askContext.techStack || []).join(', ')}
Please answer the user's question about this innovation in detail.]

User's question: ${userMessage.content}`;
      }

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: enrichedContent,
          messages: updatedMessages.map(m => ({ role: m.role, content: m.content })),
          skipRag: !!askContext,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
        throw new Error(err.error || `Server error ${res.status}`);
      }

      const data = await res.json();
      const reply = data.response || data.output || data.message || 'No response from AI';

      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'assistant', content: reply }]);

      // Show learning path offer after first AI response in innovation context
      if (askContext && !lpOffered) setLpOffered(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
      if (setIsThinking) setIsThinking(false);
    }
  };

  // ─── Learning Path Creation ───────────────────────────────────────────────────
  const createLearningPath = async () => {
    if (!askContext || lpLoading) return;
    setLpLoading(true);

    try {
      const res = await fetch('/api/learning-path', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: askContext.name,
          company: askContext.company,
          description: askContext.description,
          techStack: askContext.techStack,
          category: askContext.category,
        }),
      });

      const pathData = await res.json();
      if (!res.ok || pathData.error) throw new Error(pathData.error || `Server error ${res.status}`);

      // Save to localStorage with a unique id
      const newPath = {
        ...pathData,
        id: `lp-${Date.now()}`,
        createdAt: new Date().toISOString(),
        sourceInnovation: {
          name: askContext.name,
          company: askContext.company,
          url: askContext.url,
        },
      };

      const existing = JSON.parse(localStorage.getItem('unblur_learning_paths') || '[]');
      const updatedPaths = [...existing, newPath];
      localStorage.setItem('unblur_learning_paths', JSON.stringify(updatedPaths));

      setLpSuccess({ title: newPath.title });

      // Auto-generate master path whenever there are 2+ paths
      if (updatedPaths.length >= 2) {
        localStorage.removeItem('unblur_master_path');
        fetch('/api/learning-path/master', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ paths: updatedPaths }),
        })
          .then(r => r.json())
          .then(masterData => {
            if (!masterData.error) {
              localStorage.setItem('unblur_master_path', JSON.stringify(masterData));
            }
          })
          .catch(() => { /* silent — user can retry in Journeys */ });
      }
    } catch (err) {
      setError(`Learning path failed: ${err.message}`);
    } finally {
      setLpLoading(false);
    }
  };

  const hasContext = uploadedDocs.length > 0;

  return (
    <div className="w-full relative">
      <input ref={fileInputRef} type="file" accept={ACCEPTED_TYPES} className="hidden" onChange={handleFileChange} />

      {/* Floating Chat Window */}
      <AnimatePresence>
        {(messages.length > 0 || isLoading) && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="absolute bottom-full left-0 right-0 mb-4 bg-zinc-950/90 backdrop-blur-3xl border border-white/10 rounded-3xl p-6 shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden"
            style={{ height: 'calc(100vh - 200px)' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
              <div className="flex items-center gap-3">
                <Bot className="text-white w-6 h-6" />
                <span className="text-white font-bold tracking-widest text-sm uppercase">ThinkOS Core</span>
              </div>
              <div className="flex items-center gap-2">
                {askContext && (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-violet-400/10 border border-violet-400/20 rounded-full max-w-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse flex-shrink-0" />
                    <span className="text-[10px] font-black tracking-widest text-violet-400 uppercase truncate">
                      {askContext.name}
                    </span>
                    <button onClick={() => { setAskContext(null); setLpOffered(false); setLpSuccess(null); }} className="text-violet-400/40 hover:text-violet-400 transition-colors ml-0.5 flex-shrink-0">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
                {hasContext && (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-cyan-400/10 border border-cyan-400/20 rounded-full">
                    <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="text-[10px] font-black tracking-widest text-cyan-400 uppercase">
                      {uploadedDocs.length} doc{uploadedDocs.length > 1 ? 's' : ''}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Messages Area */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto pr-2 space-y-4 py-2" style={{ scrollbarWidth: 'none' }}>
              {/* Innovation context banner (first message) */}
              {askContext && messages.length === 0 && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className="bg-violet-500/10 border border-violet-500/20 rounded-2xl p-4">
                  <div className="text-xs font-black tracking-widest uppercase text-violet-400 mb-2">Asking about Innovation</div>
                  <div className="text-sm font-bold text-white mb-1">{askContext.name}</div>
                  <div className="text-xs text-zinc-500">{askContext.company} · {askContext.category}</div>
                  <div className="text-xs text-zinc-600 mt-2 leading-relaxed line-clamp-2">{askContext.description}</div>
                </motion.div>
              )}

              {messages.map((m) => (
                <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-3xl px-5 py-3.5 text-sm leading-relaxed whitespace-pre-wrap font-medium
                    ${m.role === 'user'
                      ? 'bg-white text-black rounded-tr-sm'
                      : 'bg-white/10 text-white rounded-tl-sm border border-white/10'}`}>
                    {m.content}
                  </div>
                </motion.div>
              ))}

              {isLoading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                  <div className="rounded-3xl rounded-tl-sm px-5 py-4 bg-white/10 border border-white/10 flex items-center space-x-2">
                    <span className="w-2 h-2 bg-white/50 rounded-full animate-bounce" />
                    <span className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    <span className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                  </div>
                </motion.div>
              )}

              {error && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center">
                  <div className="text-red-400 text-xs bg-red-400/10 border border-red-400/20 rounded-2xl px-4 py-2">
                    ⚠ {error}
                  </div>
                </motion.div>
              )}

              {/* Learning Path Offer Card — shown after first AI response when context active */}
              {lpOffered && askContext && !lpSuccess && (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="bg-gradient-to-br from-violet-500/10 to-cyan-500/10 border border-violet-500/25 rounded-2xl p-5 mt-2"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0">
                      <Map className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-black text-white mb-0.5">Build a Learning Path?</div>
                      <div className="text-xs text-zinc-500 leading-relaxed mb-3">
                        Create a personalized, AI-generated week-by-week roadmap to master the tech behind <span className="text-zinc-300 font-semibold">{askContext.name}</span>.
                      </div>
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {(askContext.techStack || []).slice(0, 4).map(t => (
                          <span key={t} className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/20 text-xs font-medium text-cyan-400">{t}</span>
                        ))}
                      </div>
                      <button
                        onClick={createLearningPath}
                        disabled={lpLoading}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-400 text-white text-xs font-black tracking-wide uppercase transition-all disabled:opacity-60 shadow-[0_0_20px_rgba(139,92,246,0.3)]"
                      >
                        {lpLoading
                          ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Generating path...</>
                          : <><Map className="w-3.5 h-3.5" /> Yes, create learning path</>}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Success card */}
              {lpSuccess && (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="bg-emerald-500/10 border border-emerald-500/25 rounded-2xl p-5 mt-2"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                    <div>
                      <div className="text-sm font-black text-white">Learning Path Created!</div>
                      <div className="text-xs text-zinc-500 mt-0.5">"{lpSuccess.title}" saved to your Journeys</div>
                    </div>
                  </div>
                  {onViewChange && (
                    <button
                      onClick={() => onViewChange('journey')}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-black tracking-wide uppercase hover:bg-emerald-500/30 transition-all"
                    >
                      <Map className="w-3.5 h-3.5" /> View in Journeys →
                    </button>
                  )}
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload status toast */}
      <AnimatePresence>
        {uploadState && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            className="absolute bottom-full left-0 mb-2 flex items-center gap-3 px-5 py-3 rounded-2xl border backdrop-blur-xl shadow-2xl"
            style={{
              background: uploadState === 'error' ? 'rgba(239,68,68,0.1)' : uploadState === 'success' ? 'rgba(34,197,94,0.1)' : 'rgba(255,255,255,0.05)',
              borderColor: uploadState === 'error' ? 'rgba(239,68,68,0.3)' : uploadState === 'success' ? 'rgba(34,197,94,0.3)' : 'rgba(255,255,255,0.1)',
            }}
          >
            {uploadState === 'uploading' && (
              <>
                <Loader2 className="w-4 h-4 text-white animate-spin flex-shrink-0" />
                <div>
                  <p className="text-white text-xs font-black uppercase tracking-widest">Uploading & Indexing</p>
                  <p className="text-zinc-400 text-[10px] font-medium mt-0.5 truncate max-w-[240px]">{uploadingName}</p>
                </div>
              </>
            )}
            {uploadState === 'success' && (
              <>
                <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                <p className="text-green-400 text-xs font-black uppercase tracking-widest">Document indexed — AI has context</p>
              </>
            )}
            {uploadState === 'error' && (
              <>
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <div>
                  <p className="text-red-400 text-xs font-black uppercase tracking-widest">Upload Failed</p>
                  <p className="text-red-300/70 text-[10px] font-medium mt-0.5 max-w-[260px]">{uploadError}</p>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Uploaded docs chips */}
      <AnimatePresence>
        {uploadedDocs.length > 0 && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap gap-2 mb-3 overflow-hidden">
            {uploadedDocs.map(doc => (
              <motion.div key={doc.id} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }}
                className="flex items-center gap-2 px-3 py-1.5 bg-cyan-400/10 border border-cyan-400/20 rounded-full group">
                <BookOpen className="w-3 h-3 text-cyan-400 flex-shrink-0" />
                <span className="text-[10px] font-black tracking-widest text-cyan-400 uppercase max-w-[140px] truncate">{doc.name}</span>
                <span className="text-[8px] text-cyan-400/50 font-bold">{doc.chunks}c</span>
                <button onClick={() => removeDoc(doc.id)} className="text-cyan-400/40 hover:text-cyan-400 transition-colors ml-0.5">
                  <X className="w-3 h-3" />
                </button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Bar */}
      <div className="relative flex items-center bg-white/5 backdrop-blur-2xl border border-white/10 rounded-full py-3 px-5 shadow-[0_0_40px_rgba(0,0,0,0.5)] transition-all hover:bg-white/10 hover:border-white/20 hover:shadow-[0_0_50px_rgba(255,255,255,0.05)]">

        {hasContext && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-cyan-400 rounded-full shadow-[0_0_8px_rgba(34,211,238,0.8)] animate-pulse" />
        )}
        {askContext && (
          <div className="absolute -top-1 -left-1 w-3 h-3 bg-violet-400 rounded-full shadow-[0_0_8px_rgba(139,92,246,0.8)] animate-pulse" />
        )}

        {/* Plus Button */}
        <div className="relative z-50">
          <button onClick={() => setMenuOpen(!menuOpen)} type="button"
            className="p-2.5 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors">
            <motion.div animate={{ rotate: menuOpen ? 45 : 0 }} transition={{ duration: 0.2 }}>
              <Plus size={24} />
            </motion.div>
          </button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }} transition={{ duration: 0.2 }}
                className="absolute bottom-16 left-0 w-64 bg-zinc-900/95 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl flex flex-col space-y-1">
                <button type="button" onClick={() => fileInputRef.current?.click()}
                  className="flex items-center space-x-3 px-3 py-3 rounded-xl text-zinc-300 hover:text-white hover:bg-white/10 transition-colors text-sm font-medium group">
                  <div className="p-1.5 rounded-lg bg-cyan-400/10 group-hover:bg-cyan-400/20 transition-colors">
                    <FileText size={16} className="text-cyan-400" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-bold text-white">Upload Document</div>
                    <div className="text-[10px] text-zinc-500 font-medium">.txt · .md · .pdf · max {MAX_FILE_MB}MB</div>
                  </div>
                </button>
                <div className="h-px bg-white/5 mx-2" />
                <div className="px-3 py-2.5 rounded-xl">
                  <div className="flex items-start gap-2.5">
                    <BookOpen size={14} className="text-zinc-600 flex-shrink-0 mt-0.5" />
                    <p className="text-[10px] text-zinc-600 font-medium leading-relaxed">
                      Uploaded documents are indexed and the AI will use them to answer your questions with personal context.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Input + Submit */}
        <form onSubmit={handleSubmit} className="flex-1 flex items-center relative z-40">
          <input
            type="text"
            placeholder={askContext ? `Ask about "${askContext.name}"...` : hasContext ? 'Ask about your documents or anything...' : 'Ask anything...'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={isLoading}
            className="flex-1 bg-transparent border-none outline-none text-white px-4 placeholder-zinc-500 font-medium text-lg w-full"
            style={{ fontFamily: "'Inter', sans-serif" }}
          />
          <div className="flex items-center space-x-2 ml-2">
            {query.length > 0 ? (
              <button type="submit" disabled={isLoading}
                className="p-2.5 rounded-full text-zinc-950 bg-white hover:bg-zinc-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.4)] disabled:opacity-50">
                <Send size={20} className="ml-0.5" />
              </button>
            ) : (
              <button type="button" className="p-2.5 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors">
                <Mic size={24} />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatInputBar;
