"use client";
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Demo Data (hardcoded for April 2, 3, 5 2026) ────────────────────────────

const DEMO_INNOVATIONS = [
  // ── April 2, 2026 ──
  { id: 'd-1',  date: '2026-04-02T09:00:00.000Z', company: 'Google',       companyDomain: 'google.com',      name: 'Gemma 4 Open-Source Model Family Released',            type: 'Product',  category: 'Text & Chat',  description: 'Google DeepMind releases Gemma 4 — four open-weight models under Apache 2.0, spanning edge devices to data centers. The 31B model ranks #3 on the Arena AI leaderboard, scoring 89.2% on AIME 2026.',                               url: 'https://blog.google/innovation-and-ai/technology/developers-tools/gemma-4/' },
  { id: 'd-2',  date: '2026-04-02T10:00:00.000Z', company: 'Google',       companyDomain: 'google.com',      name: 'Gemma 4 Directly Challenges Meta\'s Llama Dominance',  type: 'Product',  category: 'Text & Chat',  description: 'Google goes fully permissive with Gemma 4 (Apache 2.0), with E2B and E4B models running on edge devices like Raspberry Pi — a direct challenge to Meta\'s grip on open-source developers.',                                       url: 'https://deepmind.google/models/gemma/gemma-4/' },
  { id: 'd-3',  date: '2026-04-02T11:00:00.000Z', company: 'OpenAI',       companyDomain: 'openai.com',      name: 'OpenAI Closes $122B Funding Round at $852B Valuation', type: 'Service',  category: 'Business',     description: 'OpenAI announces it has raised $122 billion, valuing the company at $852 billion — the largest private funding round in tech history, reshaping the competitive AI landscape.',                                                   url: 'https://llm-stats.com/llm-updates' },
  { id: 'd-4',  date: '2026-04-02T12:00:00.000Z', company: 'Google',       companyDomain: 'google.com',      name: 'Gemini 3.1 Ultra Scores 94.3% on GPQA Diamond',        type: 'Product',  category: 'Text & Chat',  description: 'Google releases Gemini 3.1, a suite emphasizing native multimodal reasoning. Flagship Gemini 3.1 Ultra scores 94.3% on GPQA Diamond. Flash-Lite delivers 2.5× faster responses than its predecessor.',                           url: 'https://blog.google/technology/ai' },
  { id: 'd-5',  date: '2026-04-02T14:00:00.000Z', company: 'xAI',          companyDomain: 'x.ai',            name: 'Grok 4.20 Beta 2 Ships with Five Targeted Fixes',      type: 'Product',  category: 'Text & Chat',  description: 'xAI ships Grok 4.20 Beta 2 with improved instruction following, fewer hallucinations, enhanced LaTeX support, more accurate image search, and better multi-image rendering.',                                                  url: 'https://renovateqr.com/blog/ai-models-april-2026' },
  { id: 'd-6',  date: '2026-04-02T15:00:00.000Z', company: 'Nvidia',       companyDomain: 'nvidia.com',      name: 'Nvidia Vera Rubin AI Supercomputer Platform Unveiled',  type: 'Product',  category: 'Hardware',     description: 'NVIDIA kicks off the next generation of AI with Vera Rubin — six new chips and one AI supercomputer engineered for trillion-parameter models. AWS, Google Cloud, Microsoft, and Oracle will be first to deploy.',                  url: 'https://nvidianews.nvidia.com/news/rubin-platform-ai-supercomputer' },

  // ── April 3, 2026 ──
  { id: 'd-7',  date: '2026-04-03T09:00:00.000Z', company: 'Microsoft',    companyDomain: 'microsoft.com',   name: 'MAI-Transcribe-1 Beats OpenAI Whisper on 25 Languages', type: 'Product', category: 'Audio',        description: 'Microsoft launches MAI-Transcribe-1, achieving the lowest average Word Error Rate on the FLEURS benchmark across the top 25 languages — 3.8% WER, beating Whisper-large-v3 on all 25.',                                          url: 'https://techbriefly.com/2026/04/03/microsoft-launches-mai-transcribe-1-ai-transcription-model/' },
  { id: 'd-8',  date: '2026-04-03T09:30:00.000Z', company: 'Microsoft',    companyDomain: 'microsoft.com',   name: 'MAI-Voice-1 and MAI-Image-2 Available on Azure Foundry', type: 'Product', category: 'Image',        description: 'Microsoft releases MAI-Voice-1 (voice generation) and MAI-Image-2 (image creation) via Azure Foundry and the new MAI Playground — three in-house models shipped in a single day.',                                              url: 'https://venturebeat.com/technology/microsoft-launches-3-new-ai-models-in-direct-shot-at-openai-and-google' },
  { id: 'd-9',  date: '2026-04-03T11:00:00.000Z', company: 'Microsoft',    companyDomain: 'microsoft.com',   name: 'Microsoft, Google, OpenAI & Anthropic Form Agentic AI Alliance', type: 'Service', category: 'Automation', description: 'Microsoft, Google, OpenAI, and Anthropic join forces under the Linux Foundation to create open-source standards for AI agents — a unified framework for interoperability across agentic platforms.',                     url: 'https://www.tomshardware.com/tech-industry/artificial-intelligence/microsoft-google-openai-and-anthropic-join-forces-to-form-agentic-ai-alliance-according-to-report-organization-backed-by-the-linux-foundation-is-set-to-create-open-source-standards-for-ai-agents' },
  { id: 'd-10', date: '2026-04-03T12:00:00.000Z', company: 'ByteDance',    companyDomain: 'bytedance.com',   name: 'Dreamina Seedance 2.0 Video AI Integrated into CapCut', type: 'Product', category: 'Video',        description: 'ByteDance launches Dreamina Seedance 2.0, an AI video generation model integrated into CapCut that creates and edits video from prompts, images, or reference clips.',                                                         url: 'https://www.devflokers.com/blog/ai-news-last-24-hours-april-2026-model-releases-breakthroughs' },
  { id: 'd-11', date: '2026-04-03T13:00:00.000Z', company: 'OpenAI',       companyDomain: 'openai.com',      name: 'OpenAI Acquires TBPN Daily Tech News Show',             type: 'Service',  category: 'Business',     description: 'OpenAI acquires TBPN, a daily tech news show hosted by John Coogan and Jordi Hays, that has featured Mark Zuckerberg, Satya Nadella, and Sam Altman — signalling a media strategy push.',                                       url: 'https://www.marketingprofs.com/opinions/2026/54505/ai-update-april-3-2026-ai-news-and-views-from-the-past-week' },
  { id: 'd-12', date: '2026-04-03T14:00:00.000Z', company: 'Anthropic',    companyDomain: 'anthropic.com',   name: 'Anthropic\'s Mythos Model Enters Early Customer Testing', type: 'Product', category: 'Text & Chat',  description: 'Anthropic begins early testing of its next flagship model codenamed Mythos with select customers — described as "a step change" in capability beyond Claude\'s current generation.',                                           url: 'https://www.microcenter.com/site/mc-news/article/this-week-in-ai-april-3-2026.aspx' },
  { id: 'd-13', date: '2026-04-03T15:00:00.000Z', company: 'InfuseOS',     companyDomain: 'infuseos.com',    name: 'InfuseOS AI Workflow Platform Launches for Everyday Users', type: 'Product', category: 'Automation',  description: 'InfuseOS launches its no-code AI workflow platform, letting users describe tasks in natural language — sending emails, updating documents, scheduling work, and running multi-step automations across existing tools.',           url: 'https://www.openpr.com/news/4454664/infuseos-launches-an-ai-workflow-platform-built-for-everyday' },

  // ── April 5, 2026 ──
  { id: 'd-14', date: '2026-04-05T08:00:00.000Z', company: 'Anthropic',    companyDomain: 'anthropic.com',   name: 'Claude Can Now Control Mac & Windows Desktops',        type: 'Feature',  category: 'Automation',   description: 'Claude Code and Cowork now let Anthropic\'s AI take full control of Mac and Windows desktops — opening apps, navigating browsers, and filling spreadsheets. Available as a research preview.',                                   url: 'https://the-decoder.com/claude-code-and-cowork-now-let-anthropics-ai-take-control-of-your-mac-or-windows-desktop/' },
  { id: 'd-15', date: '2026-04-05T09:00:00.000Z', company: 'Anthropic',    companyDomain: 'anthropic.com',   name: 'Claude API max_tokens Raised to 300K on Batch API',    type: 'Feature',  category: 'Text & Chat',  description: 'Anthropic raises the max_tokens cap to 300K on the Message Batches API for Claude Opus 4.6 and Sonnet 4.6, enabling long-form content, structured data, and large code generation at scale.',                                   url: 'https://platform.claude.com/docs/en/release-notes/overview' },
  { id: 'd-16', date: '2026-04-05T10:00:00.000Z', company: 'Anthropic',    companyDomain: 'anthropic.com',   name: 'Claude Code Adds /powerup Interactive Lessons',        type: 'Feature',  category: 'Productivity', description: 'Claude Code ships the /powerup command with animated interactive demos teaching users Claude Code features in-session. Also adds defer permission for PreToolUse hooks and flicker-free alt-screen rendering.',               url: 'https://releasebot.io/updates/anthropic/claude-code' },
  { id: 'd-17', date: '2026-04-05T11:00:00.000Z', company: 'Nvidia',       companyDomain: 'nvidia.com',      name: 'NVIDIA Partners with Industrial Software Giants on AI', type: 'Service',  category: 'Hardware',     description: 'NVIDIA and global industrial software companies announce a partnership to bring design, engineering, and manufacturing workflows into the AI era using Vera Rubin-based infrastructure.',                                         url: 'https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-and-Global-Industrial-Software-Giants-Bring-Design-Engineering-and-Manufacturing-Into-the-AI-Era/default.aspx' },
  { id: 'd-18', date: '2026-04-05T12:00:00.000Z', company: 'Apple',        companyDomain: 'apple.com',       name: 'Apple Reimagines Siri with Google Gemini on Private Cloud', type: 'Feature', category: 'Productivity', description: 'Apple announces a completely reimagined Siri powered by Google\'s Gemini model on Apple\'s Private Cloud Compute — gaining on-screen awareness and seamless cross-app AI integration.',                                     url: 'https://www.crescendo.ai/news/latest-ai-news-and-updates' },
  { id: 'd-19', date: '2026-04-05T13:00:00.000Z', company: 'OpenAI',       companyDomain: 'openai.com',      name: 'OpenAI & Anthropic Join AI Startup Accelerator',       type: 'Service',  category: 'Business',     description: 'OpenAI, Anthropic, and Google join forces on a new AI startup accelerator programme — pooling resources and mentorship to support the next wave of AI-native companies.',                                                       url: 'https://www.inc.com/chris-morris/openai-anthropic-google-joining-forces-startup-accelerator/91302030' },
  { id: 'd-20', date: '2026-04-05T14:00:00.000Z', company: 'Google',       companyDomain: 'google.com',      name: 'Google Joins Linux Foundation Agentic AI Alliance',    type: 'Service',  category: 'Automation',   description: 'Google joins the Linux Foundation-backed Agentic AI Alliance alongside Microsoft, OpenAI, and Anthropic to define open standards for how AI agents discover, communicate, and collaborate across platforms.',                    url: 'https://www.tomshardware.com/tech-industry/artificial-intelligence/microsoft-google-openai-and-anthropic-join-forces-to-form-agentic-ai-alliance-according-to-report-organization-backed-by-the-linux-foundation-is-set-to-create-open-source-standards-for-ai-agents' },
];

