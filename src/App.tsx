import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, getUserProfile, UserProfile, signIn, logout } from './lib/firebase';
import { 
  Database, 
  LayoutDashboard, 
  Upload, 
  LogOut, 
  LogIn, 
  Settings, 
  Activity, 
  BookOpen, 
  ShieldCheck,
  Menu,
  X,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import IngestionPortal from './pages/IngestionPortal';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import { cn } from './lib/utils';

// --- Components ---

function Sidebar({ userProfile, isOpen, setIsOpen }: { userProfile: UserProfile | null, isOpen: boolean, setIsOpen: (v: boolean) => void }) {
  const navigate = useNavigate();

  const menuItems = [
    { title: 'Smart Gateway', icon: Plus, path: '/', roles: ['Clerk', 'Admin'] },
    { title: 'Central Pool', icon: Database, path: '/admin', roles: ['Admin'] },
  ].filter(item => userProfile && item.roles.includes(userProfile.role));

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : -300 }}
        className={cn(
          "fixed top-0 left-0 bottom-0 w-64 bg-[#0d1117] border-r border-[#30363d] z-50 lg:translate-x-0 lg:static lg:block",
          !isOpen && "hidden lg:block"
        )}
      >
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-[#30363d] flex items-center gap-3 bg-[#161b22]">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h1 className="font-bold text-white text-sm leading-tight uppercase tracking-tight">Unified Data</h1>
              <p className="text-[9px] text-blue-400 opacity-80 uppercase tracking-widest font-bold font-mono">Rivers State</p>
            </div>
          </div>

          <div className="p-4 text-[10px] font-mono text-gray-500 uppercase tracking-widest border-b border-[#30363d] mb-4">Navigation</div>

          <nav className="flex-1 px-4 space-y-1">
            {menuItems.map((item) => (
              <Link 
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded text-sm font-medium transition-all hover:bg-[#161b22] text-[#c9d1d9] active:bg-[#1f2937]"
              >
                <item.icon size={16} className="text-gray-400" />
                <span>{item.title}</span>
              </Link>
            ))}
          </nav>

          <div className="p-4 mt-auto border-t border-[#30363d]">
            {userProfile && (
              <div className="px-3 py-3 mb-4 rounded bg-[#161b22] border border-[#30363d]">
                <p className="text-[9px] text-gray-500 font-mono uppercase tracking-widest mb-1">Authenticated</p>
                <p className="text-xs font-bold text-white truncate">{userProfile.email}</p>
                <div className="flex items-center gap-1.5 mt-2">
                  <div className={cn("w-1.5 h-1.5 rounded-full", userProfile.role === 'Admin' ? "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" : "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]")} />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#8b949e]">{userProfile.role}</span>
                </div>
              </div>
            )}
            <button 
              onClick={() => { logout(); navigate('/login'); }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded text-red-400 hover:bg-red-900/10 transition-colors text-xs font-bold uppercase tracking-widest"
            >
              <LogOut size={16} />
              <span>Terminate Session</span>
            </button>
          </div>
        </div>
      </motion.aside>
    </>
  );
}

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const profile = await getUserProfile(u.uid);
        setUserProfile(profile);
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0d1117]">
        <motion.div 
          animate={{ scale: [1, 1.1, 1], rotate: [0, 90, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-12 h-12 border-2 border-blue-600 border-t-transparent rounded-full shadow-[0_0_15px_rgba(37,99,235,0.2)]"
        />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#0d1117] text-[#c9d1d9] flex overflow-hidden font-sans border-0 lg:border-8 border-[#161b22]">
        {user && (
          <Sidebar 
            userProfile={userProfile} 
            isOpen={isSidebarOpen} 
            setIsOpen={setIsSidebarOpen} 
          />
        )}
        
        <main className="flex-1 flex flex-col min-w-0 transition-all duration-300">
          {user && (
            <header className="h-14 border-b border-[#30363d] bg-[#161b22] sticky top-0 z-30 px-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setIsSidebarOpen(true)}
                  className="lg:hidden p-2 text-gray-400 hover:bg-[#30363d] rounded transition-colors"
                >
                  <Menu size={20} />
                </button>
                <div className="hidden lg:flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
                    <div className="w-4 h-4 border-2 border-white rotate-45"></div>
                  </div>
                  <h1 className="text-sm font-bold tracking-tight text-white uppercase">Unified Ingestion <span className="text-blue-400 opacity-80 font-mono tracking-widest">// SMART GATEWAY</span></h1>
                </div>
              </div>
              
              <div className="flex-1 lg:hidden text-center font-bold text-white text-xs uppercase tracking-widest">
                Rivers State Hub
              </div>

              <div className="flex items-center gap-6 text-[10px] font-mono uppercase tracking-widest text-[#8b949e]">
                <div className="hidden xl:flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span> 
                  GCS: ACTIVE
                </div>
                <div className="hidden xl:flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span> 
                  PUB/SUB: READY
                </div>
                <div className="flex items-center gap-2 text-yellow-500">
                  <div className="w-2 h-2 bg-yellow-500 animate-[pulse_2s_infinite]" />
                  SECURE_SESSION
                </div>
              </div>
            </header>
          )}

          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <Routes>
              <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
              <Route path="/" element={user ? <IngestionPortal user={user} /> : <Navigate to="/login" />} />
              <Route path="/admin" element={userProfile?.role === 'Admin' ? <AdminDashboard /> : <Navigate to="/" />} />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  );
}
