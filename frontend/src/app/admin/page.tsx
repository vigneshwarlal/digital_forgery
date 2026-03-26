"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { ShieldAlert, AlertTriangle, AlertCircle, RefreshCw, CheckCircle } from "lucide-react";
import axios from "axios";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface VerificationResult {
  id: string;
  filename: string;
  status: string;
  final_risk_score: number | null;
  created_at: string;
}

export default function AdminQueue() {
  const [queue, setQueue] = useState<VerificationResult[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:8000/results");
      // Filter only Warnings and High Risk
      const filtered = res.data.filter((doc: VerificationResult) => 
        doc.status === "Warning" || doc.status === "High Risk"
      );
      setQueue(filtered);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  return (
    <div className="max-w-6xl mx-auto flex flex-col space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mt-8">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">Admin Queue</h1>
          <p className="text-zinc-500 mt-2 dark:text-zinc-400 max-w-lg">
            Documents flagged by the AI for human review.
          </p>
        </div>
        <Button onClick={fetchQueue} variant="outline" className="mt-6 sm:mt-0 rounded-full shadow-sm">
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh Queue
        </Button>
      </div>

      <div className="mt-8 flex flex-col gap-4">
        {loading ? (
          <div className="flex justify-center p-12">
            <RefreshCw className="w-8 h-8 animate-spin text-zinc-400" />
          </div>
        ) : queue.length === 0 ? (
          <Card className="p-12 flex flex-col items-center justify-center text-center bg-zinc-50/50 dark:bg-zinc-900/50 border-dashed border-2">
            <ShieldAlert className="w-16 h-16 text-zinc-300 dark:text-zinc-700 mb-4" />
            <h3 className="text-xl font-semibold text-zinc-900 dark:text-white">Queue is Empty</h3>
            <p className="text-zinc-500 dark:text-zinc-400 mt-2">All flagged documents have been reviewed.</p>
          </Card>
        ) : (
          queue.map((doc) => (
            <QueueCard key={doc.id} doc={doc} />
          ))
        )}
      </div>

    </div>
  );
}

function QueueCard({ doc }: { doc: VerificationResult }) {
  const isHighRisk = doc.status === "High Risk";
  const score = Math.round((doc.final_risk_score || 0) * 100);

  return (
    <Card className={`p-6 flex flex-col md:flex-row items-start md:items-center justify-between group hover:shadow-lg transition-all border-l-4 ${isHighRisk ? 'border-l-red-500' : 'border-l-yellow-500'} bg-white/60 dark:bg-zinc-900/60`}>
      <div className="flex items-start space-x-6">
        <div className={`p-4 rounded-2xl flex-shrink-0 mt-1 ${isHighRisk ? 'bg-red-50 text-red-600 dark:bg-red-900/30' : 'bg-yellow-50 text-yellow-600 dark:bg-yellow-900/30'}`}>
          {isHighRisk ? <AlertTriangle className="w-8 h-8" /> : <AlertCircle className="w-8 h-8" />}
        </div>
        <div>
          <div className="flex items-center space-x-3 mb-1">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white font-mono tracking-tight">{doc.filename}</h3>
            <span className={`px-3 py-0.5 rounded-full text-xs font-bold ${isHighRisk ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
              {doc.status}
            </span>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">ID: {doc.id}</p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">Logged: {new Date(doc.created_at).toLocaleString()}</p>
        </div>
      </div>
      
      <div className="mt-6 md:mt-0 flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-8 w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0 border-zinc-100 dark:border-zinc-800">
        <div className="text-center sm:text-right">
          <p className="text-xs text-zinc-500 uppercase tracking-wider font-semibold mb-1">Risk Metric</p>
          <div className="text-3xl font-black text-zinc-900 dark:text-white tabular-nums">
            {score}%
          </div>
        </div>
        
        <div className="flex space-x-2 w-full sm:w-auto">
          <Link href={`/results/${doc.id}`} passHref className="w-full sm:w-auto">
            <Button variant="outline" className="w-full rounded-full bg-white dark:bg-zinc-800 shadow-sm hover:bg-zinc-50 dark:hover:bg-zinc-700">
              Review Details
            </Button>
          </Link>
          <Button className="rounded-full bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg transition-all">
            <CheckCircle className="w-4 h-4 mr-2" />
            Approve
          </Button>
        </div>
      </div>
    </Card>
  );
}
