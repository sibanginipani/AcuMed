import React from 'react';
import { LayoutDashboard, Users, Clock, AlertTriangle, MapPin, ShieldCheck } from 'lucide-react';

/**
 * Hospital Administration & Disease Surveillance Dashboard (Screen 23)
 * 
 * Public Health Epidemiological Core:
 * Aggregates anonymized chief complaint data in real-time.
 * 1. Live footfall telemetry across 4 triage tiers.
 * 2. SLA compliance metrics.
 * 3. Syndromic surveillance outbreak detection.
 */
export const AdminDashboard: React.FC = () => {
  const metrics = [
    { label: 'Total OPD Footfall Today', value: '1,428', change: '+12% vs last week', icon: Users, color: 'text-teal-700' },
    { label: 'Avg Emergency Wait Time', value: '2.1 min', change: '99.4% within SLA', icon: Clock, color: 'text-red-600' },
    { label: 'AI Triage Concordance', value: '94.8%', change: 'Validated by attending staff', icon: ShieldCheck, color: 'text-emerald-700' },
    { label: 'Active Clinical Alerts', value: '3 Stat', change: '1 ACS, 2 Respiratory', icon: AlertTriangle, color: 'text-amber-700' },
  ];

  const tierStats = [
    { tier: 'RED (Immediate)', count: 18, avgWait: '1.8 min', slaTarget: '< 10 min', pct: 98, color: 'bg-red-600' },
    { tier: 'ORANGE (Very Urgent)', count: 84, avgWait: '8.4 min', slaTarget: '< 30 min', pct: 95, color: 'bg-orange-500' },
    { tier: 'YELLOW (Urgent)', count: 412, avgWait: '24.2 min', slaTarget: '< 60 min', pct: 92, color: 'bg-amber-500' },
    { tier: 'GREEN (Standard)', count: 914, avgWait: '42.0 min', slaTarget: '< 120 min', pct: 96, color: 'bg-emerald-600' },
  ];

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 select-none">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <LayoutDashboard className="text-teal-700" size={26} />
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Hospital Executive & Public Health Surveillance
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
            District Hospital Kendrapara • Chief District Medical Officer (CDMO) Console
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200 shadow-xs">
          <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
          <span>Real-time OPD Telemetry</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, i) => {
          const Icon = m.icon;
          return (
            <div
              key={i}
              className="p-5 rounded-3xl bg-white border border-slate-200 space-y-2 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 font-bold">{m.label}</span>
                <Icon size={20} className={m.color} />
              </div>
              <div className="text-3xl font-black text-slate-900">
                {m.value}
              </div>
              <p className="text-xs text-teal-800 font-semibold">
                {m.change}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Triage SLA Compliance Performance */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white border border-slate-200 space-y-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Triage Tier Wait-Time SLA Compliance
            </h3>
            <span className="text-xs text-slate-500 font-mono font-medium">Benchmark: MTS 2026</span>
          </div>

          <div className="space-y-4">
            {tierStats.map((stat, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-slate-800">{stat.tier}</span>
                  <span className="text-slate-500 font-mono">
                    {stat.count} Patients • Avg Wait: <strong className="text-slate-900">{stat.avgWait}</strong> ({stat.slaTarget})
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`${stat.color} h-full rounded-full transition-all duration-500`}
                    style={{ width: `${stat.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Syndromic Outbreak Surveillance Alert */}
        <div className="p-6 rounded-3xl bg-amber-50 border border-amber-300 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 text-amber-950 font-bold text-sm">
            <AlertTriangle size={20} className="text-amber-700" />
            <span>Syndromic Outbreak Alert</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-amber-200 space-y-2 text-xs text-slate-700">
            <div className="flex items-center justify-between text-amber-900 font-bold text-sm">
              <span className="flex items-center gap-1.5">
                <MapPin size={16} className="text-amber-700" /> Marshaghai Block
              </span>
              <span className="bg-amber-100 px-2 py-0.5 rounded-md border border-amber-300">+340% Spike</span>
            </div>
            <p className="leading-relaxed">
              <strong className="text-slate-900">Cluster:</strong> 42 cases of acute watery diarrhea and vomiting reported in the last 18 hours.
            </p>
            <p className="text-xs text-slate-500">
              Correlated with recent floodwater contamination along Luna river basin.
            </p>
          </div>

          <button
            type="button"
            onClick={() => alert('Dispatched Integrated Disease Surveillance Programme (IDSP) Rapid Response Team to Marshaghai block.')}
            className="w-full py-3 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-sm active:scale-[0.99]"
          >
            Dispatch IDSP Rapid Response Team &rarr;
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
