"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { ShieldCheck, AlertTriangle, AlertCircle, Loader2, Target, FileText, CheckCircle2 } from "lucide-react";
import axios from "axios";
import { motion } from "framer-motion";

interface VerificationResult {
  id: string;
  filename: string;
  status: string;
  ela_score: number | null;
  metadata_flag: boolean | null;
  noise_score: number | null;
  template_score: number | null;
  semantic_score: number | null;
  final_risk_score: number | null;
  created_at: string;
}

export default function ResultsPage() {
  const { id } = useParams();
  const [data, setData] = useState<VerificationResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const res = await axios.get(`http://localhost:8000/results/${id}`);
        setData(res.data);
        if (res.data.status === "Pending" || res.data.status.includes("Processing")) {
          setTimeout(fetchResults, 2000); // Poll if still processing
        } else {
          setLoading(false);
        }
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchResults();
  }, [id]);

  if (loading || !data || data.status === "Pending" || data.status.includes("Processing")) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] animate-in fade-in duration-700">
        <Loader2 className="w-16 h-16 animate-spin text-blue-500 mb-6" />
        <h2 className="text-2xl font-semibold text-zinc-900 dark:text-white">Analyzing Document...</h2>
        <p className="text-zinc-500 mt-2">Running highly specialized AI verification modules.</p>
      </div>
    );
  }

  const isHighRisk = data.status === "High Risk";
  const isWarning = data.status === "Warning";
  const isApproved = data.status === "Auto Approved";

  const StatusIcon = isHighRisk ? AlertTriangle : (isWarning ? AlertCircle : ShieldCheck);
  const statusColor = isHighRisk ? "text-red-500" : (isWarning ? "text-yellow-500" : "text-green-500");
  const bgStatusGlow = isHighRisk ? "from-red-500/20" : (isWarning ? "from-yellow-500/20" : "from-green-500/20");

  return (
    <div className="max-w-5xl mx-auto flex flex-col space-y-8 animate-in slide-in-from-bottom-8 duration-700 fade-in">
      
      {/* Header Banner */}
      <div className={`relative overflow-hidden rounded-3xl border ${isHighRisk ? 'border-red-200/50 dark:border-red-900/50' : (isWarning ? 'border-yellow-200/50 dark:border-yellow-900/50' : 'border-green-200/50 dark:border-green-900/50')} bg-white/70 dark:bg-zinc-900/70 backdrop-blur-3xl shadow-lg p-8 sm:p-12 mb-8`}>
        <div className={`absolute top-0 right-0 w-[40rem] h-[40rem] bg-gradient-radial ${bgStatusGlow} to-transparent rounded-full blur-3xl -mr-[20rem] -mt-[20rem] opacity-70`}></div>
        
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <StatusIcon className={`w-10 h-10 ${statusColor}`} />
              <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                {data.status}
              </h1>
            </div>
            <p className="text-zinc-600 dark:text-zinc-400 font-medium text-lg">
              File: <span className="text-zinc-900 dark:text-zinc-100 font-mono tracking-tight">{data.filename}</span>
            </p>
          </div>

          <div className="mt-8 sm:mt-0 text-left sm:text-right">
            <p className="text-sm text-zinc-500 dark:text-zinc-400 font-semibold mb-1 uppercase tracking-wider">Final Risk Score</p>
            <div className={`text-6xl font-black tracking-tighter ${statusColor}`}>
              <span className="text-5xl">{Math.round((data.final_risk_score || 0) * 100)}</span>
              <span className="text-3xl ml-1 text-zinc-400">%</span>
            </div>
          </div>
        </div>
      </div>

      <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mt-12 mb-6 tracking-tight px-2">Module Breakdown</h2>

      {/* Module Scores Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {data.ela_score !== null && (
          <ScoreCard 
            title="Error Level Analysis" 
            desc="Detects compression variances."
            value={data.ela_score}
            // ELA is risk contribution, so high is bad.
            isRiskStat={true}
          />
        )}
        
        {data.metadata_flag !== null && (
          <Card className="p-6 relative overflow-hidden group">
            <div className="flex justify-between items-start mb-6">
              <div className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-xl">
                <FileText className="w-5 h-5 text-zinc-700 dark:text-zinc-300" />
              </div>
              <span className={`px-3 py-1 text-xs font-bold rounded-full ${data.metadata_flag ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                {data.metadata_flag ? "TAMPERED" : "CLEAN"}
              </span>
            </div>
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Metadata Forensics</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">Checking EXIF for Photoshop/Editing tools.</p>
          </Card>
        )}

        {data.noise_score !== null && (
          <ScoreCard 
            title="Noise Variance" 
            desc="Detects pixel cloning or smoothing."
            value={data.noise_score}
            isRiskStat={true} 
          />
        )}

        {data.template_score !== null && (
          <ScoreCard 
            title="Layout Consistency" 
            desc="Structural template matching."
            value={data.template_score}
            isRiskStat={false} 
          />
        )}

        {data.semantic_score !== null && (
          <ScoreCard 
            title="Semantic Logic" 
            desc="NLP checks on dates and names."
            value={data.semantic_score}
            isRiskStat={false} 
          />
        )}

      </div>
    </div>
  );
}

function ScoreCard({ title, desc, value, isRiskStat }: { title: string, desc: string, value: number, isRiskStat: boolean }) {
  // If isRiskStat is true, High Value = High Risk (Red)
  // If isRiskStat is false, High Value = High Confidence (Green)
  
  let color = "text-green-500";
  let bgFill = "bg-green-500";
  
  if (isRiskStat) {
    if (value > 0.6) { color = "text-red-500"; bgFill = "bg-red-500"; }
    else if (value > 0.3) { color = "text-yellow-500"; bgFill = "bg-yellow-500"; }
  } else {
    if (value < 0.4) { color = "text-red-500"; bgFill = "bg-red-500"; }
    else if (value < 0.7) { color = "text-yellow-500"; bgFill = "bg-yellow-500"; }
  }

  const percentage = Math.round(value * 100);

  return (
    <Card className="p-6 flex flex-col relative overflow-hidden group hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
      <div className="flex justify-between items-start mb-6">
        <div className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-xl transition-colors group-hover:bg-zinc-200 dark:group-hover:bg-zinc-700">
          <Target className="w-5 h-5 text-zinc-700 dark:text-zinc-300" />
        </div>
        <div className={`text-4xl font-extrabold tracking-tighter ${color} tabular-nums`}>
          {percentage}%
        </div>
      </div>
      
      <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">{title}</h3>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6 flex-1">{desc}</p>
      
      {/* Progress Bar */}
      <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden mt-auto">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
          className={`h-full rounded-full ${bgFill}`}
        />
      </div>
    </Card>
  );
}
