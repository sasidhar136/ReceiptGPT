import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  ShoppingBag,
  Sun,
  Moon,
  Upload as UploadIcon,
  BarChart2,
  Calendar,
  LogOut,
} from 'lucide-react';
import Upload from './Upload';
import Dashboard from './Dashboard';
import History from './History';
import { fetchReceiptsHistory } from '../services/receiptService';
import { ReceiptAnalysis } from '../types/receipt';

/**
 * Main Layout wrapper holding the theme, navigation tabs, and profile headers.
 */
export const Home: React.FC = () => {
  const { user, logout } = useAuth();
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [activeTab, setActiveTab] = useState<string>('upload');
  const [activeAnalysis, setActiveAnalysis] = useState<ReceiptAnalysis | null>(null);
  const [history, setHistory] = useState<ReceiptAnalysis[]>([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const list = await fetchReceiptsHistory();
      setHistory(list);
      if (list.length > 0 && !activeAnalysis) {
        setActiveAnalysis(list[0]);
      }
    } catch (err) {
      console.error('Failed to load history:', err);
    }
  };

  const handleAnalysisComplete = async (analysis: ReceiptAnalysis) => {
    setActiveAnalysis(analysis);
    await loadHistory();
    setActiveTab('dashboard');
  };

  const handleSelectReceipt = (receipt: ReceiptAnalysis) => {
    setActiveAnalysis(receipt);
    setActiveTab('dashboard');
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}
    >
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* HEADER */}
      <header
        className={`border-b sticky top-0 z-40 backdrop-blur-md ${theme === 'dark' ? 'border-slate-800/80 bg-slate-950/80' : 'border-slate-200/80 bg-white/80'}`}
      >
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-indigo-600 to-indigo-400 rounded-lg text-white shadow-md shadow-indigo-600/20">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-400">
                ReceiptGPT
              </h1>
              <p className="text-[10px] text-slate-500 font-medium tracking-widest uppercase">
                Enterprise AI Analytics
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-xs text-slate-500 hidden sm:block">
              Signed in as: <strong className="text-indigo-400">{user?.name}</strong>
            </div>

            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={`p-2 rounded-full ${theme === 'dark' ? 'hover:bg-slate-900 text-yellow-400' : 'hover:bg-slate-100 text-indigo-600'}`}
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            <button
              onClick={logout}
              className="p-2 rounded-full hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition-colors"
              title="Sign Out"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/10 pb-4">
            {/* TABS SELECTOR */}
            <div className="flex bg-slate-900/50 p-1 rounded-xl border border-slate-850 w-fit">
              <button
                onClick={() => setActiveTab('upload')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'upload'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <UploadIcon className="h-3.5 w-3.5" />
                Upload Receipt
              </button>
              <button
                onClick={() => setActiveTab('dashboard')}
                disabled={!activeAnalysis}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  !activeAnalysis ? 'opacity-40 cursor-not-allowed' : ''
                } ${
                  activeTab === 'dashboard'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BarChart2 className="h-3.5 w-3.5" />
                Dashboard Analytics
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'history'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Calendar className="h-3.5 w-3.5" />
                Purchase History ({history.length})
              </button>
            </div>

            {activeTab === 'dashboard' && activeAnalysis && (
              <div className="text-xs text-slate-500">
                Viewing analysis for:{' '}
                <strong className="text-indigo-400">{activeAnalysis.store}</strong> (
                {activeAnalysis.date})
              </div>
            )}
          </div>

          {/* RENDERING ACTIVE TAB PAGE */}
          <div className="outline-none">
            {activeTab === 'upload' && (
              <Upload onAnalysisComplete={handleAnalysisComplete} theme={theme} />
            )}
            {activeTab === 'dashboard' && activeAnalysis && (
              <Dashboard activeAnalysis={activeAnalysis} theme={theme} />
            )}
            {activeTab === 'history' && (
              <History
                history={history}
                onSelectReceipt={handleSelectReceipt}
                onRefreshHistory={loadHistory}
                theme={theme}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;