// ─── Constants ─────────────────────────────────────────────────────────────────

const TABS = [
  { id: 'leaderboard', label: 'Leaderboard', icon: <TrophyIcon /> },
  { id: 'charts',      label: 'Charts',      icon: <BarChartIcon /> },
  { id: 'data',        label: 'Data',        icon: <TableIcon /> },
  { id: 'details',     label: 'Details',     icon: <InfoIcon /> },
];

const TYPE_COLORS = {
  'Product': 'bg-violet-500/20 text-violet-300 border border-violet-500/30',
  'Feature': 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30',
  'Service': 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
};

const CATEGORY_COLORS = {
  'Text & Chat':  'bg-blue-500/10 text-blue-300',
  'Image':        'bg-pink-500/10 text-pink-300',
  'Video':        'bg-orange-500/10 text-orange-300',
  'Audio':        'bg-yellow-500/10 text-yellow-300',
  'Automation':   'bg-violet-500/10 text-violet-300',
  'Data Science': 'bg-teal-500/10 text-teal-300',
  'Hardware':     'bg-zinc-400/10 text-zinc-300',
  'Productivity': 'bg-green-500/10 text-green-300',
  'Security':     'bg-red-500/10 text-red-300',
  'Business':     'bg-indigo-500/10 text-indigo-300',
  'Miscellaneous':'bg-zinc-500/10 text-zinc-400',
};

