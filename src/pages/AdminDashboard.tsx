import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { 
  Database, 
  Search, 
  Filter, 
  Stethoscope, 
  GraduationCap, 
  CheckCircle, 
  AlertCircle, 
  MoreHorizontal, 
  Trash2,
  ExternalLink,
  ChevronRight,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface Submission {
  id: string;
  sector: 'Health' | 'Education' | 'Unsorted';
  status: string;
  extractedData: any;
  confidence: number;
  createdAt: any;
  rawImageUrl: string;
}

export default function AdminDashboard() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [filter, setFilter] = useState<'All' | 'Health' | 'Education'>('All');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'submissions'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Submission[];
      setSubmissions(data);
    });
    return () => unsubscribe();
  }, []);

  const filteredSubmissions = submissions.filter(s => {
    const matchesFilter = filter === 'All' || s.sector === filter;
    const matchesSearch = JSON.stringify(s.extractedData).toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this record? This will also remove it from the Central Data Lake (BigQuery Mirror).")) {
      await deleteDoc(doc(db, 'submissions', id));
    }
  };

  const selected = submissions.find(s => s.id === selectedId);

  return (
    <div className="h-full flex flex-col bg-[#0d1117]">
      <div className="p-6 lg:px-8 lg:py-6 border-b border-[#30363d] bg-[#161b22]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h1 className="text-xl font-bold text-white uppercase tracking-tight">Central Data Pool</h1>
            <p className="text-gray-500 text-[10px] font-mono uppercase tracking-widest mt-1">Status: Monitoring Nodes // Rivers State Hub</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={14} />
              <input 
                type="text" 
                placeholder="Search raw stream..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 bg-[#0d1117] border border-[#30363d] rounded text-xs text-[#c9d1d9] focus:outline-none focus:border-blue-500 w-full sm:w-56 transition-all"
              />
            </div>
            
            <div className="flex p-1 bg-[#0d1117] border border-[#30363d] rounded">
              {(['All', 'Health', 'Education'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "px-3 py-1 rounded text-[10px] font-bold uppercase tracking-widest transition-all",
                    filter === f ? "bg-[#21262d] text-white border border-[#30363d]" : "text-gray-500 hover:text-gray-300"
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
        {/* Table View */}
        <div className="flex-1 overflow-y-auto p-4 bg-[#0d1117] custom-scrollbar">
          <div className="bg-[#161b22] border border-[#30363d] rounded overflow-hidden">
            <table className="w-full text-left border-collapse table-fixed">
              <thead>
                <tr className="border-b border-[#30363d] bg-[#0d1117]">
                  <th className="px-4 py-3 text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest w-24">Sector</th>
                  <th className="px-4 py-3 text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest">Extracted Cluster</th>
                  <th className="px-4 py-3 text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest w-32">Integrity</th>
                  <th className="px-4 py-3 text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest w-20">Conf</th>
                  <th className="px-4 py-3 text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest w-24">Latency</th>
                  <th className="px-4 py-3 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#30363d] font-mono text-[11px]">
                {filteredSubmissions.map((s) => (
                  <tr 
                    key={s.id} 
                    onClick={() => setSelectedId(s.id)}
                    className={cn(
                      "hover:bg-[#1f2937] cursor-pointer transition-colors group",
                      selectedId === s.id && "bg-[#1f2937] shadow-inner"
                    )}
                  >
                    <td className="px-4 py-3">
                      {s.sector === 'Health' ? (
                        <div className="flex items-center gap-2 text-red-400 font-bold">
                          <Stethoscope size={14} />
                          <span>FHIR</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-blue-400 font-bold">
                          <GraduationCap size={14} />
                          <span>EDU</span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-[#c9d1d9] truncate">
                          {Object.values(s.extractedData)[0] as string || "Anonymous Record"}
                        </span>
                        <span className="text-gray-600 opacity-50 px-1 border border-[#30363d] rounded text-[9px]">{s.id.slice(0, 6)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[10px]">
                      <span className="text-emerald-500 px-1.5 py-0.5 border border-emerald-500/20 bg-emerald-500/5 rounded font-bold uppercase tracking-widest">
                        Mirrored
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 font-bold">
                      {(s.confidence * 100).toFixed(0)}%
                    </td>
                    <td className="px-4 py-3 text-gray-500 uppercase">
                      {s.createdAt?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                        <ChevronRight size={14} className="text-gray-600" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {filteredSubmissions.length === 0 && (
              <div className="p-16 text-center bg-[#161b22]">
                <Database className="mx-auto text-[#30363d] mb-4" size={48} />
                <p className="text-gray-600 font-mono text-[11px] uppercase tracking-widest italic">Awaiting source stream data...</p>
              </div>
            )}
          </div>
        </div>

        {/* Detail Panel */}
        <AnimatePresence>
          {selected && (
            <motion.div 
              initial={{ x: 400 }}
              animate={{ x: 0 }}
              exit={{ x: 400 }}
              className="w-full lg:w-96 border-l border-[#30363d] bg-[#161b22] flex flex-col shadow-2xl relative z-40 overflow-hidden"
            >
              <div className="p-6 lg:p-8 flex-1 overflow-y-auto custom-scrollbar flex flex-col">
                <div className="flex items-center justify-between mb-8 border-b border-[#30363d] pb-6">
                  <h3 className="mono-label">Metadata Object</h3>
                  <button 
                    onClick={() => setSelectedId(null)}
                    className="p-1 text-gray-500 hover:text-white rounded border border-[#30363d]"
                  >
                    <ChevronRight className="rotate-180" size={16} />
                  </button>
                </div>

                <div className="flex items-center gap-4 mb-8 p-4 bg-[#0d1117] border border-[#30363d] rounded">
                  {selected.sector === 'Health' ? (
                    <div className="w-12 h-12 bg-red-900/20 text-red-500 border border-red-500/30 rounded flex items-center justify-center">
                      <Stethoscope size={24} />
                    </div>
                  ) : (
                    <div className="w-12 h-12 bg-blue-900/20 text-blue-500 border border-blue-500/30 rounded flex items-center justify-center">
                      <GraduationCap size={24} />
                    </div>
                  )}
                  <div>
                    <h4 className="text-sm font-bold text-white uppercase tracking-tight">{selected.sector} Node</h4>
                    <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">Cloud_Sync: ACTIVE</p>
                  </div>
                </div>

                <div className="space-y-8 flex-1">
                  <div>
                    <span className="mono-label mb-3 block">JSON_TELEMETRY</span>
                    <div className="bg-[#0d1117] border border-[#30363d] rounded p-4 font-mono text-[10px] text-blue-300 whitespace-pre-wrap leading-relaxed shadow-inner max-h-[300px] overflow-y-auto custom-scrollbar">
                      {JSON.stringify(selected.extractedData, null, 2)}
                    </div>
                  </div>

                  <div>
                    <span className="mono-label mb-3 block">INGESTION_SOURCE_PREVIEW</span>
                    <div className="rounded border border-[#30363d] overflow-hidden bg-[#0d1117] aspect-video relative group">
                      <img src={selected.rawImageUrl} alt="Original Scan" className="w-full h-full object-cover grayscale opacity-60 group-hover:opacity-100 group-hover:grayscale-0 transition-all duration-500" />
                      <div className="absolute inset-0 bg-[#0d1117]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <ExternalLink className="text-white" size={20} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-8 border-t border-[#30363d]">
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => handleDelete(selected.id)}
                      className="flex items-center justify-center gap-2 py-2 bg-red-900/10 text-red-400 border border-red-500/20 hover:bg-red-900/20 rounded text-[10px] font-bold uppercase tracking-widest transition-colors"
                    >
                      <Trash2 size={12} />
                      Wipe Record
                    </button>
                    <button className="flex items-center justify-center gap-2 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded text-[10px] font-bold uppercase tracking-widest transition-colors">
                      BigQuery Console
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
