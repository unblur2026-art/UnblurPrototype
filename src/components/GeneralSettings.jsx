import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Languages, Palette, Clock, Save } from 'lucide-react';

const GeneralSettings = ({ onBack }) => {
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
        <h2 className="text-3xl font-extrabold text-white mb-8">General Preferences</h2>
        
        <div className="space-y-8">
          <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400">
                <Languages size={20} />
              </div>
              <div>
                <p className="text-white font-medium">Language</p>
                <p className="text-sm text-zinc-500">English (United States)</p>
              </div>
            </div>
            <button className="text-blue-400 text-sm font-semibold hover:underline">Change</button>
          </div>

          <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400">
                <Palette size={20} />
              </div>
              <div>
                <p className="text-white font-medium">Appearance</p>
                <p className="text-sm text-zinc-500">Dark Mode (Cinematic)</p>
              </div>
            </div>
            <button className="text-blue-400 text-sm font-semibold hover:underline">Customize</button>
          </div>

          <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Clock size={20} />
              </div>
              <div>
                <p className="text-white font-medium">Timezone</p>
                <p className="text-sm text-zinc-500">(GMT+05:30) Mumbai, Kolkata</p>
              </div>
            </div>
            <button className="text-blue-400 text-sm font-semibold hover:underline">Update</button>
          </div>
        </div>

        <div className="mt-12 flex justify-end">
          <button onClick={onBack} className="px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)] flex items-center gap-2">
            <Save size={18} />
            Save Preferences
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default GeneralSettings;