// Dates available in demo data
const DEMO_DATES = [
  { value: '2026-04-02', label: 'Apr 2', short: '2' },
  { value: '2026-04-03', label: 'Apr 3', short: '3' },
  { value: '2026-04-05', label: 'Apr 5', short: '5' },
];

const DEFAULT_DATE = '2026-04-05';

// ─── Demo Keywords & Tech Stacks ──────────────────────────────────────────────

const DEMO_KEYWORDS = {
  'd-1':  ['Open-Source', 'Apache 2.0', 'Edge AI', 'DeepMind', 'Leaderboard'],
  'd-2':  ['Open-Source', 'Edge Devices', 'Raspberry Pi', 'Meta Llama', 'Permissive'],
  'd-3':  ['$122B Funding', 'Record Valuation', 'Investment', 'AI Market', 'Private Round'],
  'd-4':  ['Multimodal', 'GPQA Diamond', 'Reasoning', 'Flash-Lite', 'Benchmark'],
  'd-5':  ['Instruction Following', 'LaTeX', 'Image Search', 'Hallucinations', 'Beta Fix'],
  'd-6':  ['AI Supercomputer', 'Trillion-Parameter', 'AWS', 'Oracle', 'Next-Gen GPU'],
  'd-7':  ['Transcription', 'WER Benchmark', 'Multilingual', '25 Languages', 'FLEURS'],
  'd-8':  ['Voice Generation', 'Image Generation', 'Azure Foundry', 'MAI Playground', 'MAI'],
  'd-9':  ['Agentic AI', 'Open Standards', 'Linux Foundation', 'Interoperability', 'Multi-Agent'],
  'd-10': ['Video Generation', 'CapCut', 'Prompt-to-Video', 'Text-to-Video', 'Seedance'],
  'd-11': ['Media Strategy', 'Acquisition', 'Tech News', 'Content', 'TBPN'],
  'd-12': ['Flagship Model', 'Early Access', 'Reasoning', 'Next-Gen LLM', 'Mythos'],
  'd-13': ['No-Code', 'Natural Language', 'Multi-Step Automation', 'Workflow Builder', 'InfuseOS'],
  'd-14': ['Computer Use', 'Desktop Control', 'Research Preview', 'Mac & Windows', 'Agentic'],
  'd-15': ['300K Tokens', 'Batch API', 'Long Context', 'Scalability', 'Opus 4.6'],
  'd-16': ['/powerup', 'Interactive Demo', 'CLI', 'PreToolUse Hooks', 'Alt-Screen'],
  'd-17': ['Industrial AI', 'Manufacturing', 'Engineering', 'Vera Rubin', 'Partnership'],
  'd-18': ['Siri', 'Private Cloud', 'On-Device AI', 'Gemini Integration', 'Cross-App'],
  'd-19': ['Startup Accelerator', 'AI Ecosystem', 'Mentorship', 'AI-Native', 'Partnership'],
  'd-20': ['Agentic AI', 'Open Standards', 'Multi-Agent', 'Linux Foundation', 'Discovery'],
};

const DEMO_TECH_STACKS = {
  'd-1':  ['Python', 'HuggingFace', 'Transformers', 'Ollama'],
  'd-2':  ['Python', 'HuggingFace', 'Edge ML', 'TFLite'],
  'd-3':  ['OpenAI API', 'GPT-4', 'REST API'],
  'd-4':  ['Gemini API', 'Python', 'Vertex AI', 'Google Cloud'],
  'd-5':  ['Grok API', 'Python', 'REST API'],
  'd-6':  ['CUDA', 'TensorRT', 'Python', 'NVIDIA SDK'],
  'd-7':  ['Azure AI Speech', 'Python', 'Azure SDK'],
  'd-8':  ['Azure Foundry', 'Python', 'Azure SDK', 'REST API'],
  'd-9':  ['Python', 'A2A Protocol', 'REST API', 'Open Standards'],
  'd-10': ['Python', 'CapCut SDK', 'Video API', 'FFmpeg'],
  'd-11': ['OpenAI API', 'REST API', 'Content APIs'],
  'd-12': ['Anthropic SDK', 'Python', 'Claude API'],
  'd-13': ['REST API', 'Webhooks', 'n8n', 'No-Code'],
  'd-14': ['Anthropic SDK', 'Python', 'Computer Use API'],
  'd-15': ['Anthropic SDK', 'Python', 'Claude Batch API'],
  'd-16': ['Claude Code CLI', 'Bash', 'Node.js', 'Shell Hooks'],
  'd-17': ['CUDA', 'Python', 'NVIDIA SDK', 'Industrial APIs'],
  'd-18': ['Apple Intelligence', 'Swift', 'Gemini API', 'CoreML'],
  'd-19': ['OpenAI API', 'Anthropic SDK', 'Python', 'REST APIs'],
  'd-20': ['Python', 'A2A Protocol', 'REST API', 'Open Standards'],
};

// ─── SVG Icons ────────────────────────────────────────────────────────────────

function BarChartIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="12" width="4" height="9"/><rect x="10" y="7" width="4" height="14"/><rect x="17" y="3" width="4" height="18"/></svg>;
}
function TrophyIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 9H4a2 2 0 0 1-2-2V5h4"/><path d="M18 9h2a2 2 0 0 0 2-2V5h-4"/><path d="M12 17v4"/><path d="M8 21h8"/><path d="M6 3h12v8a6 6 0 0 1-12 0Z"/></svg>;
}
function TableIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/></svg>;
}
function InfoIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4m0-4h.01"/></svg>;
}
function SortIcon({ active, dir }) {
  return (
    <span className={`ml-1 text-sm ${active ? 'text-cyan-400' : 'text-zinc-600'}`}>
      {active ? (dir === 'asc' ? '↑' : '↓') : '↕'}
    </span>
  );
}
function CalendarIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>;
}
function BookmarkIcon({ filled }) {
  return filled
    ? <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
    : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>;
}

