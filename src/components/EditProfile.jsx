import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Save, User, Briefcase, Mail, Phone, Edit3 } from 'lucide-react';

const EditProfile = ({ onBack }) => {
  return (
    <div className="w-full h-full flex flex-col pt-10 px-8 pb-20">
      <button onClick={onBack} className="text-zinc-400 hover:text-white mb-8 flex items-center gap-2 transition-colors self-start md:ml-32">
        <ArrowLeft size={20} />
        Back to Profile
      </button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl mx-auto bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[2.5rem] shadow-[0_8px_32px_rgba(0,0,0,0.5)] relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 pointer-events-none" />
        
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center text-blue-400">
            <Edit3 size={24} />
          </div>
          <h2 className="text-3xl font-extrabold text-white">Edit Profile</h2>
        </div>

        <div className="space-y-6 relative z-10">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2 flex items-center gap-2">
              <User size={14} /> Full Name
            </label>
            <input type="text" defaultValue="Shruti Daware" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors" />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2 flex items-center gap-2">
              <Briefcase size={14} /> Profession
            </label>
            <input type="text" defaultValue="Software Engineer / Tech Enthusiast" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2 flex items-center gap-2">
                <Mail size={14} /> Email Address
              </label>
              <input type="email" defaultValue="shruti.daware@unblur.io" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2 flex items-center gap-2">
                <Phone size={14} /> Mobile Number
              </label>
              <input type="tel" defaultValue="+91 98765 43210" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">Short Bio</label>
            <textarea rows="4" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors resize-none" placeholder="Tell us about yourself..."></textarea>
          </div>
        </div>

        <div className="mt-10 flex justify-end relative z-10">
          <button onClick={onBack} className="px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold tracking-wide flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(59,130,246,0.4)]">
            <Save size={18} />
            Save Changes
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default EditProfile;
