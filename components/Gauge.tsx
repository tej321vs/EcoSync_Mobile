
import React from 'react';

interface GaugeProps {
  label: string;
  value: number;
  unit: string;
  max: number;
  threshold: number;
  color: string;
}

export const Gauge: React.FC<GaugeProps> = ({ label, value, unit, max, threshold, color }) => {
  const percentage = Math.min((value / max) * 100, 100);
  const isAlert = value >= threshold;

  return (
    <div className={`p-4 rounded-xl border-2 transition-all duration-300 ${isAlert ? 'border-red-500 bg-red-50' : 'border-slate-200 bg-white'}`}>
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{label}</span>
        {isAlert && <span className="animate-pulse text-red-600 font-bold text-xs">ALERT</span>}
      </div>
      <div className="flex items-end gap-2">
        <span className="text-3xl font-bold text-slate-800 tracking-tight">{value}</span>
        <span className="text-slate-400 font-medium mb-1">{unit}</span>
      </div>
      <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
        <div 
          className={`h-full transition-all duration-500 rounded-full ${isAlert ? 'bg-red-500' : color}`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-[10px] text-slate-400">0</span>
        <span className="text-[10px] text-slate-400">THR: {threshold}</span>
        <span className="text-[10px] text-slate-400">{max}</span>
      </div>
    </div>
  );
};