// ─── Tech Stack & Keyword Extraction ─────────────────────────────────────────

const COMPANY_TECH = {
  'OpenAI':       ['OpenAI SDK', 'Python', 'REST API'],
  'Anthropic':    ['Anthropic SDK', 'Python', 'Claude API'],
  'Google':       ['Gemini API', 'Python', 'Vertex AI'],
  'Microsoft':    ['Azure AI', 'Python', 'Azure SDK'],
  'Meta':         ['PyTorch', 'HuggingFace', 'Python'],
  'Nvidia':       ['CUDA', 'TensorRT', 'Python'],
  'Apple':        ['Swift', 'CoreML', 'Apple Intelligence'],
  'Amazon':       ['AWS SDK', 'Python', 'Bedrock'],
  'xAI':          ['Grok API', 'Python', 'REST API'],
  'Mistral':      ['Mistral API', 'Python', 'HuggingFace'],
  'Perplexity':   ['Perplexity API', 'Python', 'REST API'],
  'ElevenLabs':   ['ElevenLabs SDK', 'Python', 'Voice API'],
  'ByteDance':    ['Python', 'Video SDK', 'REST API'],
  'Stability AI': ['Python', 'Diffusers', 'REST API'],
  'Midjourney':   ['Midjourney API', 'Python', 'REST API'],
  'Hugging Face': ['HuggingFace', 'Python', 'Transformers'],
  'IBM':          ['Python', 'WatsonX API', 'IBM SDK'],
  'Salesforce':   ['Python', 'Salesforce API', 'REST API'],
  'Adobe':        ['Python', 'Firefly API', 'REST API'],
};

const CATEGORY_TECH = {
  'Text & Chat':  ['LangChain', 'REST API'],
  'Image':        ['Diffusers', 'PIL', 'Python'],
  'Video':        ['FFmpeg', 'OpenCV', 'Python'],
  'Audio':        ['librosa', 'Speech SDK', 'Python'],
  'Automation':   ['n8n', 'REST API', 'Webhooks'],
  'Hardware':     ['CUDA', 'C++'],
  'Productivity': ['REST API', 'JavaScript'],
  'Security':     ['Python', 'Security SDK'],
  'Business':     ['REST API', 'SDK'],
  'Data Science': ['Python', 'Pandas', 'Jupyter'],
};

function extractTechStack(company, category) {
  const ct = COMPANY_TECH[company] || ['Python', 'REST API'];
  const catT = CATEGORY_TECH[category] || [];
  return [...new Set([...ct, ...catT])].slice(0, 4);
}

const KW_MAP = [
  ['open-source', 'Open-Source'], ['multimodal', 'Multimodal'], ['benchmark', 'Benchmark'],
  ['reasoning', 'Reasoning'], ['agentic', 'Agentic AI'], ['foundation model', 'Foundation Model'],
  ['real-time', 'Real-Time'], ['fine-tun', 'Fine-Tuning'], ['computer use', 'Computer Use'],
  ['image generation', 'Image Gen'], ['video generation', 'Video Gen'], ['voice', 'Voice AI'],
  ['speech', 'Speech AI'], ['transcription', 'Transcription'], ['embedding', 'Embeddings'],
  ['rag', 'RAG'], ['vector', 'Vector DB'], ['safety', 'AI Safety'], ['privacy', 'Privacy'],
  ['enterprise', 'Enterprise'], ['open standard', 'Open Standard'], ['chip', 'AI Chip'],
  ['gpu', 'GPU'], ['supercomputer', 'Supercomputer'], ['no-code', 'No-Code'],
  ['workflow', 'Workflow'], ['long context', 'Long Context'], ['token', 'Token Limit'],
  ['acquisition', 'Acquisition'], ['funding', 'Funding'], ['partnership', 'Partnership'],
  ['api', 'API'], ['edge', 'Edge AI'], ['automation', 'Automation'], ['agent', 'AI Agent'],
];

function extractKeywords(title, description) {
  const text = `${title} ${description}`.toLowerCase();
  const found = [];
  for (const [pattern, label] of KW_MAP) {
    if (text.includes(pattern) && !found.includes(label)) found.push(label);
    if (found.length >= 5) break;
  }
  if (found.length < 3) {
    const stopWords = /^(with|that|from|into|this|have|been|will|their|about|over|more|than|also|just|when|where|which|what|after|under|through|launches|releases|adds|announces)$/i;
    const words = title.split(/\s+/).filter(w => w.length > 4 && !stopWords.test(w));
    for (const w of words) {
      const label = w.replace(/[^a-zA-Z0-9.\-+]/g, '');
      if (label.length > 3 && !found.includes(label)) found.push(label);
      if (found.length >= 5) break;
    }
  }
  return found.slice(0, 5);
}

// ─── Saved Innovations Hook ───────────────────────────────────────────────────

function useSavedInnovations() {
  const [savedIds, setSavedIds] = useState(() => {
    if (typeof window === 'undefined') return [];
    try { return JSON.parse(localStorage.getItem('unblur_saved_ids') || '[]'); } catch { return []; }
  });

  const toggle = (innovation) => {
    setSavedIds(prev => {
      const next = prev.includes(innovation.id)
        ? prev.filter(id => id !== innovation.id)
        : [...prev, innovation.id];
      localStorage.setItem('unblur_saved_ids', JSON.stringify(next));
      return next;
    });
    try {
      const items = JSON.parse(localStorage.getItem('unblur_saved_items') || '[]');
      const updated = items.some(i => i.id === innovation.id)
        ? items.filter(i => i.id !== innovation.id)
        : [...items, innovation];
      localStorage.setItem('unblur_saved_items', JSON.stringify(updated));
    } catch {}
  };

  return { savedIds, toggle };
}

// ─── Horizontal Bar Chart ─────────────────────────────────────────────────────

