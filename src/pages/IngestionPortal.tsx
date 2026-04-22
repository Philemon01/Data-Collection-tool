import React, { useState, useRef } from 'react';
import { User } from 'firebase/auth';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { processDocument, ExtractedData } from '../lib/ai';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Stethoscope, 
  GraduationCap, 
  Zap,
  RefreshCw,
  Send,
  Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export default function IngestionPortal({ user }: { user: User }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [extracted, setExtracted] = useState<ExtractedData | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selected);
      setExtracted(null);
      setSubmitted(false);
    }
  };

  const startProcessing = async () => {
    if (!preview) return;
    setProcessing(true);
    try {
      const result = await processDocument(preview);
      setExtracted(result);
    } catch (err) {
      console.error(err);
    } finally {
      setProcessing(false);
    }
  };

  const finalizeSubmission = async () => {
    if (!extracted || !user) return;
    try {
      await addDoc(collection(db, 'submissions'), {
        userId: user.uid,
        rawImageUrl: preview, // In production, upload to GCS first. Here we store base64 for demo.
        sector: extracted.sector,
        status: 'Processed',
        extractedData: extracted.data,
        confidence: extracted.confidence,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmitted(true);
      // Reset after delay
      setTimeout(() => {
        setFile(null);
        setPreview(null);
        setExtracted(null);
        setSubmitted(false);
      }, 3000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 lg:p-10 pb-24">
      <div className="mb-10 flex items-center justify-between border-b border-[#30363d] pb-6">
        <div>
          <h1 className="text-xl font-bold text-white uppercase tracking-tight">Smart Ingestion Node</h1>
          <p className="text-gray-500 text-xs font-mono uppercase tracking-widest mt-1">Status: Operational // Rivers State Gateway</p>
        </div>
        <div className="hidden sm:flex items-center gap-4 text-[10px] font-mono">
          <div className="flex flex-col items-end">
            <span className="text-gray-500 underline uppercase tracking-tighter">Current Session ID</span>
            <span className="text-blue-400 font-bold">{user.uid.slice(0, 12)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Input */}
        <section className="high-density-panel flex flex-col">
          <div className="px-4 py-2 border-b border-[#30363d] bg-[#0d1117] flex justify-between items-center">
            <h2 className="text-[10px] font-mono uppercase tracking-widest text-white">Manual Ingestion Engine</h2>
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shadow-[0_0_8px_rgba(37,99,235,0.5)]"></div>
          </div>
          
          <div className="p-6 flex-1 flex flex-col space-y-6">
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "group relative border border-[#30363d] rounded bg-[#0d1117] p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 overflow-hidden min-h-[260px]",
                preview ? "border-blue-500/50" : "hover:border-[#484f58] hover:bg-[#161b22]"
              )}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="image/*"
              />
              
              {preview ? (
                <div className="absolute inset-0">
                  <img src={preview} alt="Scan preview" className="w-full h-full object-contain opacity-40 grayscale" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0d1117]/60">
                    <div className="bg-[#161b22] border border-[#30363d] p-3 rounded flex items-center gap-2 shadow-2xl">
                      <FileText className="text-blue-400" size={16} />
                      <span className="font-mono text-[11px] text-[#c9d1d9] truncate max-w-[140px] uppercase font-bold">{file?.name}</span>
                    </div>
                    <button className="mt-4 text-[10px] font-mono uppercase tracking-widest text-blue-400 hover:text-blue-300">Replace Stream Source</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="w-12 h-12 bg-[#161b22] border border-[#30363d] rounded flex items-center justify-center text-blue-400 mb-4 group-hover:scale-105 transition-transform">
                    <Upload size={24} />
                  </div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-widest">Awaiting Source Data</h3>
                  <p className="text-[10px] text-gray-500 font-mono mt-2 uppercase tracking-tighter">Support: JPG, PNG, PDF // Handwritten_IDP: Active</p>
                </>
              )}
            </div>

            <button
              onClick={startProcessing}
              disabled={!preview || processing || !!extracted}
              className={cn(
                "w-full h-12 rounded flex items-center justify-center gap-3 font-bold transition-all disabled:opacity-30 active:scale-[0.98] uppercase tracking-widest text-[11px]",
                processing ? "bg-blue-600 text-white" : "bg-[#21262d] hover:bg-[#30363d] text-[#c9d1d9] border border-[#30363d]"
              )}
            >
              {processing ? (
                <>
                  <RefreshCw className="animate-spin" size={16} />
                  <span>AI_EXTRACT_IN_PROGRESS</span>
                </>
              ) : extracted ? (
                <>
                  <CheckCircle size={16} className="text-emerald-500" />
                  <span>STRUCTURED_DATA_EMITTED</span>
                </>
              ) : (
                <>
                  <Zap size={16} className="text-yellow-400" />
                  <span>INITIATE_OCR_ROUTING</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Right: Results / Routing */}
        <section className="high-density-panel flex flex-col">
          <div className="px-4 py-2 border-b border-[#30363d] bg-[#0d1117]">
            <h2 className="text-[10px] font-mono uppercase tracking-widest text-white">Pipeline Inference Cache</h2>
          </div>
          
          <div className="p-6 flex-1 flex flex-col">
            <AnimatePresence mode="wait">
              {!extracted ? (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 bg-[#0d1117] border border-[#30363d] rounded p-8 flex flex-col items-center justify-center text-center italic text-gray-500 border-dashed"
                >
                  <p className="font-mono text-[11px] uppercase tracking-tighter">Waiting for digitisation signal...</p>
                </motion.div>
              ) : (
                <motion.div 
                  key="results"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex-1 flex flex-col space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="mono-label">Routing Decision</span>
                    <div className={cn(
                      "px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-widest border",
                      extracted.confidence > 0.8 ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                    )}>
                      CONF: {(extracted.confidence * 100).toFixed(1)}%
                    </div>
                  </div>

                  <div className="p-4 bg-[#0d1117] border border-[#30363d] rounded">
                    <div className="flex items-center gap-3">
                      {extracted.sector === 'Health' ? (
                        <div className="w-8 h-8 bg-red-900/20 text-red-400 border border-red-500/30 rounded flex items-center justify-center">
                          <Stethoscope size={16} />
                        </div>
                      ) : (
                        <div className="w-8 h-8 bg-blue-900/20 text-blue-400 border border-blue-500/30 rounded flex items-center justify-center">
                          <GraduationCap size={16} />
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="text-[11px] font-mono font-bold text-white uppercase">{extracted.sector} Sector Node</p>
                        <p className="text-[10px] text-gray-500 font-mono tracking-tighter uppercase">Standard: {extracted.sector === 'Health' ? 'FHIR_R4' : 'GCP_SQL_TABLE'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 min-h-[140px] flex flex-col">
                    <span className="mono-label mb-2">JSON_REPRESENTATION</span>
                    <div className="flex-1 bg-[#0d1117] border border-[#30363d] rounded p-3 overflow-y-auto custom-scrollbar">
                      <pre className="text-[10px] font-mono text-blue-300 leading-tight">
                        {JSON.stringify(extracted.data, null, 2)}
                      </pre>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#30363d]">
                    {submitted ? (
                      <motion.div 
                        initial={{ scale: 0.98, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="w-full py-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded text-center text-[11px] font-mono font-bold uppercase tracking-widest shadow-[0_0_10px_rgba(16,185,129,0.1)]"
                      >
                        SYNC_COMMITTED_TO_LAKE
                      </motion.div>
                    ) : (
                      <button
                        onClick={finalizeSubmission}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded text-[11px] font-bold uppercase tracking-widest shadow-[0_0_15px_rgba(37,99,235,0.2)]"
                      >
                        Authorize Mirror Transfer
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </div>

      {/* Analytics Visualization Strip */}
      <div className="mt-12 bg-[#161b22] border border-[#30363d] rounded flex flex-col md:flex-row items-center p-6 gap-8 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-2 opacity-5">
          <Database size={100} />
        </div>

        <div className="flex-1 w-full relative z-10">
          <div className="mono-label mb-4">Ingestion Throughput (24h Window)</div>
          <div className="flex items-end gap-1 h-12">
            {[30, 45, 60, 40, 80, 55, 90, 70, 45, 60, 30, 50, 85, 70, 60, 40, 95, 80, 65, 50].map((h, i) => (
              <div 
                key={i} 
                className="w-full bg-blue-500/20 rounded-t-sm border-t border-blue-400/50" 
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>

        <div className="hidden md:block w-px h-16 bg-[#30363d]"></div>

        <div className="w-full md:w-64 space-y-3 relative z-10">
          <div className="flex justify-between items-center">
            <span className="mono-label">Storage Integrity</span>
            <span className="text-[10px] font-mono text-emerald-400">OPTIMAL</span>
          </div>
          <div className="w-full h-1.5 bg-[#0d1117] rounded-full overflow-hidden flex border border-[#30363d]">
            <div className="h-full bg-red-500 w-[45%] shadow-[0_0_8px_rgba(239,68,68,0.5)]"></div>
            <div className="h-full bg-blue-500 w-[35%] shadow-[0_0_8px_rgba(37,99,235,0.5)]"></div>
            <div className="h-full bg-gray-600 w-[20%]"></div>
          </div>
          <div className="flex justify-between text-[9px] font-mono font-bold tracking-tighter">
            <span className="text-red-400">HEALTH: 45%</span>
            <span className="text-blue-400">EDU: 35%</span>
            <span className="text-gray-500">RESIDUE: 20%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
