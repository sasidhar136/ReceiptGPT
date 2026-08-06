import React from 'react';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, Shield } from 'lucide-react';

/**
 * Login component displaying auth splash page.
 */
export const Login: React.FC = () => {
  const { login } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-md w-full p-8 rounded-2xl bg-slate-900/50 border border-slate-800 backdrop-blur-md shadow-2xl space-y-8 text-center">
        <div className="flex flex-col items-center gap-3">
          <div className="p-3 bg-gradient-to-tr from-indigo-600 to-indigo-400 rounded-2xl text-white shadow-xl shadow-indigo-600/20">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <div>
            <h1 className="font-extrabold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-300">
              ReceiptGPT
            </h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
              AI Purchase Analytics
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold">Welcome to Sandbox Console</h2>
          <p className="text-sm text-slate-400">
            Sign in via the mock developer sandbox to scan receipts, parse nutritional balances, and
            explore expense analytics.
          </p>
        </div>

        <button
          onClick={login}
          className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/15 hover:shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
        >
          <Shield className="h-4 w-4" />
          Authenticate Developer Session
        </button>
      </div>
    </div>
  );
};

export default Login;
