"use client";
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    ReactFlow,
    MiniMap,
    Controls,
    Background,
    useNodesState,
    useEdgesState,
    addEdge,
    BackgroundVariant,
    useReactFlow,
    ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Save, RotateCcw, X } from 'lucide-react';

import BaseNode from './flow/BaseNode';

const STORAGE_KEY = 'unblur_canvas';

const DEFAULT_NODES = [
    {
        id: '1',
        type: 'baseNode',
        position: { x: 250, y: 5 },
        data: { label: 'PROJECT START', content: 'Define your core architecture' }
    },
    {
        id: '2',
        type: 'baseNode',
        position: { x: 100, y: 200 },
        data: { label: 'FRONTEND', content: 'Next.js, Tailwind, Framer Motion' }
    },
    {
        id: '3',
        type: 'baseNode',
        position: { x: 400, y: 200 },
        data: { label: 'BACKEND', content: 'Supabase, PostgreSQL, n8n' }
    },
];

const DEFAULT_EDGES = [
    { id: 'e1-2', source: '1', target: '2', animated: true, style: { stroke: 'rgba(255,255,255,0.2)' } },
    { id: 'e1-3', source: '1', target: '3', animated: true, style: { stroke: 'rgba(255,255,255,0.2)' } },
];

// Node types must be defined outside component to avoid React Flow warnings
const makeNodeTypes = (onEditNode) => ({
    baseNode: (props) => (
        <BaseNode
            {...props}
            data={{ ...props.data, onDoubleClick: () => onEditNode(props.id, props.data) }}
        />
    ),
});

// ─── Edit Modal ───────────────────────────────────────────────────────────────
const EditModal = ({ node, onSave, onClose }) => {
    const [label, setLabel] = useState(node?.data?.label || '');
    const [content, setContent] = useState(node?.data?.content || '');

    if (!node) return null;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            onClick={onClose}
        >
            <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.96 }}
                onClick={e => e.stopPropagation()}
                className="bg-zinc-950 border border-white/15 rounded-3xl p-7 w-full max-w-sm shadow-2xl mx-4"
            >
                <div className="flex items-center justify-between mb-5">
                    <h3 className="text-sm font-black text-white tracking-widest uppercase">Edit Node</h3>
                    <button onClick={onClose} className="text-zinc-600 hover:text-white transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="text-[10px] font-black tracking-widest uppercase text-zinc-600 block mb-1.5">Label</label>
                        <input
                            autoFocus
                            type="text"
                            value={label}
                            onChange={e => setLabel(e.target.value.toUpperCase())}
                            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm font-bold tracking-widest focus:outline-none focus:border-white/30 placeholder:text-zinc-700"
                            placeholder="NODE LABEL"
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-black tracking-widest uppercase text-zinc-600 block mb-1.5">Description</label>
                        <textarea
                            value={content}
                            onChange={e => setContent(e.target.value)}
                            rows={3}
                            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm font-medium focus:outline-none focus:border-white/30 resize-none placeholder:text-zinc-700"
                            placeholder="Short description..."
                        />
                    </div>
                </div>

                <div className="flex gap-3 mt-5">
                    <button onClick={onClose}
                        className="flex-1 py-2.5 rounded-xl bg-white/5 border border-white/10 text-zinc-400 text-xs font-black hover:text-white transition-all">
                        Cancel
                    </button>
                    <button
                        onClick={() => onSave(node.id, label, content)}
                        className="flex-1 py-2.5 rounded-xl bg-white text-black text-xs font-black hover:bg-zinc-200 transition-all"
                    >
                        Save
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
};

