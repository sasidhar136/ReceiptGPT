import React, { useState, useRef } from 'react';
import { Upload as UploadIcon, FileText, X, TrendingUp, ChevronRight } from 'lucide-react';
import { uploadReceipt, loadDemoReceipt } from '../services/receiptService';
import { ReceiptAnalysis } from '../types/receipt';

interface UploadProps {
  onAnalysisComplete: (data: ReceiptAnalysis) => void;
  theme: 'light' | 'dark';
}

/**
 * Upload Page Component handling file selection and scanning simulation logs.
 */
export const Upload: React.FC<UploadProps> = ({ onAnalysisComplete, theme }) => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [pipelineLogs, setPipelineLogs] = useState<string[]>([]);
  const [errorText, setErrorText] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (selectedFile: File) => {
    setFile(selectedFile);
    setErrorText(null);
    if (selectedFile.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(selectedFile));
    } else {
      setPreviewUrl(null);
    }
  };

  const removeFile = () => {
    setFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const triggerAnalysis = async () => {
    if (!file) return;
    setIsProcessing(true);
    setCurrentStep(1);
    setPipelineLogs(['Initializing image pipeline...']);

    try {
      // Preprocessing delay
      await new Promise((r) => setTimeout(r, 1200));
      setCurrentStep(2);
      setPipelineLogs((prev) => [
        ...prev,
        '✓ Image preprocessed: Grayscale normalized & scaled via Sharp.',
        'Starting WebAssembly OCR scanning...',
      ]);

      // Upload file to Express server
      const analysis = await uploadReceipt(file);

      setCurrentStep(3);
      setPipelineLogs((prev) => [
        ...prev,
        '✓ OCR parsing successfully completed.',
        'Structuring receipt contents via Gemini LLM API...',
      ]);

      await new Promise((r) => setTimeout(r, 800));
      setCurrentStep(4);
      setPipelineLogs((prev) => [
        ...prev,
        analysis.isDemo
          ? '⚠ Gemini API Key missing. Loaded local dynamic fallback schema.'
          : '✓ LLM parsing structured successfully.',
        'Committing to PostgreSQL schema repository...',
      ]);

      await new Promise((r) => setTimeout(r, 600));
      onAnalysisComplete(analysis);
    } catch (err: any) {
      setErrorText(err.message || 'Failed to process receipt pipeline.');
      setIsProcessing(false);
    }
  };

  const triggerDemo = async (demoName: string) => {
    setIsProcessing(true);
    setCurrentStep(1);
    setPipelineLogs(['Loading demo scenario...']);

    try {
      await new Promise((r) => setTimeout(r, 600));
      setCurrentStep(3);
      setPipelineLogs((prev) => [
        ...prev,
        '✓ Demo receipt signature loaded.',
        'Structuring details...',
      ]);

      const analysis = await loadDemoReceipt(demoName);

      setCurrentStep(4);
      setPipelineLogs((prev) => [...prev, '✓ Done.']);
      await new Promise((r) => setTimeout(r, 400));
      onAnalysisComplete(analysis);
    } catch (err: any) {
      setErrorText('Failed to load demo scenario.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {errorText && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm">
          {errorText}
        </div>
      )}

      {isProcessing ? (
        <div
          className={`border rounded-2xl p-8 flex flex-col items-center justify-center space-y-8 ${theme === 'dark' ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-white'}`}
        >
          <div className="relative w-full max-w-sm rounded-xl overflow-hidden border border-slate-800 bg-slate-950 flex justify-center items-center h-64 shadow-2xl">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Scanning"
                className="max-h-full object-contain opacity-50"
              />
            ) : (
              <FileText className="h-20 w-20 text-slate-700 animate-pulse" />
            )}
            <div className="absolute left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent shadow-[0_0_15px_#6366f1] animate-scan" />
          </div>

          <div className="w-full max-w-md space-y-4">
            <h3 className="text-xl font-bold text-center bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-emerald-400">
              Processing Image Pipeline
            </h3>

            <div className="grid grid-cols-4 gap-2">
              {[
                { num: 1, label: 'Preprocessing' },
                { num: 2, label: 'OCR Scan' },
                { num: 3, label: 'AI Structuring' },
                { num: 4, label: 'Database' },
              ].map((step) => (
                <div key={step.num} className="text-center space-y-1">
                  <div
                    className={`h-2 rounded-full transition-colors duration-300 ${currentStep >= step.num ? 'bg-indigo-500' : 'bg-slate-800'}`}
                  />
                  <span
                    className={`text-[10px] block font-medium ${currentStep >= step.num ? 'text-indigo-400' : 'text-slate-600'}`}
                  >
                    {step.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 font-mono text-[11px] text-indigo-300 space-y-1 h-36 overflow-y-auto">
              {pipelineLogs.map((log, idx) => (
                <div
                  key={idx}
                  className={
                    log.startsWith('✓')
                      ? 'text-emerald-400'
                      : log.startsWith('❌')
                        ? 'text-red-400'
                        : ''
                  }
                >
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div
            className={`lg:col-span-2 border cursor-pointer hover:border-indigo-500/50 rounded-2xl p-6 transition-all ${theme === 'dark' ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-white'}`}
          >
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${
                dragActive
                  ? 'border-indigo-500 bg-indigo-500/10 shadow-inner'
                  : theme === 'dark'
                    ? 'border-slate-700 bg-slate-950/20'
                    : 'border-slate-300 bg-slate-50'
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*,application/pdf"
                onChange={handleFileChange}
              />

              {previewUrl ? (
                <div className="space-y-4 max-w-sm mx-auto" onClick={(e) => e.stopPropagation()}>
                  <div className="relative rounded-lg overflow-hidden border border-slate-800 bg-slate-950 max-h-48 flex justify-center items-center">
                    <img src={previewUrl} alt="Preview" className="max-h-48 object-contain" />
                    <button
                      onClick={removeFile}
                      className="absolute top-2 right-2 p-1.5 bg-slate-950/80 rounded-full text-slate-400 hover:text-white border border-slate-800"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div>
                    <p className="font-semibold text-sm truncate">{file?.name}</p>
                    <p className="text-xs text-slate-500">
                      {(file!.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <button
                    className="w-full py-2.5 px-4 bg-gradient-to-r from-indigo-600 to-indigo-400 text-white font-semibold rounded-xl text-sm shadow-lg shadow-indigo-600/15"
                    onClick={triggerAnalysis}
                  >
                    ⚡ Execute AI Analysis Pipeline
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-indigo-500/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto text-indigo-400">
                    <UploadIcon className="h-8 w-8 animate-bounce" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold">Drop receipt image here, or browse</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Supports PNG, JPG, WEBP, or PDF up to 10MB
                    </p>
                  </div>
                  <button className="py-2 px-4 rounded-xl text-sm font-semibold border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/10">
                    Choose File
                  </button>
                </div>
              )}
            </div>
          </div>

          <div
            className={`border rounded-2xl p-6 h-fit ${theme === 'dark' ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-white'}`}
          >
            <div className="space-y-2 mb-4">
              <h4 className="font-bold text-sm flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-400" />
                Try Demo Receipts
              </h4>
              <p className="text-xs text-slate-500">
                Select a scenario to explore the pipeline immediately.
              </p>
            </div>

            <div className="space-y-2">
              {[
                {
                  name: 'Balanced_Staples_Receipt.png',
                  title: 'Staples Grocery',
                  sub: 'Dairy, Fruits, Bakery Mix',
                },
                {
                  name: 'Healthy_Green_Diet_Receipt.png',
                  title: 'Healthy Organic',
                  sub: 'Spinach, Yogurt, Quinoa',
                },
                {
                  name: 'Weekend_Party_Spend_Receipt.png',
                  title: 'Weekend Party Spend',
                  sub: 'Cheese, Beers, Soda Cans',
                },
              ].map((demo) => (
                <button
                  key={demo.name}
                  className="w-full text-left p-3 rounded-xl border border-slate-800 hover:border-emerald-500 flex justify-between items-center group transition-colors"
                  onClick={() => triggerDemo(demo.name)}
                >
                  <span className="flex flex-col">
                    <span className="text-xs font-semibold">{demo.title}</span>
                    <span className="text-[10px] text-slate-500 mt-0.5">{demo.sub}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Upload;