const HorizontalBar = ({ items, valueKey = 'count', labelKey = 'name', color = 'from-cyan-500 to-violet-500' }) => {
  const max = Math.max(...items.map(d => d[valueKey]), 1);
  return (
    <div className="space-y-4">
      {items.map((item, i) => (
        <div key={item[labelKey]} className="flex items-center gap-4">
          <span className="text-sm text-zinc-400 w-36 truncate text-right font-semibold">{item[labelKey]}</span>
          <div className="flex-1 h-6 bg-white/[0.04] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(item[valueKey] / max) * 100}%` }}
              transition={{ duration: 0.7, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className={`h-full rounded-full bg-gradient-to-r ${color}`}
            />
          </div>
          <span className="text-base font-black text-white w-8 text-right">{item[valueKey]}</span>
        </div>
      ))}
    </div>
  );
};

// ─── Company Logo ─────────────────────────────────────────────────────────────

const CompanyLogo = ({ domain, name, size = 22 }) => (
  <img
    src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`}
    alt={name}
    width={size}
    height={size}
    className="rounded flex-shrink-0"
    onError={e => { e.target.style.display = 'none'; }}
  />
);

// ─── Date Filter Bar ──────────────────────────────────────────────────────────

const DateFilterBar = ({ selectedDate, onChange, availableDates }) => {
  const [customDate, setCustomDate] = useState('');

  const handleCustomDate = (e) => {
    const val = e.target.value;
    setCustomDate(val);
    if (val) onChange(val);
  };

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <div className="flex items-center gap-2 text-sm font-black tracking-widest uppercase text-zinc-500">
        <CalendarIcon />
        <span>Date</span>
      </div>

      {/* Date Pills */}
      <div className="flex gap-2 flex-wrap">
        {availableDates.map(d => (
          <motion.button
            key={d.value}
            whileTap={{ scale: 0.95 }}
            onClick={() => { onChange(d.value); setCustomDate(''); }}
            className={`px-5 py-2.5 rounded-2xl text-sm font-black tracking-wide transition-all
              ${selectedDate === d.value
                ? 'bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.15)]'
                : 'bg-white/5 border border-white/10 text-zinc-400 hover:text-white hover:border-white/25'}`}
          >
            {d.label}
          </motion.button>
        ))}
      </div>

      {/* Custom Date Input */}
      <div className="relative">
        <input
          type="date"
          value={customDate}
          onChange={handleCustomDate}
          max={new Date().toISOString().slice(0, 10)}
          className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-2xl text-sm text-zinc-400 focus:outline-none focus:border-white/30 focus:text-white transition-all appearance-none cursor-pointer hover:border-white/20 [color-scheme:dark]"
        />
      </div>
    </div>
  );
};

// ─── Leaderboard Tab ──────────────────────────────────────────────────────────

const LeaderboardTab = ({ leaderboard }) => {
  const max = leaderboard[0]?.count || 1;

  if (leaderboard.length === 0) {
    return <EmptyState message="No innovations found for this date." />;
  }

  return (
    <div className="space-y-3">
      {leaderboard.map((company, i) => (
        <motion.div
          key={company.name}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}
          className="bg-black/40 border border-white/10 rounded-2xl p-6 backdrop-blur-md flex items-center gap-6 hover:border-white/20 transition-colors"
        >
          {/* Rank Badge */}
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg flex-shrink-0
            ${i === 0 ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
              i === 1 ? 'bg-zinc-400/20 text-zinc-300 border border-zinc-400/30' :
              i === 2 ? 'bg-orange-600/20 text-orange-400 border border-orange-600/30' :
                        'bg-white/5 text-zinc-500 border border-white/10'}`}>
            {i + 1}
          </div>

          {/* Logo + Name */}
          <div className="flex items-center gap-3 w-48 flex-shrink-0">
            <CompanyLogo domain={company.domain} name={company.name} size={28} />
            <span className="font-black text-white text-lg">{company.name}</span>
          </div>

          {/* Progress Bar */}
          <div className="flex-1 h-4 bg-white/[0.04] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(company.count / max) * 100}%` }}
              transition={{ duration: 0.6, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className={`h-full rounded-full ${i === 0
                ? 'bg-gradient-to-r from-yellow-400 to-orange-500'
                : 'bg-gradient-to-r from-violet-500 to-cyan-500'}`}
            />
          </div>

          {/* Count */}
          <div className="text-right flex-shrink-0 w-20">
            <div className="text-2xl font-black text-white">{company.count}</div>
            <div className="text-xs font-bold tracking-widest uppercase text-zinc-600">
              {company.count === 1 ? 'innovation' : 'innovations'}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

// ─── Charts Tab ───────────────────────────────────────────────────────────────

const ChartsTab = ({ innovations, leaderboard }) => {
  const categoryData = useMemo(() => {
    const counts = {};
    for (const inn of innovations) counts[inn.category] = (counts[inn.category] || 0) + 1;
    return Object.entries(counts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  }, [innovations]);

  const typeData = useMemo(() => {
    const counts = {};
    for (const inn of innovations) counts[inn.type] = (counts[inn.type] || 0) + 1;
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [innovations]);

  if (innovations.length === 0) return <EmptyState message="No innovations found for this date." />;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-black/40 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
        <h3 className="text-base font-black tracking-[0.25em] uppercase text-zinc-300 mb-1">Top Companies</h3>
        <p className="text-sm text-zinc-600 mb-8">By number of AI innovations</p>
        <HorizontalBar items={leaderboard.slice(0, 8)} color="from-cyan-500 to-violet-500" />
      </div>

      <div className="bg-black/40 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
        <h3 className="text-base font-black tracking-[0.25em] uppercase text-zinc-300 mb-1">By Category</h3>
        <p className="text-sm text-zinc-600 mb-8">Innovation types breakdown</p>
        <HorizontalBar items={categoryData} color="from-pink-500 to-orange-500" />
      </div>

      <div className="bg-black/40 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
        <h3 className="text-base font-black tracking-[0.25em] uppercase text-zinc-300 mb-1">Innovation Types</h3>
        <p className="text-sm text-zinc-600 mb-8">Feature vs Product vs Service split</p>
        <HorizontalBar items={typeData} color="from-emerald-500 to-teal-500" />
      </div>

      <div className="bg-black/40 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
        <h3 className="text-base font-black tracking-[0.25em] uppercase text-zinc-300 mb-8">Day at a Glance</h3>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Total Innovations', value: innovations.length },
            { label: 'Companies Active', value: leaderboard.length },
            { label: 'Categories Covered', value: categoryData.length },
            { label: 'Most Active', value: leaderboard[0]?.name || '—' },
          ].map(stat => (
            <div key={stat.label} className="bg-white/[0.03] border border-white/8 rounded-2xl p-5">
              <div className="text-2xl font-black text-white mb-2 truncate">{stat.value}</div>
              <div className="text-xs font-bold tracking-widest uppercase text-zinc-600">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── Data Table Tab ───────────────────────────────────────────────────────────

const PAGE_SIZE = 8;

const DataTab = ({ innovations, savedIds, onToggleSave, onAsk }) => {
  const [sortBy, setSortBy]         = useState('date');
  const [sortDir, setSortDir]       = useState('desc');
  const [page, setPage]             = useState(1);
  const [search, setSearch]         = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  const types = ['All', 'Product', 'Feature', 'Service'];

  const filtered = useMemo(() => {
    let data = [...innovations];
    if (search) {
      const q = search.toLowerCase();
      data = data.filter(d =>
        d.name.toLowerCase().includes(q) ||
        d.company.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q)
      );
    }
    if (typeFilter !== 'All') data = data.filter(d => d.type === typeFilter);
    data.sort((a, b) => {
      let av = a[sortBy] || '', bv = b[sortBy] || '';
      if (sortBy === 'date') { av = new Date(av); bv = new Date(bv); }
      return sortDir === 'asc' ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });
    return data;
  }, [innovations, search, typeFilter, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageData   = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSort = (col) => {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setSortDir('desc'); }
    setPage(1);
  };

  const exportCSV = () => {
    const header = 'Date,Company,Innovation,Type,Category,Tech Stack,Description';
    const rows = filtered.map(d =>
      [d.date?.slice(0, 10), d.company, `"${d.name}"`, d.type, d.category, `"${(d.techStack||[]).join(', ')}"`, `"${d.description.replace(/"/g, '""')}"`].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'ai-innovations.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  if (filtered.length === 0 && !search && typeFilter === 'All') return <EmptyState message="No innovations found for this date." />;

  const COLS = [
    { key: 'company',   label: 'Company',    w: 'w-36' },
    { key: 'name',      label: 'Innovation', w: 'flex-1' },
    { key: 'type',      label: 'Type',       w: 'w-24' },
    { key: 'category',  label: 'Category',   w: 'w-32' },
    { key: 'techStack', label: 'Tech Stack', w: 'w-44' },
    { key: 'url',       label: 'Visit',      w: 'w-16' },
    { key: 'ask',       label: 'Ask',        w: 'w-16' },
    { key: 'save',      label: '',           w: 'w-10' },
  ];

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[220px] relative">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search innovations, companies..."
            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30 transition-colors"
          />
        </div>
        <div className="flex gap-2">
          {types.map(t => (
            <button key={t} onClick={() => { setTypeFilter(t); setPage(1); }}
              className={`px-4 py-3 rounded-2xl text-sm font-black tracking-wide uppercase transition-all
                ${typeFilter === t ? 'bg-white text-black' : 'bg-white/5 border border-white/10 text-zinc-400 hover:border-white/25 hover:text-white'}`}>
              {t}
            </button>
          ))}
        </div>
        <button onClick={exportCSV}
          className="flex items-center gap-2 px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm font-black tracking-wide uppercase text-zinc-400 hover:text-white hover:border-white/25 transition-all">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Export CSV
        </button>
        <span className="text-sm text-zinc-600 font-medium">{filtered.length} results</span>
      </div>

      {/* Table */}
      <div className="bg-black/40 border border-white/10 rounded-3xl overflow-hidden backdrop-blur-md">
        {/* Header */}
        <div className="flex items-center gap-4 px-6 py-4 border-b border-white/5 bg-white/[0.02]">
          {COLS.map(col => (
            (col.key === 'save' || col.key === 'ask') ? <div key={col.key} className={col.w} /> : (
              <button key={col.key} onClick={() => handleSort(col.key)}
                className={`${col.w} text-xs font-black tracking-widest uppercase text-left flex items-center text-zinc-500 hover:text-white transition-colors`}>
                {col.label}<SortIcon active={sortBy === col.key} dir={sortDir} />
              </button>
            )
          ))}
        </div>

        {/* Rows */}
        <div className="divide-y divide-white/[0.04]">
          {pageData.length === 0 ? (
            <div className="py-16 text-center text-zinc-600 text-base font-medium">No results match your search</div>
          ) : pageData.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.03 }}
              className="flex items-start gap-4 px-6 py-5 hover:bg-white/[0.02] transition-colors"
            >
              {/* Company */}
              <div className="w-36 flex-shrink-0 flex items-center gap-2.5 pt-0.5">
                <CompanyLogo domain={item.companyDomain} name={item.company} size={20} />
                <span className="text-sm text-zinc-200 font-bold truncate">{item.company}</span>
              </div>

              {/* Innovation + Keywords */}
              <div className="flex-1 min-w-0">
                <p className="text-base text-white font-bold leading-snug mb-1.5">{item.name}</p>
                <p className="text-sm text-zinc-500 leading-relaxed line-clamp-2 mb-2">{item.description}</p>
                {item.keywords?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {item.keywords.map(kw => (
                      <span key={kw} className="px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/[0.08] text-xs font-medium text-zinc-400">
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Type */}
              <div className="w-24 flex-shrink-0 pt-0.5">
                <span className={`px-3 py-1 rounded-full text-xs font-black ${TYPE_COLORS[item.type] || TYPE_COLORS['Feature']}`}>
                  {item.type}
                </span>
              </div>

              {/* Category */}
              <div className="w-32 flex-shrink-0 pt-0.5">
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${CATEGORY_COLORS[item.category] || CATEGORY_COLORS['Miscellaneous']}`}>
                  {item.category}
                </span>
              </div>

              {/* Tech Stack */}
              <div className="w-44 flex-shrink-0 pt-0.5">
                <div className="flex flex-wrap gap-1.5">
                  {(item.techStack || []).map(tech => (
                    <span key={tech} className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/20 text-xs font-medium text-cyan-400">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Visit */}
              <div className="w-16 flex-shrink-0 pt-0.5">
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={e => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-black text-zinc-400 hover:text-white hover:border-white/30 hover:bg-white/10 transition-all group"
                  >
                    Visit
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                    </svg>
                  </a>
                ) : (
                  <span className="text-xs text-zinc-700 font-medium">—</span>
                )}
              </div>

              {/* Ask */}
              <div className="w-16 flex-shrink-0 pt-0.5">
                <button
                  onClick={() => onAsk && onAsk(item)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-violet-500/10 border border-violet-500/25 text-xs font-black text-violet-400 hover:bg-violet-500/20 hover:border-violet-500/40 hover:text-violet-300 transition-all"
                  title="Ask AI about this innovation"
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>
                  Ask
                </button>
              </div>

              {/* Save */}
              <div className="w-10 flex-shrink-0 flex items-start justify-center pt-0.5">
                <button
                  onClick={() => onToggleSave(item)}
                  className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all
                    ${savedIds?.includes(item.id)
                      ? 'text-violet-400 bg-violet-500/15 border border-violet-500/30 hover:bg-violet-500/25'
                      : 'text-zinc-600 bg-white/[0.03] border border-white/10 hover:text-violet-400 hover:border-violet-500/30'}`}
                  title={savedIds?.includes(item.id) ? 'Remove from saved' : 'Save innovation'}
                >
                  <BookmarkIcon filled={savedIds?.includes(item.id)} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-white/5">
            <span className="text-sm text-zinc-600 font-medium">Page {page} of {totalPages}</span>
            <div className="flex gap-1.5">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-zinc-400 hover:text-white hover:border-white/30 disabled:opacity-30 transition-all text-base flex items-center justify-center">
                ‹
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const p = Math.max(1, Math.min(totalPages - 4, page - 2)) + i;
                return (
                  <button key={p} onClick={() => setPage(p)}
                    className={`w-9 h-9 rounded-xl text-sm font-black transition-all
                      ${p === page ? 'bg-white text-black' : 'bg-white/5 border border-white/10 text-zinc-400 hover:border-white/30 hover:text-white'}`}>
                    {p}
                  </button>
                );
              })}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-zinc-400 hover:text-white hover:border-white/30 disabled:opacity-30 transition-all text-base flex items-center justify-center">
                ›
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Details Tab ──────────────────────────────────────────────────────────────

const DetailsTab = ({ total }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    {[
      { title: 'The Problem', icon: '⚡', color: 'border-red-500/20', body: 'The AI industry moves impossibly fast. Hundreds of product launches, feature drops, and research breakthroughs happen every week across dozens of companies. Keeping up manually creates information overload and kills focus.' },
      { title: 'Our Solution', icon: '🔍', color: 'border-cyan-500/20', body: 'Explorer automatically aggregates and structures AI innovation signals from across the web in real-time. Every entry is tagged by company, type (Product / Feature / Service), and category — so you can filter and compare in seconds.' },
      { title: 'Our Goal', icon: '🎯', color: 'border-violet-500/20', body: 'Give you a clean, scannable view of the AI innovation landscape — by date, by company, by category. Track which companies are shipping the most and never miss a major announcement.' },
    ].map(card => (
      <div key={card.title} className={`bg-black/40 border ${card.color} rounded-3xl p-8 backdrop-blur-md`}>
        <div className="text-4xl mb-5">{card.icon}</div>
        <h3 className="text-base font-black tracking-[0.2em] uppercase text-white mb-4">{card.title}</h3>
        <p className="text-zinc-400 text-base leading-relaxed">{card.body}</p>
      </div>
    ))}

    <div className="md:col-span-3 bg-black/40 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
      <h3 className="text-sm font-black tracking-[0.3em] uppercase text-zinc-400 mb-5">Data Methodology</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Data Source',          value: 'APITube (500k+ sources)' },
          { label: 'Companies Monitored',  value: '30+ AI & Tech companies' },
          { label: 'Update Frequency',     value: 'On every page visit' },
          { label: 'Innovations Indexed',  value: `${total}+ entries` },
        ].map(m => (
          <div key={m.label} className="bg-white/[0.03] border border-white/8 rounded-2xl p-5">
            <div className="text-xs font-black tracking-widest uppercase text-zinc-600 mb-2">{m.label}</div>
            <div className="text-base font-black text-white">{m.value}</div>
          </div>
        ))}
      </div>
      <p className="text-sm text-zinc-600 leading-relaxed">
        Articles are fetched from APITube's real-time news index, filtered to English-language sources,
        and processed by an n8n automation workflow. Company detection uses keyword matching against a curated
        list of 30+ major AI companies and their products. Innovation type and category are auto-detected
        from title and description keywords. Demo data for April 2–5, 2026 is curated manually.
      </p>
    </div>
  </div>
);

// ─── Empty State ──────────────────────────────────────────────────────────────

const EmptyState = ({ message }) => (
  <div className="py-24 text-center">
    <div className="text-5xl mb-4">🔭</div>
    <p className="text-lg font-bold text-zinc-500">{message}</p>
    <p className="text-sm text-zinc-700 mt-2">Try selecting a different date.</p>
  </div>
);

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-white/5 rounded-3xl ${className}`} />
);

// ─── Main Explorer Component ──────────────────────────────────────────────────

const Explorer = ({ onViewChange }) => {
  const [liveData, setLiveData]       = useState(null);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [activeTab, setActiveTab]     = useState('leaderboard');
  const [selectedDate, setSelectedDate] = useState(DEFAULT_DATE);
  const [selectedCompany, setSelectedCompany] = useState('All');
  const { savedIds, toggle: toggleSave } = useSavedInnovations();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true); setError(null);
        const res = await fetch('/api/innovations', { cache: 'no-store' });
        if (!res.ok) throw new Error(`Failed (${res.status})`);
        const json = await res.json();
        if (json.error) throw new Error(json.error);
        setLiveData(json);
      } catch (err) {
        // Live data failing is non-fatal — demo data still works
        console.warn('[Explorer] Live data unavailable:', err.message);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Merge demo data with live API data
  const allInnovations = useMemo(() => {
    const live = liveData?.innovations || [];
    const demoIds = new Set(DEMO_INNOVATIONS.map(d => d.id));
    const liveFiltered = live.filter(l => !demoIds.has(l.id));
    // Augment demo data with pre-defined keywords + tech stacks
    const augmentedDemo = DEMO_INNOVATIONS.map(d => ({
      ...d,
      keywords: DEMO_KEYWORDS[d.id] || [],
      techStack: DEMO_TECH_STACKS[d.id] || [],
    }));
    // Auto-extract for live API data
    const augmentedLive = liveFiltered.map(l => ({
      ...l,
      keywords: l.keywords || extractKeywords(l.name || '', l.description || ''),
      techStack: l.techStack || extractTechStack(l.company, l.category),
    }));
    return [...augmentedDemo, ...augmentedLive];
  }, [liveData]);

  // All unique dates available (from demo + live data)
  const availableDates = useMemo(() => {
    const dateSet = new Set(allInnovations.map(d => d.date?.slice(0, 10)).filter(Boolean));
    const demoDatesSet = new Set(DEMO_DATES.map(d => d.value));
    // Always include demo dates
    DEMO_DATES.forEach(d => dateSet.add(d.value));
    return Array.from(dateSet)
      .sort((a, b) => b.localeCompare(a))
      .slice(0, 10)
      .map(v => {
        const existing = DEMO_DATES.find(d => d.value === v);
        if (existing) return existing;
        const d = new Date(v);
        return { value: v, label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) };
      });
  }, [allInnovations]);

  // Filter by selected date and company
  const filtered = useMemo(() => {
    let items = allInnovations.filter(d => d.date?.slice(0, 10) === selectedDate);
    if (selectedCompany !== 'All') items = items.filter(d => d.company === selectedCompany);
    return items;
  }, [allInnovations, selectedDate, selectedCompany]);

  // Build leaderboard from filtered
  const leaderboard = useMemo(() => {
    const counts = {};
    for (const inn of filtered) {
      if (!counts[inn.company]) counts[inn.company] = { name: inn.company, domain: inn.companyDomain, count: 0 };
      counts[inn.company].count++;
    }
    return Object.values(counts).sort((a, b) => b.count - a.count).map((c, i) => ({ ...c, rank: i + 1 }));
  }, [filtered]);

  const companies = useMemo(() => {
    const set = new Set(allInnovations.filter(d => d.date?.slice(0, 10) === selectedDate).map(d => d.company));
    return Array.from(set).sort();
  }, [allInnovations, selectedDate]);

  const selectedDateLabel = availableDates.find(d => d.value === selectedDate)?.label
    || new Date(selectedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div className="w-full flex flex-col items-center py-10 pb-32 space-y-10">

      {/* Header */}
      <div className="text-center w-full relative">
        <h1 className="text-7xl md:text-9xl font-black text-white tracking-tighter uppercase mb-4 drop-shadow-2xl relative z-10"
          style={{ fontFamily: "'Outfit', sans-serif" }}>
          Explorer
        </h1>
        <p className="text-base md:text-lg font-bold tracking-[0.4em] text-zinc-500 uppercase flex items-center justify-center gap-4">
          <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse shadow-[0_0_10px_rgba(167,139,250,0.8)]" />
          AI Innovations Tracker
          <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse shadow-[0_0_10px_rgba(167,139,250,0.8)]" />
        </p>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-40 bg-violet-600/10 blur-[100px] pointer-events-none" />
      </div>

      <div className="w-full max-w-7xl px-4 space-y-6">

        {/* ── Control Bar ── */}
        <div className="flex flex-wrap items-start gap-4 bg-black/40 border border-white/10 rounded-3xl p-5 backdrop-blur-md">

          {/* Tabs */}
          <div className="flex gap-1 bg-white/[0.04] rounded-2xl p-1">
            {TABS.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black tracking-wide uppercase transition-all
                  ${activeTab === tab.id ? 'bg-white text-black shadow-lg' : 'text-zinc-500 hover:text-white'}`}>
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="w-px h-10 bg-white/10 self-center hidden sm:block" />

          {/* Date Filter */}
          <DateFilterBar
            selectedDate={selectedDate}
            onChange={(d) => { setSelectedDate(d); setSelectedCompany('All'); }}
            availableDates={availableDates}
          />

          <div className="w-px h-10 bg-white/10 self-center hidden sm:block" />

          {/* Company Filter */}
          {companies.length > 0 && (
            <select
              value={selectedCompany}
              onChange={e => setSelectedCompany(e.target.value)}
              className="px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm font-bold text-zinc-400 focus:outline-none focus:border-white/30 transition-colors appearance-none cursor-pointer hover:border-white/20 [color-scheme:dark]"
            >
              <option value="All">All Companies</option>
              {companies.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          )}

          {/* Status */}
          <div className="ml-auto flex items-center gap-2 text-sm font-bold text-zinc-600 self-center">
            {loading
              ? <><span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" /> Loading live data...</>
              : <><span className="w-2 h-2 rounded-full bg-violet-400" /> {filtered.length} innovations · {selectedDateLabel}</>
            }
          </div>
        </div>

        {/* ── Tab Content ── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab + selectedDate}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'leaderboard' && <LeaderboardTab leaderboard={leaderboard} />}
            {activeTab === 'charts'      && <ChartsTab innovations={filtered} leaderboard={leaderboard} />}
            {activeTab === 'data'        && <DataTab innovations={filtered} savedIds={savedIds} onToggleSave={toggleSave} onAsk={(item) => {
                try {
                  localStorage.setItem('unblur_ask_context', JSON.stringify({
                    name: item.name,
                    company: item.company,
                    companyDomain: item.companyDomain,
                    description: item.description,
                    category: item.category,
                    techStack: item.techStack || [],
                    url: item.url,
                  }));
                } catch {}
                if (onViewChange) onViewChange('home');
              }} />}
            {activeTab === 'details'     && <DetailsTab total={allInnovations.length} />}
          </motion.div>
        </AnimatePresence>

      </div>
    </div>
  );
};

export default Explorer;
