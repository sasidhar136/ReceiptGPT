import React, { useState } from 'react';
import { FileText, Trash2 } from 'lucide-react';
import { deleteReceiptRecord } from '../services/receiptService';
import { ReceiptAnalysis } from '../types/receipt';

interface HistoryProps {
  history: ReceiptAnalysis[];
  onSelectReceipt: (receipt: ReceiptAnalysis) => void;
  onRefreshHistory: () => Promise<void>;
  theme: 'light' | 'dark';
}

export const History: React.FC<HistoryProps> = ({
  history,
  onSelectReceipt,
  onRefreshHistory,
  theme,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this receipt record?')) return;

    try {
      await deleteReceiptRecord(id);
      await onRefreshHistory();
    } catch (err) {
      console.error('Failed to delete record:', err);
    }
  };

  const filteredHistory = history.filter((r) => {
    const query = searchQuery.toLowerCase();
    return r.store.toLowerCase().includes(query) || r.date.includes(query);
  });

  return (
    <div
      className={`border rounded-2xl p-6 ${theme === 'dark' ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-white'}`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h4 className="text-sm font-bold">Historical Scanned Receipts</h4>
          <p className="text-xs text-slate-500 mt-1">
            Review, examine, or remove past scanned logs stored inside the system.
          </p>
        </div>

        <div className="relative w-full md:w-64">
          <input
            type="text"
            placeholder="Search merchant or date..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full text-xs rounded-lg px-3 py-2 border outline-none transition-colors ${
              theme === 'dark'
                ? 'bg-slate-950 border-slate-800 text-slate-100 focus:border-indigo-500'
                : 'bg-white border-slate-200 text-slate-900 focus:border-indigo-500'
            }`}
          />
        </div>
      </div>

      {filteredHistory.length === 0 ? (
        <div className="text-center py-12 text-slate-500 text-xs">
          No receipt records found matching the criteria.
        </div>
      ) : (
        <div className="space-y-2">
          {filteredHistory.map((receipt) => (
            <div
              key={receipt.id}
              onClick={() => onSelectReceipt(receipt)}
              className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer hover:border-indigo-500/50 transition-all ${
                theme === 'dark'
                  ? 'border-slate-800/80 bg-slate-950/20 hover:bg-slate-900/30'
                  : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="p-2.5 bg-indigo-500/10 rounded-lg text-indigo-400">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-indigo-400">{receipt.store}</h5>
                  <div className="flex items-center gap-2 text-[10px] text-slate-500 mt-1">
                    <span>{receipt.date}</span>
                    <span>•</span>
                    <span>{receipt.items.length} items</span>
                    {receipt.isDemo && (
                      <>
                        <span>•</span>
                        <span className="text-[8px] px-1 py-0 uppercase bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded">
                          Demo
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-xs font-black text-emerald-400">₹{receipt.total}</span>

                <button
                  className="p-2 rounded-full text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  onClick={(e) => handleDelete(receipt.id, e)}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
