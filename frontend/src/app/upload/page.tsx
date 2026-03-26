"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { UploadCloud, FileType, CheckCircle, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

export default function UploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const [modules, setModules] = useState({
    run_ela: true,
    run_metadata: true,
    run_noise: true,
    run_template: true,
    run_semantic: true
  });

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("run_ela", modules.run_ela.toString());
    formData.append("run_metadata", modules.run_metadata.toString());
    formData.append("run_noise", modules.run_noise.toString());
    formData.append("run_template", modules.run_template.toString());
    formData.append("run_semantic", modules.run_semantic.toString());

    try {
      const { data } = await axios.post("http://localhost:8000/upload", formData);
      router.push(`/results/${data.id}`);
    } catch (error) {
      console.error("Upload failed", error);
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center mt-8">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">New Verification</h1>
        <p className="text-zinc-500 mt-2 dark:text-zinc-400 max-w-lg mx-auto">
          Upload a document and select the AI modules you want to run for tampering and semantic consistency analysis.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Upload Area */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">Document Source</h2>
          <Card 
            className={`border-2 border-dashed ${file ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/10' : 'border-zinc-300 dark:border-zinc-700'} relative overflow-hidden transition-all duration-300 hover:border-blue-500 hover:bg-blue-50/20 dark:hover:bg-blue-900/10 h-[28rem] flex flex-col items-center justify-center p-6 text-center group cursor-pointer`}
            onDragOver={handleDrag}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => document.getElementById('file-upload')?.click()}
          >
            <input 
              id="file-upload" 
              type="file" 
              className="hidden" 
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => e.target.files && setFile(e.target.files[0])}
            />
            
            <AnimatePresence mode="wait">
              {file ? (
                <motion.div 
                  key="file-selected"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  className="flex flex-col items-center space-y-4"
                >
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-500 shadow-xl flex items-center justify-center text-white relative">
                    <FileType className="w-10 h-10" />
                    <div className="absolute -bottom-2 -right-2 bg-green-500 rounded-full p-1 border-2 border-white dark:border-zinc-900 shadow-sm">
                      <CheckCircle className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 truncate max-w-[220px]">{file.name}</h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setFile(null); }} className="mt-4 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20">
                    Remove & Select Another
                  </Button>
                </motion.div>
              ) : (
                <motion.div 
                  key="upload-prompt"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  className="flex flex-col items-center space-y-4"
                >
                  <div className="w-20 h-20 rounded-full bg-blue-50 dark:bg-zinc-800 flex items-center justify-center text-blue-500 group-hover:scale-110 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/30 transition-all duration-500">
                    <UploadCloud className="w-10 h-10" />
                  </div>
                  <div>
                    <p className="font-semibold text-zinc-900 dark:text-zinc-100 text-lg">Click or drag & drop</p>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">Support for PDF, JPG, PNG (Max 15MB)</p>
                  </div>
                  <div className="mt-6 pt-6 border-t border-zinc-200 dark:border-zinc-800 w-full">
                    <Button variant="glass" className="w-full pointer-events-none">Browse Files</Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        </div>

        {/* Feature Selection */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">Analysis Modules</h2>
          <Card className="divide-y divide-zinc-100 dark:divide-zinc-800/60 p-0 overflow-hidden shadow-lg h-[28rem] flex flex-col justify-between">
            <div className="overflow-y-auto">
              <ModuleToggle 
                id="run_ela"
                title="Error Level Analysis" 
                desc="Detects compression inconsistencies hinting at digital tampering via image resaving."
                checked={modules.run_ela}
                onChange={(v) => setModules({...modules, run_ela: v})}
              />
              <ModuleToggle 
                id="run_metadata"
                title="Metadata Forensics" 
                desc="Deep dive into EXIF data for traces of editing tools like Photoshop or Canva."
                checked={modules.run_metadata}
                onChange={(v) => setModules({...modules, run_metadata: v})}
              />
              <ModuleToggle 
                id="run_noise"
                title="Noise & Texture Variance" 
                desc="Detect unnaturally smooth or sharp regions resulting from cloning or wiping."
                checked={modules.run_noise}
                onChange={(v) => setModules({...modules, run_noise: v})}
              />
              <ModuleToggle 
                id="run_template"
                title="Layout Validation" 
                desc="Validates structural integrity and detects missing required elements (stamps, holograms)."
                checked={modules.run_template}
                onChange={(v) => setModules({...modules, run_template: v})}
              />
              <ModuleToggle 
                id="run_semantic"
                title="Semantic Consistency" 
                desc="Extracts text via OCR and cross-checks data logic (e.g. date inconsistencies) using NLP."
                checked={modules.run_semantic}
                onChange={(v) => setModules({...modules, run_semantic: v})}
              />
            </div>
            <div className="p-4 bg-zinc-50/80 dark:bg-zinc-900/80 text-xs text-zinc-500 dark:text-zinc-400 border-t border-zinc-100 dark:border-zinc-800/60">
              * Deselecting modules will speed up processing but lower total confidence score.
            </div>
          </Card>
        </div>
      </div>

      <div className="flex justify-center sm:justify-end pt-8 pb-12">
        <Button 
          size="lg" 
          onClick={handleUpload} 
          disabled={!file || isUploading}
          className="bg-blue-600 text-white hover:bg-blue-700 hover:shadow-2xl hover:shadow-blue-500/20 hover:-translate-y-1 transform w-full sm:w-auto px-12 h-14 text-base rounded-full shadow-xl focus:ring-4 focus:ring-blue-500/30"
        >
          {isUploading ? (
            <>
              <Loader2 className="mr-3 h-6 w-6 animate-spin" />
              Initializing Verifiers...
            </>
          ) : (
            <>
              Execute Verification <TargetIcon className="ml-3 w-5 h-5" />
            </>
          )}
        </Button>
      </div>

    </div>
  );
}

function TargetIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>
    </svg>
  )
}

function ModuleToggle({ id, title, desc, checked, onChange }: { id: string, title: string, desc: string, checked: boolean, onChange: (v: boolean) => void }) {
  return (
    <div className="p-4 sm:p-5 flex items-start space-x-4 hover:bg-white dark:hover:bg-zinc-800/40 transition-colors">
      <div className="flex-1 space-y-1">
        <label htmlFor={id} className="font-semibold text-zinc-900 dark:text-zinc-100 cursor-pointer">{title}</label>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 pr-6 mt-1 leading-relaxed">{desc}</p>
      </div>
      <div className="pt-2">
        <Switch checked={checked} onChange={onChange} />
      </div>
    </div>
  );
}
