import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

const BaseNode = ({ data, selected }) => {
    return (
        <div
            onDoubleClick={data.onDoubleClick}
            className={`px-6 py-4 rounded-2xl bg-white/5 backdrop-blur-xl border-2 transition-all duration-300 min-w-[180px] group cursor-pointer
      ${selected ? 'border-white/40 shadow-[0_0_30px_rgba(255,255,255,0.15)]' : 'border-white/10 hover:border-white/20'}`}
        >
            {/* Handles */}
            <Handle type="target" position={Position.Top} className="w-3 h-3 !bg-white/20 !border-white/10" />
            <Handle type="source" position={Position.Bottom} className="w-3 h-3 !bg-white/20 !border-white/10" />

            <div className="flex flex-col items-start space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pointer-events-none">
                    {data.label || 'NODE'}
                </label>
                <div className="text-sm font-medium text-white/90 pointer-events-none">
                    {data.content || 'Double-click to edit'}
                </div>
            </div>

            {/* Glow highlight */}
            <div className="absolute inset-0 rounded-2xl bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl pointer-events-none" />
        </div>
    );
};

export default memo(BaseNode);