// ─── Inner canvas (has access to ReactFlowProvider context) ───────────────────
const CanvasInner = () => {
    const [savedIndicator, setSavedIndicator] = useState(false);
    const [editingNode, setEditingNode] = useState(null); // { id, data }
    const saveTimer = useRef(null);
    const { getViewport } = useReactFlow();

    // Load from localStorage or fall back to defaults
    const loadSaved = () => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const { nodes, edges } = JSON.parse(raw);
                return { nodes, edges };
            }
        } catch {}
        return { nodes: DEFAULT_NODES, edges: DEFAULT_EDGES };
    };

    const { nodes: savedNodes, edges: savedEdges } = loadSaved();

    const [nodes, setNodes, onNodesChange] = useNodesState(savedNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(savedEdges);

    // Node types are stable (memoized with callback)
    const nodeTypes = React.useMemo(
        () => makeNodeTypes((id, data) => setEditingNode({ id, data })),
        []
    );

    const onConnect = useCallback(
        (params) => setEdges(eds => addEdge({ ...params, animated: true, style: { stroke: 'rgba(255,255,255,0.2)' } }, eds)),
        [setEdges]
    );

    // Debounced auto-save
    const triggerSave = useCallback((ns, es) => {
        clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(() => {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify({ nodes: ns, edges: es }));
                setSavedIndicator(true);
                setTimeout(() => setSavedIndicator(false), 1500);
            } catch {}
        }, 800);
    }, []);

    useEffect(() => { triggerSave(nodes, edges); }, [nodes, edges, triggerSave]);

    // Add new node at viewport center + slight offset
    const addNode = () => {
        const vp = getViewport();
        const cx = (-vp.x + window.innerWidth / 2) / vp.zoom;
        const cy = (-vp.y + window.innerHeight / 2) / vp.zoom;
        const id = `node-${Date.now()}`;
        setNodes(ns => [
            ...ns,
            {
                id,
                type: 'baseNode',
                position: { x: cx + (Math.random() - 0.5) * 80, y: cy + (Math.random() - 0.5) * 80 },
                data: { label: 'NEW NODE', content: 'Double-click to edit' },
            },
        ]);
    };

    // Delete selected nodes
    const deleteSelected = () => {
        setNodes(ns => ns.filter(n => !n.selected));
        setEdges(es => es.filter(e => !e.selected));
    };

    // Reset to defaults
    const resetCanvas = () => {
        setNodes(DEFAULT_NODES);
        setEdges(DEFAULT_EDGES);
        localStorage.removeItem(STORAGE_KEY);
    };

    // Save edited node
    const handleSaveEdit = (id, label, content) => {
        setNodes(ns => ns.map(n =>
            n.id === id ? { ...n, data: { ...n.data, label, content } } : n
        ));
        setEditingNode(null);
    };

    const hasSelected = nodes.some(n => n.selected) || edges.some(e => e.selected);

    return (
        <div className="w-full h-[70vh] rounded-[2.5rem] bg-black/40 backdrop-blur-md border-2 border-white/5 overflow-hidden relative shadow-[0_0_50px_rgba(0,0,0,0.5)]">
            {/* Header */}
            <div className="absolute top-6 left-8 z-10 pointer-events-none">
                <h2 className="text-3xl font-black tracking-tighter bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-transparent uppercase" style={{ fontFamily: "'Outfit', sans-serif" }}>
                    Architecture Canvas
                </h2>
                <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.3em] mt-1">
                    Drag to connect · Double-click to edit · Backspace to delete
                </p>
            </div>

            {/* Toolbar */}
            <div className="absolute top-6 right-6 z-10 flex items-center gap-2">
                <AnimatePresence>
                    {savedIndicator && (
                        <motion.div
                            initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 text-[10px] font-black tracking-widest uppercase"
                        >
                            <Save className="w-3 h-3" /> Saved
                        </motion.div>
                    )}
                </AnimatePresence>

                {hasSelected && (
                    <motion.button initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                        onClick={deleteSelected}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/15 border border-red-500/25 text-red-400 text-xs font-black hover:bg-red-500/25 transition-all">
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                    </motion.button>
                )}

                <button
                    onClick={resetCanvas}
                    className="p-2 rounded-xl bg-white/5 border border-white/10 text-zinc-500 hover:text-white hover:border-white/20 transition-all"
                    title="Reset to default"
                >
                    <RotateCcw className="w-4 h-4" />
                </button>

                <button
                    onClick={addNode}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-black hover:bg-white/20 transition-all shadow-[0_0_20px_rgba(255,255,255,0.05)]"
                >
                    <Plus className="w-4 h-4" /> Add Node
                </button>
            </div>

            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                nodeTypes={nodeTypes}
                fitView
                colorMode="dark"
                deleteKeyCode={['Backspace', 'Delete']}
            >
                <Controls className="!bg-white/5 !border-white/10 !fill-white" />
                <MiniMap
                    className="!bg-black/40 !border-white/10"
                    nodeColor="#333"
                    maskColor="rgba(0,0,0,0.3)"
                />
                <Background
                    variant={BackgroundVariant.Dots}
                    gap={25}
                    size={1}
                    color="rgba(255,255,255,0.05)"
                />
            </ReactFlow>

            {/* Edit Modal */}
            <AnimatePresence>
                {editingNode && (
                    <EditModal
                        node={editingNode}
                        onSave={handleSaveEdit}
                        onClose={() => setEditingNode(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

// Wrap with ReactFlowProvider so useReactFlow works inside CanvasInner
const ArchitectureCanvas = () => (
    <ReactFlowProvider>
        <CanvasInner />
    </ReactFlowProvider>
);

export default ArchitectureCanvas;
