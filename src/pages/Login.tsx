import React, { useState } from 'react';
import { signIn } from '../lib/firebase';
import { ShieldCheck, LogIn, Chrome } from 'lucide-react';
import { motion } from 'motion/react';

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [errorVisible, setErrorVisible] = useState<string | null>(null);

  const handleLogin = async () => {
    setLoading(true);
    setErrorVisible(null);
    try {
      await signIn();
    } catch (error: any) {
      console.error(error);
      setErrorVisible(error.message || "Verification failed. Access Revoked.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0d1117] p-6 font-sans">
      <div className="max-w-md w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#161b22] rounded border border-[#30363d] p-10 overflow-hidden relative"
        >
          {/* Subtle grid pattern background */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '20px 20px' }} />

          <div className="flex flex-col items-center text-center mb-10 relative z-10">
            <div className="w-16 h-16 bg-blue-600 rounded flex items-center justify-center text-white mb-6">
              <div className="w-8 h-8 border-4 border-white rotate-45" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight mb-2 uppercase">Unified Access</h1>
            <p className="text-gray-400 font-mono text-[10px] uppercase tracking-widest">Smart Ingestion Gateway // Protected</p>
          </div>

          <div className="space-y-6 relative z-10">
            {errorVisible && (
              <div className="p-3 bg-red-900/10 border border-red-500/30 rounded text-red-500 text-[10px] font-mono uppercase tracking-widest text-center animate-pulse">
                ERR_AUTH_DENIED: {errorVisible}
              </div>
            )}

            <div className="p-4 bg-[#0d1117] rounded border border-[#30363d] font-serif italic text-sm text-[#8b949e] text-center leading-relaxed">
              "Transitioning Rivers State from manual workflows to digitized intelligence."
            </div>

            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 high-density-button-primary h-14"
            >
              <Chrome size={18} />
              <span>{loading ? "Authenticating Node..." : "Initiate Google Login"}</span>
            </button>
          </div>

          <div className="mt-12 text-center border-t border-[#30363d] pt-6 relative z-10">
            <p className="text-[9px] text-gray-500 font-mono tracking-widest uppercase opacity-50">GCP_INFRASTRUCTURE_VERIFIED // SECURE_SHELL_V1</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
