
import React, { useState, useEffect, useCallback } from 'react';
import { TelemetryData, SafetyStatus } from './types';
import { generateShiftReport } from './services/geminiService';
import { Gauge } from './components/Gauge';
import { ReportView } from './components/ReportView';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const App: React.FC = () => {
  // Telemetry state
  const [telemetry, setTelemetry] = useState<TelemetryData>({
    heartRate: 72,
    machineTemp: 45,
    energyConsumption: 24,
    timestamp: new Date().toLocaleTimeString(),
  });

  const [history, setHistory] = useState<TelemetryData[]>([]);
  const [report, setReport] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [isSimulating, setIsSimulating] = useState<boolean>(true);

  // Simulation logic
  useEffect(() => {
    let interval: any;
    if (isSimulating) {
      interval = setInterval(() => {
        setTelemetry(prev => {
          // Add some randomness but keep it within realistic bounds unless manual override
          const hrDelta = Math.floor(Math.random() * 5) - 2;
          const tempDelta = Math.random() * 2 - 0.5;
          const energyDelta = Math.random() * 1.5;

          const newData = {
            heartRate: Math.max(60, Math.min(prev.heartRate + hrDelta, 140)),
            machineTemp: Math.max(20, Math.min(prev.machineTemp + tempDelta, 100)),
            energyConsumption: Number((prev.energyConsumption + energyDelta).toFixed(2)),
            timestamp: new Date().toLocaleTimeString(),
          };
          
          setHistory(h => [...h.slice(-19), newData]);
          return newData;
        });
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isSimulating]);

  const handleGenerateReport = async () => {
    setLoading(true);
    const result = await generateShiftReport(telemetry);
    setReport(result);
    setLoading(false);
  };

  const updateTelemetry = (key: keyof TelemetryData, value: number) => {
    setTelemetry(prev => ({ ...prev, [key]: value }));
  };

  const getSafetyClass = () => {
    if (telemetry.heartRate > 110 || telemetry.machineTemp > 85) return 'bg-red-600';
    if (telemetry.heartRate > 100 || telemetry.machineTemp > 75) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-900 text-white rounded-lg flex items-center justify-center font-bold text-xl">ES</div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-none">EcoSync OS</h1>
            <p className="text-xs text-slate-500 font-medium">Human-Centric Factory Interface</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className={`px-4 py-1.5 rounded-full flex items-center gap-2 transition-colors duration-300 ${getSafetyClass()} text-white text-xs font-bold uppercase tracking-wider`}>
            <i className={`fas ${telemetry.heartRate > 110 || telemetry.machineTemp > 85 ? 'fa-triangle-exclamation animate-pulse' : 'fa-check-circle'}`}></i>
            System Status: {telemetry.heartRate > 110 || telemetry.machineTemp > 85 ? 'Critical Alert' : 'Normal'}
          </div>
          <button 
            onClick={() => setIsSimulating(!isSimulating)}
            className={`p-2 rounded-lg border text-sm transition-all ${isSimulating ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-slate-100 border-slate-200 text-slate-600'}`}
          >
            <i className={`fas ${isSimulating ? 'fa-pause' : 'fa-play'} mr-2`}></i>
            {isSimulating ? 'Live Feed' : 'Paused'}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Telemetry & Controls */}
        <div className="lg:col-span-4 space-y-6">
          <section className="space-y-4">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest px-1">Vital Sensors</h3>
            <Gauge 
              label="Operator Heart Rate" 
              value={telemetry.heartRate} 
              unit="BPM" 
              max={160} 
              threshold={110} 
              color="bg-rose-500" 
            />
            <Gauge 
              label="Machine Temperature" 
              value={Number(telemetry.machineTemp.toFixed(1))} 
              unit="°C" 
              max={120} 
              threshold={85} 
              color="bg-orange-500" 
            />
            <Gauge 
              label="Energy Consumption" 
              value={telemetry.energyConsumption} 
              unit="kWh" 
              max={100} 
              threshold={50} 
              color="bg-cyan-500" 
            />
          </section>

          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Simulation Controls</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Override Heart Rate: {telemetry.heartRate} bpm</label>
                <input 
                  type="range" min="60" max="140" step="1" 
                  value={telemetry.heartRate} 
                  onChange={(e) => updateTelemetry('heartRate', Number(e.target.value))}
                  className="w-full accent-rose-500 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Override Machine Temp: {telemetry.machineTemp.toFixed(1)} °C</label>
                <input 
                  type="range" min="20" max="100" step="0.5" 
                  value={telemetry.machineTemp} 
                  onChange={(e) => updateTelemetry('machineTemp', Number(e.target.value))}
                  className="w-full accent-orange-500 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                />
              </div>
              <button 
                onClick={handleGenerateReport}
                disabled={loading}
                className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <i className="fas fa-circle-notch fa-spin"></i>
                ) : (
                  <i className="fas fa-bolt-lightning text-emerald-400"></i>
                )}
                Generate AI Shift Report
              </button>
            </div>
          </section>

          <section className="bg-emerald-900 p-6 rounded-2xl text-white shadow-lg shadow-emerald-200">
            <h4 className="font-bold flex items-center gap-2 mb-2">
              <i className="fas fa-leaf"></i>
              EcoSync Mission
            </h4>
            <p className="text-sm text-emerald-100 leading-relaxed opacity-90">
              By prioritizing human dignity and safety, we optimize industrial efficiency without compromising the wellbeing of our workforce.
            </p>
          </section>
        </div>

        {/* Right Column: AI Insights & History */}
        <div className="lg:col-span-8 space-y-6">
          {/* Historical Trends */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-64">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Telemetry Trends</h3>
              <div className="flex gap-4 text-[10px] font-bold">
                <span className="flex items-center gap-1.5 text-rose-500"><div className="w-2 h-2 rounded-full bg-rose-500"></div> HR</span>
                <span className="flex items-center gap-1.5 text-orange-500"><div className="w-2 h-2 rounded-full bg-orange-500"></div> TEMP</span>
                <span className="flex items-center gap-1.5 text-cyan-500"><div className="w-2 h-2 rounded-full bg-cyan-500"></div> ENERGY</span>
              </div>
            </div>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="timestamp" hide />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                  />
                  <Line type="monotone" dataKey="heartRate" stroke="#f43f5e" strokeWidth={3} dot={false} />
                  <Line type="monotone" dataKey="machineTemp" stroke="#f97316" strokeWidth={3} dot={false} />
                  <Line type="monotone" dataKey="energyConsumption" stroke="#06b6d4" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Report View */}
          <ReportView report={report} loading={loading} />
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 p-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-400 text-xs">
            &copy; 2025 EcoSync Factory Systems. All neural links active.
          </p>
          <div className="flex gap-6 text-slate-400 text-xs font-semibold uppercase tracking-widest">
            <span className="flex items-center gap-2">
              <i className="fas fa-shield-halved text-emerald-500"></i>
              Secure Interface
            </span>
            <span className="flex items-center gap-2">
              <i className="fas fa-microchip text-blue-500"></i>
              Gemini 3 Pro Powered
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
