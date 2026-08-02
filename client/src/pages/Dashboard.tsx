import React, { useState, useEffect } from 'react';
import {
  PieChart as PieIcon,
  BarChart2,
  Apple,
  Lightbulb,
  TrendingUp,
  Activity,
  AlertTriangle,
} from 'lucide-react';
import {
  PieChart as RechartsChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ReceiptAnalysis } from '../types/receipt';

const CHART_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

interface DashboardProps {
  activeAnalysis: ReceiptAnalysis;
  theme: 'light' | 'dark';
}

export const Dashboard: React.FC<DashboardProps> = ({ activeAnalysis, theme }) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <div className="space-y-6">
      {/* Sandbox Warning */}
      {activeAnalysis.isDemo && (
        <div
          className={`p-4 rounded-xl border flex gap-3 items-center ${theme === 'dark' ? 'bg-amber-500/5 border-amber-500/30 text-amber-300' : 'bg-amber-50 border-amber-200 text-amber-800'}`}
        >
          <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0" />
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider">Demo Sandbox Mode Active</h5>
            <p className="text-xs mt-0.5">
              Gemini keys are omitted. Showing realistic receipt details generated on upload
              signature.
            </p>
          </div>
        </div>
      )}

      {/* METRICS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Merchant', val: activeAnalysis.store, color: 'text-indigo-400' },
          { label: 'Purchase Date', val: activeAnalysis.date, color: '' },
          { label: 'Grand Total', val: `₹${activeAnalysis.total}`, color: 'text-emerald-400' },
          {
            label: 'Est. Savings',
            val: `₹${activeAnalysis.items.reduce((sum, item) => sum + (item.potentialSavings || 0), 0)}`,
            color: 'text-indigo-400',
          },
        ].map((met, idx) => (
          <div
            key={idx}
            className={`p-5 rounded-2xl border ${theme === 'dark' ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-white'}`}
          >
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              {met.label}
            </p>
            <h4 className={`text-lg font-black mt-1 ${met.color}`}>{met.val}</h4>
          </div>
        ))}
      </div>

      {/* CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div
          className={`p-6 rounded-2xl border ${theme === 'dark' ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-white'}`}
        >
          <h4 className="text-sm font-bold flex items-center gap-2 mb-4">
            <PieIcon className="h-4 w-4 text-indigo-400" />
            Spending Share
          </h4>
          <div className="h-72">
            {isMounted && activeAnalysis.spendingBreakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RechartsChart>
                  <Pie
                    data={activeAnalysis.spendingBreakdown}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ category, percentage }) => `${category} (${percentage}%)`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="amount"
                  >
                    {activeAnalysis.spendingBreakdown.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`₹${value}`, 'Amount']} />
                </RechartsChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500 text-xs">
                Loading Charts...
              </div>
            )}
          </div>
        </div>

        <div
          className={`p-6 rounded-2xl border ${theme === 'dark' ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-white'}`}
        >
          <h4 className="text-sm font-bold flex items-center gap-2 mb-4">
            <BarChart2 className="h-4 w-4 text-indigo-400" />
            Expense Categories
          </h4>
          <div className="h-72">
            {isMounted && activeAnalysis.spendingBreakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activeAnalysis.spendingBreakdown}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={theme === 'dark' ? '#1e293b' : '#e2e8f0'}
                  />
                  <XAxis
                    dataKey="category"
                    stroke={theme === 'dark' ? '#94a3b8' : '#475569'}
                    fontSize={11}
                  />
                  <YAxis stroke={theme === 'dark' ? '#94a3b8' : '#475569'} fontSize={11} />
                  <Tooltip formatter={(value) => [`₹${value}`, 'Amount']} />
                  <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]}>
                    {activeAnalysis.spendingBreakdown.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500 text-xs">
                Loading Charts...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ITEMS & NUTRITION ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div
          className={`lg:col-span-2 border rounded-2xl p-6 ${theme === 'dark' ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-white'}`}
        >
          <h4 className="text-sm font-bold mb-4">Purchased Items</h4>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-800/10">
              <thead>
                <tr className="text-left text-xs text-slate-500 font-semibold">
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Category</th>
                  <th className="pb-3 text-right">Potential Savings</th>
                  <th className="pb-3 text-right">Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/10 text-sm">
                {activeAnalysis.items.map((item, idx) => (
                  <tr key={idx} className="group hover:bg-slate-500/5 transition-colors">
                    <td className="py-3 font-medium">{item.name}</td>
                    <td className="py-3">
                      <span className="text-[10px] tracking-wide uppercase px-2 py-0.5 rounded-full font-semibold bg-slate-500/10 border border-slate-500/20">
                        {item.category}
                      </span>
                    </td>
                    <td className="py-3 text-right text-indigo-400">
                      {item.potentialSavings > 0 ? `₹${item.potentialSavings}` : '—'}
                    </td>
                    <td className="py-3 text-right font-semibold">₹{item.price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div
          className={`border rounded-2xl p-6 ${theme === 'dark' ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-white'}`}
        >
          <h4 className="text-sm font-bold flex items-center gap-2 mb-4">
            <Apple className="h-4 w-4 text-emerald-400" />
            Basket Nutrition
          </h4>
          <div className="space-y-4">
            {activeAnalysis.nutritionData.map((nutrient, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold">{nutrient.name}</span>
                  <span className="text-slate-500">
                    {nutrient.amount}
                    {nutrient.unit} / {nutrient.recommendation}
                    {nutrient.unit}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        nutrient.status === 'high'
                          ? 'bg-red-500'
                          : nutrient.status === 'low'
                            ? 'bg-yellow-500'
                            : 'bg-emerald-500'
                      }`}
                      style={{
                        width: `${Math.min((nutrient.amount / nutrient.recommendation) * 100, 100)}%`,
                      }}
                    />
                  </div>
                  <span
                    className={`text-[9px] px-1 py-0 rounded font-bold ${
                      nutrient.status === 'high'
                        ? 'bg-red-500/15 text-red-400'
                        : nutrient.status === 'low'
                          ? 'bg-yellow-500/15 text-yellow-400'
                          : 'bg-emerald-500/15 text-emerald-400'
                    }`}
                  >
                    {nutrient.status.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SUGGESTIONS & HABITS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div
          className={`border rounded-2xl p-6 ${theme === 'dark' ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-white'}`}
        >
          <h4 className="text-sm font-bold flex items-center gap-2 mb-4">
            <Lightbulb className="h-4 w-4 text-amber-400" />
            AI Optimization Insights
          </h4>
          <div className="space-y-4">
            <div className="space-y-2">
              <h5 className="text-xs text-slate-500 font-bold uppercase tracking-wider">
                Savings Recommendations
              </h5>
              <ul className="space-y-2">
                {activeAnalysis.smartSuggestions.map((sug, idx) => (
                  <li key={idx} className="text-xs flex gap-2 items-start text-slate-400">
                    <span className="text-indigo-400 font-bold">•</span>
                    <span>{sug}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-800/10">
              <h5 className="text-xs text-slate-500 font-bold uppercase tracking-wider">
                Nutritional Adjustments
              </h5>
              <ul className="space-y-2">
                {activeAnalysis.nutritionInsights.map((ins, idx) => (
                  <li key={idx} className="text-xs flex gap-2 items-start text-slate-400">
                    <span className="text-emerald-400 font-bold">•</span>
                    <span>{ins}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div
          className={`border rounded-2xl p-6 ${theme === 'dark' ? 'border-slate-800 bg-slate-900/40' : 'border-slate-200 bg-white'}`}
        >
          <h4 className="text-sm font-bold flex items-center gap-2 mb-4">
            <Activity className="h-4 w-4 text-purple-400" />
            AI Shopping Habits Analysis
          </h4>
          <div className="space-y-4">
            <p className="text-xs leading-relaxed text-slate-400">
              {activeAnalysis.shoppingHabitAnalysis}
            </p>

            <div className="p-4 rounded-lg bg-indigo-500/5 border border-indigo-500/10 flex gap-4 items-center">
              <div className="p-2 bg-indigo-500/10 rounded text-indigo-400">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <h6 className="text-xs font-semibold">Total Savings Potential</h6>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Optimizing staples could drop monthly grocery costs by 18%.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
