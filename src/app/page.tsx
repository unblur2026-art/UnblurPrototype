"use client";
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import MainLayout from "@/components/MainLayout";
import { createClient } from '@/utils/supabase/client';

export default function Home() {
  const [session, setSession] = useState<any>(undefined);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (session === undefined) {
    return (
      <div className="w-full h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-t-2 border-white animate-spin"></div>
      </div>
    );
  }

  if (!session) {
    return <LoginScreen supabase={supabase} />;
  }

  return (
    <main className="w-full h-screen bg-zinc-950 text-white overflow-hidden relative">
      <MainLayout />
    </main>
  );
}

const LoginScreen = ({ supabase }: { supabase: any }) => {
  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  }

  return (
    <div className="w-full h-screen flex flex-col items-center justify-center bg-zinc-950 relative overflow-hidden">
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-zinc-950 to-zinc-950 blur-3xl pointer-events-none" />

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative z-10 flex flex-col items-center space-y-8"
      >
        <h1 className="text-5xl md:text-[8rem] font-black tracking-tighter bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent uppercase text-center" style={{ fontFamily: "'Outfit', sans-serif" }}>
          Unblur
        </h1>
        <p className="text-zinc-500 font-bold uppercase tracking-[0.4em] text-sm mb-12">Access Your Mind</p>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleGoogleLogin}
          className="flex items-center space-x-4 bg-white text-black px-10 py-5 rounded-full font-bold uppercase tracking-widest hover:bg-zinc-200 transition-colors shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:shadow-[0_0_60px_rgba(255,255,255,0.4)]"
        >
          <svg viewBox="0 0 24 24" className="w-6 h-6">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
          <span>Sign In With Google</span>
        </motion.button>
      </motion.div>
    </div>
  );
}
