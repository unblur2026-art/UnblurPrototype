"use client";
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, ArrowLeft, Loader2, File as FileIcon, ExternalLink, Trash2, AlertCircle, BrainCircuit, X } from 'lucide-react';
import { createClient } from '../utils/supabase/client';

const ResourceSubDetail = ({ category, title, onBack }) => {
  const [resources, setResources] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [ragError, setRagError] = useState('');
  const [userId, setUserId] = useState(null);
  const [indexingId, setIndexingId] = useState(null); // resource.id currently being indexed/removed
  const fileInputRef = useRef(null);
  const [supabase] = useState(() => createClient());

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) setUserId(data.user.id);
    });
  }, []);

  const fetchResources = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('resources')
      .select('*')
      .eq('category', category)
      .eq('type', title)
      .order('created_at', { ascending: false });

    if (data) setResources(data);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchResources();
  }, [category, title]);

  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const getAcceptTypes = () => {
    switch (title.toUpperCase()) {
      case 'PDFS': return 'application/pdf';
      case 'IMAGES': return 'image/*';
      case 'PPT': return '.ppt,.pptx';
      case 'NOTES': return '.txt,.md,.doc,.docx';
      default: return '*/*';
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Strict validation
    const upperTitle = title.toUpperCase();
    if (upperTitle === 'PDFS' && file.type !== 'application/pdf') {
      alert("Please upload only PDF files in this folder.");
      return;
    }
    if (upperTitle === 'IMAGES' && !file.type.startsWith('image/')) {
      alert("Please upload only Images (JPG, PNG, etc.) in this folder.");
      return;
    }
    if (upperTitle === 'PPT' && !file.name.match(/\.(ppt|pptx)$/i)) {
      alert("Please upload only PowerPoint presentations in this folder.");
      return;
    }
    if (upperTitle === 'NOTES' && !file.name.match(/\.(txt|md|doc|docx)$/i)) {
      alert("Please upload only text or Word documents in this folder.");
      return;
    }

    setIsUploading(true);

    // 1. Upload to Storage
    const fileName = `${Date.now()}_${file.name}`;
    const filePath = `${category}/${title}/${fileName}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('vault_resources')
      .upload(filePath, file);

    if (uploadError) {
      console.error('Upload error:', uploadError);
      alert('Upload failed: Ensure bucket exists and permissions are set.');
      setIsUploading(false);
      return;
    }

    // 2. Get Public URL
    const { data: publicUrlData } = supabase.storage
      .from('vault_resources')
      .getPublicUrl(filePath);

    // 3. Save to Database
    const { data, error } = await supabase
      .from('resources')
      .insert([{
        name: file.name,
        url: publicUrlData.publicUrl,
        type: title,
        category: category,
        user_id: userId,
      }])
      .select()
      .single();

    if (data) {
      setResources([data, ...resources]);
    }
    setIsUploading(false);
  };

  const handleDelete = async (id) => {
    const resource = resources.find(r => r.id === id);
    if (resource?.rag_document_id) {
      await fetch(`/api/rag/documents/${resource.rag_document_id}`, { method: 'DELETE' });
    }
    await supabase.from('resources').delete().eq('id', id);
    setResources(resources.filter(r => r.id !== id));
  };

  // Only PDF, TXT, MD files can be embedded — images and PPT cannot
  const isEmbeddable = (resource) =>
    /\.(txt|md|pdf)$/i.test(resource.name);

  const handleAddToContext = async (resource) => {
    setIndexingId(resource.id);
    setRagError('');
    try {
      const fileRes = await fetch(resource.url);
      const blob = await fileRes.blob();
      const file = new File([blob], resource.name, { type: blob.type });

      const formData = new FormData();
      formData.append('file', file);
      formData.append('name', resource.name);

      const ragRes = await fetch('/api/rag/upload', { method: 'POST', body: formData });
      const ragData = await ragRes.json();
      if (!ragRes.ok) throw new Error(ragData.error || 'Indexing failed');

      await supabase
        .from('resources')
        .update({ rag_document_id: ragData.document_id })
        .eq('id', resource.id);

      setResources(prev => prev.map(r =>
        r.id === resource.id ? { ...r, rag_document_id: ragData.document_id } : r
      ));
    } catch (err) {
      setRagError(err.message || 'Failed to add to AI context.');
      setTimeout(() => setRagError(''), 6000);
    } finally {
      setIndexingId(null);
    }
  };

  const handleRemoveFromContext = async (resource) => {
    setIndexingId(resource.id);
    try {
      await fetch(`/api/rag/documents/${resource.rag_document_id}`, { method: 'DELETE' });
      await supabase
        .from('resources')
        .update({ rag_document_id: null })
        .eq('id', resource.id);
      setResources(prev => prev.map(r =>
        r.id === resource.id ? { ...r, rag_document_id: null } : r
      ));
    } catch {
      setRagError('Failed to remove from AI context.');
      setTimeout(() => setRagError(''), 6000);
    } finally {
      setIndexingId(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-5xl flex flex-col items-center min-h-[70vh] relative z-20 pb-20"
    >
      {/* Back Button & Breadcrumb */}
      <div className="w-full flex justify-between items-center mb-16 px-4">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-zinc-500 hover:text-white transition-colors group px-6 py-3 bg-white/5 rounded-full border-2 border-white/5 hover:border-white/20"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-xs font-black uppercase tracking-widest">BACK</span>
        </button>
        <div className="text-zinc-500 text-xs font-bold tracking-widest uppercase">
          {category} / {title}
        </div>
      </div>

      {/* Centered Uppercase Title */}
      <motion.h2
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-5xl md:text-7xl font-black tracking-tighter bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent uppercase text-center mb-12"
        style={{ fontFamily: "'Outfit', sans-serif" }}
      >
        {title}
      </motion.h2>

      {/* RAG indexing error toast */}
      {ragError && (
        <div className="w-full max-w-3xl mb-4 flex items-center gap-3 px-5 py-3 rounded-2xl bg-red-500/10 border border-red-500/30">
          <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
          <p className="text-red-400 text-xs font-bold uppercase tracking-widest">{ragError}</p>
        </div>
      )}

      {/* ADD Button Header Component */}
      <div className="flex flex-col items-center justify-center w-full mb-16">
        <input
          type="file"
          accept={getAcceptTypes()}
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
        />
        <motion.button
          onClick={handleUploadClick}
          whileHover={{ scale: 1.05, boxShadow: "0 0 40px rgba(255,255,255,0.15)" }}
          whileTap={{ scale: 0.95 }}
          disabled={isUploading}
          className="relative px-24 py-10 rounded-[100px] bg-white/5 border-2 border-white/10 group overflow-hidden transition-all duration-500 flex items-center justify-center space-x-4 h-24 disabled:opacity-50"
        >
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl pointer-events-none bg-white/10" />

          {isUploading ? (
            <Loader2 className="w-8 h-8 text-white animate-spin relative z-10" />
          ) : (
            <Plus className="w-8 h-8 text-white relative z-10" />
          )}
          <span className="text-3xl font-black text-white tracking-[0.2em] relative z-10 uppercase">
            {isUploading ? "UPLOADING..." : "ADD"}
          </span>

          <div className="absolute inset-0 rounded-[100px] border-2 border-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </motion.button>
      </div>

      {/* Uploaded Resources List */}
      <div className="w-full max-w-3xl flex flex-col space-y-4 px-4">
        {isLoading ? (
          <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 text-zinc-600 animate-spin" /></div>
        ) : resources.length === 0 ? (
          <div className="text-center text-zinc-600 font-bold tracking-widest text-sm py-10 uppercase">NO {title} ADDED YET.</div>
        ) : (
          <AnimatePresence>
            {resources.map((resource, i) => (
              <motion.div
                key={resource.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between p-6 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors group"
              >
                <div className="flex items-center space-x-4 overflow-hidden">
                  <div className="p-3 rounded-full bg-white/10 text-white/80">
                    <FileIcon size={20} />
                  </div>
                  <span className="text-white/90 font-bold tracking-wide truncate pr-4">{resource.name}</span>
                </div>

                <div className="flex items-center space-x-2">
                  {/* AI Context button — only for embeddable file types */}
                  {isEmbeddable(resource) && (
                    indexingId === resource.id ? (
                      <div className="p-3">
                        <Loader2 size={18} className="text-cyan-400 animate-spin" />
                      </div>
                    ) : resource.rag_document_id ? (
                      // Already in context — show badge + remove button
                      <div className="flex items-center gap-1 px-3 py-1.5 bg-cyan-400/10 border border-cyan-400/20 rounded-full">
                        <BrainCircuit size={13} className="text-cyan-400" />
                        <span className="text-[10px] font-black tracking-widest text-cyan-400 uppercase">In AI Context</span>
                        <button
                          onClick={() => handleRemoveFromContext(resource)}
                          className="ml-1 text-cyan-400/50 hover:text-cyan-400 transition-colors"
                          title="Remove from AI context"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ) : (
                      // Not indexed yet — show add button
                      <button
                        onClick={() => handleAddToContext(resource)}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 text-zinc-400 hover:text-cyan-400 hover:border-cyan-400/30 hover:bg-cyan-400/5 transition-all"
                        title="Give AI access to this document"
                      >
                        <BrainCircuit size={14} />
                        <span className="text-[10px] font-black tracking-widest uppercase">Add to AI</span>
                      </button>
                    )
                  )}

                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 text-zinc-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                  >
                    <ExternalLink size={18} />
                  </a>
                  <button
                    onClick={() => handleDelete(resource.id)}
                    className="p-3 text-red-500/50 hover:text-red-400 hover:bg-red-500/10 rounded-full transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

    </motion.div>
  );
};

export default ResourceSubDetail;
