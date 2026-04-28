import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Bell, Mail, Smartphone, Save, ShieldCheck } from 'lucide-react';

const NotificationSettings = ({ onBack }) => {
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
        <h2 className="text-3xl font-extrabold text-white mb-8">Notification Settings</h2>
        
        <div className="space-y-6">
          <div className="p-6 bg-white/5 rounded-2xl border border-white/5 space-y-6">
            <ToggleItem 
              icon={<Bell className="text-blue-400" />} 
              title="Push Notifications" 
              subtitle="Get alerts on your desktop or mobile devices." 
              initialValue={true}
            />
            <ToggleItem 
              icon={<Mail className="text-purple-400" />} 
              title="Email Updates" 
              subtitle="Receive summarized newsletters and research highlights." 
              initialValue={false}
            />
            <ToggleItem 
              icon={<Smartphone className="text-emerald-400" />} 
              title="SMS Alerts" 
              subtitle="Critical security and login alerts via text message." 
              initialValue={true}
            />
          </div>

          <div className="p-6 bg-blue-500/10 rounded-2xl border border-blue-500/20 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400">
              <ShieldCheck size={28} />
            </div>
            <div>
              <p className="text-white font-bold">Privacy Guardian Active</p>
              <p className="text-sm text-blue-300/80">We never share your notification data with third-party trackers.</p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex justify-end">
          <button onClick={onBack} className="px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)] flex items-center gap-2">
            <Save size={18} />
            Save Alerts
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const ToggleItem = ({ icon, title, subtitle, initialValue }) => {
  const [enabled, setEnabled] = React.useState(initialValue);
  
  return (
    <div className="flex items-center justify-between group">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-white/10 transition-colors">
          {icon}
        </div>
        <div>
          <p className="text-white font-semibold">{title}</p>
          <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>
        </div>
      </div>
      <button 
        onClick={() => setEnabled(!enabled)}
        className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${enabled ? 'bg-blue-600' : 'bg-zinc-700'}`}
      >
        <motion.div 
          animate={{ x: enabled ? 26 : 2 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="absolute top-1 left-0 w-4 h-4 rounded-full bg-white shadow-md"
        />
      </button>
    </div>
  );
};

export default NotificationSettings;
