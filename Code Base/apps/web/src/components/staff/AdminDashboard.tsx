import React from 'react';
import { LayoutDashboard, Users, Clock, AlertTriangle, TrendingUp, MapPin, Activity, ShieldCheck } from 'lucide-react';

/**
 * Hospital Administration & Disease Surveillance Dashboard (Screen 23)
 * 
 * Public Health Epidemiological Core:
 * Beyond individual triage, AcuMed aggregates anonymized chief complaint data in real-time.
 * 
 * Capabilities:
 * 1. Live footfall telemetry across 4 triage tiers.
 * 2. SLA compliance metrics (e.g. % of RED tier cases seen within < 10 minutes).
 * 3. Syndromic surveillance outbreak detection: Automatically alerts the CDMO when
 *    unusual clusters of watery diarrhea, high fever, or snakebite occur in specific blocks.
 */
export const AdminDashboard: React.FC = () => {
  const metrics = [
    { label: 'Total OPD Footfall Today', value: '1,428', change: '+12% vs last week', icon: Users, color: 'text-teal-400' },
    { label: 'Avg Emergency Wait Time', value: '2.1 min', change: '99.4% within SLA', icon: Clock, color: 'text-red-400' },
    { label: 'AI Triage Concordance', value: '94.8%', change: 'Validated by attending staff', icon: ShieldCheck, color: 'text-emerald-400' },
    { label: 'Active Clinical Alerts', value: '3 Stat', change: '1 ACS, 2 Respiratory', icon: AlertTriangle, color: 'text-amber-400' },
  ];

  const tierStats = [
    { tier: 'RED (Immediate)', count: 18, avgWait: '1.8 min', slaTarget: '< 10 min', pct: 98, color: 'bg-red-500' },
    { tier: 'ORANGE (Very Urgent)', count: 84, avgWait: '8.4 min', slaTarget: '< 30 min', pct: 95, color: 'bg-orange-500' },
    { tier: 'YELLOW (Urgent)', count: 412, avgWait: '24.2 min', slaTarget: '< 60 min', pct: 92, color: 'bg-amber-500' },
    { tier: 'GREEN (Standard)', count: 914, avgWait: '42.0 min', slaTarget: '< 120 min', pct: 96, color: 'bg-emerald-500' },
  ];

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6 select-none">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <LayoutDashboard className="text-teal-400" size={24} />
            <h1 className="text-2xl font-heading font-extrabold text-white">
              Hospital Executive & Public Health Surveillance
            </h1>
          </div>
          <p className="text-xs text-neutral-400 mt-0.5">
            District Hospital Kendrapara • Chief District Medical Officer (CDMO) Console
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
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
              className="p-5 rounded-3xl bg-neutral-900/90 border border-neutral-800 space-y-2 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-neutral-400 font-medium">{m.label}</span>
                <Icon size={18} className={m.color} />
              </div>
              <div className="text-3xl font-heading font-black text-white">
                {m.value}
              </div>
              <p className="text-[11px] text-teal-400 font-mono">
                {m.change}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Triage SLA Compliance Performance */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-neutral-900/90 border border-neutral-800 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-heading font-bold text-white uppercase tracking-wider">
              Triage Tier Wait-Time SLA Compliance
            </h3>
            <span className="text-xs text-neutral-400 font-mono">Benchmark: MTS 2026</span>
          </div>

          <div className="space-y-4">
            {tierStats.map((stat, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-white">{stat.tier}</span>
                  <span className="text-neutral-400 font-mono">
                    {stat.count} Patients • Avg Wait: <strong className="text-white">{stat.avgWait}</strong> ({stat.slaTarget})
                  </span>
                </div>
                <div className="w-full bg-neutral-800 h-2.5 rounded-full overflow-hidden">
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
        <div className="p-6 rounded-3xl bg-amber-500/10 border border-amber-500/30 space-y-4">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
            <AlertTriangle size={18} />
            <span>Syndromic Outbreak Alert</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-1.5 text-xs text-neutral-300">
            <div className="flex items-center justify-between text-amber-400 font-bold">
              <span className="flex items-center gap-1">
                <MapPin size={13} /> Marshaghai Block
              </span>
              <span>+340% Spike</span>
            </div>
            <p className="leading-relaxed">
              <strong>Cluster:</strong> 42 cases of acute watery diarrhea and vomiting reported in the last 18 hours.
            </p>
            <p className="text-[11px] text-neutral-400">
              Correlated with recent floodwater contamination along Luna river basin.
            </p>
          </div>

          <button
            type="button"
            onClick={() => alert('Dispatched Integrated Disease Surveillance Programme (IDSP) Rapid Response Team to Marshaghai block.')}
            className="w-full py-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold transition-colors"
          >
            Dispatch IDSP Rapid Response Team &rarr;
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
