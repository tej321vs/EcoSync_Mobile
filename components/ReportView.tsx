
import React from 'react';

interface ReportViewProps {
  report: string;
  loading: boolean;
}

export const ReportView: React.FC<ReportViewProps> = ({ report, loading }) => {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 bg-slate-100 rounded-xl animate-pulse">
        <i className="fas fa-sync-alt fa-spin text-emerald-500 text-3xl mb-4"></i>
        <p className="text-slate-500 font-medium">Syncing with EcoSync OS...</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="flex flex-col items-center justify-center h-64 bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl">
        <i className="fas fa-file-contract text-slate-300 text-4xl mb-3"></i>
        <p className="text-slate-400">No shift report generated. Click 'Generate Report' to analyze telemetry.</p>
      </div>
    );
  }

  // Basic markdown-to-html transformation (simplified for this exercise)
  const formatReport = (text: string) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold mt-4 mb-2 text-slate-800">{line.slice(2)}</h1>;
      if (line.startsWith('## ')) return <h2 key={i} className="text-xl font-semibold mt-4 mb-2 text-emerald-700">{line.slice(3)}</h2>;
      if (line.startsWith('### ')) return <h3 key={i} className="text-lg font-medium mt-3 mb-1 text-slate-700">{line.slice(4)}</h3>;
      if (line.startsWith('- ')) return <li key={i} className="ml-4 list-disc text-slate-600 mb-1">{line.slice(2)}</li>;
      if (line.startsWith('```json')) return null; // We'll handle JSON block separately or hide it
      if (line.trim() === '```') return null;
      return <p key={i} className="text-slate-600 mb-2 leading-relaxed">{line}</p>;
    });
  };

  // Extract JSON for the "System Log" view
  const jsonMatch = report.match(/```json([\s\S]*?)```/);
  const jsonContent = jsonMatch ? jsonMatch[1].trim() : null;
  const cleanReport = report.replace(/```json[\s\S]*?```/, '').trim();

  return (
    <div className="space-y-6">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 mb-6 border-b border-slate-50 pb-4">
          <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center">
            <i className="fas fa-clipboard-check"></i>
          </div>
          <h2 className="text-xl font-bold text-slate-800">Operational Shift Report</h2>
        </div>
        <div className="prose max-w-none">
          {formatReport(cleanReport)}
        </div>
      </div>

      {jsonContent && (
        <div className="bg-slate-900 rounded-2xl p-6 overflow-hidden">
          <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">System Database Log</span>
            <span className="text-[10px] text-emerald-500 mono bg-emerald-500/10 px-2 py-0.5 rounded">AUTO_SYNCED</span>
          </div>
          <pre className="text-emerald-400 text-sm mono overflow-x-auto">
            {jsonContent}
          </pre>
        </div>
      )}
    </div>
  );
};
