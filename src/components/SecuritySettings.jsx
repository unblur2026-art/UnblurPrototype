import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Shield, Lock, Smartphone, Save, ChevronRight } from 'lucide-react';

const SecuritySettings = ({ onBack }) => {
  return (
    <div className="w-full h-full flex flex-col pt-10 px-8 pb-20">
      <button onClick={onBack} className="text-zinc-400 hover:text-white mb-8 flex items-center gap-2 transition-colors self-start md:ml-32">
        <ArrowLeft size={20} />
        Back to Profile
      </button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl mx-auto bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[2.5rem] shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
      >
        <h2 className="text-3xl font-extrabold text-white mb-8">Login & Security</h2>
        
        <div className="space-y-4">
          <SecurityItem 
            icon={<Lock className="text-blue-400" />} 
            title="Update Password" 
            subtitle="Change your password regularly for better accounts." 
          />
          <SecurityItem 
            icon={<Smartphone className="text-purple-400" />} 
            title="Two-Factor Auth" 
            subtitle="Add an extra layer of protection to your account." 
            status="Recommended"
          />
          <SecurityItem 
            icon={<Shield className="text-emerald-400" />} 
            title="Security Logs" 
            subtitle="View recent login activity and suspicious sessions." 
          />
        </div>

        <div className="mt-12 flex justify-end">
          <button onClick={onBack} className="px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)] flex items-center gap-2">
            <Save size={18} />
            Check Security
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const SecurityItem = ({ icon, title, subtitle, status }) => (
  <div className="flex items-center justify-between p-5 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all cursor-pointer group">
    <div className="flex items-center gap-5">
      <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <div>
        <div className="flex items-center gap-3">
          <p className="text-white font-semibold">{title}</p>
          {status && <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border border-blue-500/20">{status}</span>}
        </div>
        <p className="text-sm text-zinc-500 mt-0.5">{subtitle}</p>
      </div>
    </div>
    <ChevronRight size={18} className="text-zinc-600 group-hover:text-white transition-colors" />
  </div>
);

export default SecuritySettings;
