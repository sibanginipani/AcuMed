import React, { useState, useEffect } from 'react';
import { 
  Download, 
  ChevronDown, 
  Clock, 
  Users, 
  CheckCircle2, 
  ListOrdered, 
  Hourglass, 
  AlertTriangle, 
  ShieldAlert, 
  MapPin, 
  Activity, 
  RefreshCw, 
  Zap,
  ArrowUpRight
} from 'lucide-react';
import { 
  apiGetAdminFootfall, 
  apiGetOutbreakAlerts, 
  apiSimulateOutbreak, 
  apiResetOutbreak, 
  apiDownloadAnonymizedCsv,
  AdminFootfallResponse,
  OutbreakSurveillanceResponse
} from '../../lib/apiClient';

export const AdminDashboard: React.FC = () => {
  const [selectedShift, setSelectedShift] = useState('Morning shift');
  const [footfall, setFootfall] = useState<AdminFootfallResponse | null>(null);
  const [outbreak, setOutbreak] = useState<OutbreakSurveillanceResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [exporting, setExporting] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [fRes, oRes] = await Promise.all([
        apiGetAdminFootfall(),
        apiGetOutbreakAlerts()
      ]);
      if (fRes.data) setFootfall(fRes.data);
      if (oRes.data) setOutbreak(oRes.data);
    } catch (err) {
      console.warn('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleSimulateCluster = async () => {
    setSimulating(true);
    try {
      // Inject 5 cases of ADD in Marshaghai block (754213)
      await apiSimulateOutbreak('ADD', '754213', 5);
      await fetchDashboardData();
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setSimulating(false);
    }
  };

  const handleResetCluster = async () => {
    setSimulating(true);
    try {
      await apiResetOutbreak();
      await fetchDashboardData();
    } catch (err) {
      console.error('Reset error:', err);
    } finally {
      setSimulating(false);
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      await apiDownloadAnonymizedCsv();
    } catch (err) {
      alert('Could not download CSV export. Please ensure you are logged in as Admin or IT Compliance.');
    } finally {
      setExporting(false);
    }
  };

  const registeredCount = footfall?.summary.registered_today ?? 126;
  const seenCount = footfall?.summary.seen_by_care_team ?? 108;
  const waitingCount = footfall?.summary.currently_waiting ?? 6;
  const medianWait = footfall?.summary.median_wait_minutes ?? 18;

  const hourlyArrivals = footfall?.hourly_arrivals || [
    { time: '08:00', count: 18, height: '48%' },
    { time: '08:30', count: 34, height: '92%', isPeak: true },
    { time: '09:00', count: 28, height: '76%' },
    { time: '09:30', count: 24, height: '65%' },
    { time: '10:00', count: 14, height: '38%' },
    { time: '10:30', count: 8, height: '22%' },
  ];

  const redCount = footfall?.tiers.red.count ?? 1;
  const redWait = footfall?.tiers.red.mean_wait_min ?? 2;
  const orangeCount = footfall?.tiers.orange.count ?? 2;
  const orangeWait = footfall?.tiers.orange.mean_wait_min ?? 13;
  const yellowCount = footfall?.tiers.yellow.count ?? 2;
  const yellowWait = footfall?.tiers.yellow.mean_wait_min ?? 38;
  const greenCount = footfall?.tiers.green.count ?? 1;
  const greenWait = footfall?.tiers.green.mean_wait_min ?? 55;

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Page Title & Export Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black text-[#203B38] tracking-tight">
              Hospital Operations Cockpit
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
              Live Kendrapara DH
            </span>
          </div>
          <p className="text-sm text-[#657671] mt-1 font-medium">
            Daily OPD operations • Real-time triage queue depths • District syndromic surveillance
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={fetchDashboardData}
            disabled={loading}
            className="h-11 px-3.5 rounded-xl bg-white border border-[#DCE5DE] hover:bg-slate-50 text-[#203B38] font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs"
            title="Refresh metrics"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Sync</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={exporting}
            className="h-11 px-5 rounded-xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-sm shadow-sm flex items-center gap-2 transition-all"
          >
            <Download size={16} />
            <span>{exporting ? 'Exporting...' : 'Anonymised DPDP Export'}</span>
          </button>
        </div>
      </div>

      {/* Active Outbreak Siren Banner */}
      {outbreak?.has_active_outbreak && (
        <div className="p-4 sm:p-5 rounded-3xl bg-red-600 bg-gradient-to-r from-red-600 to-rose-700 text-white shadow-lg animate-pulse-subtle flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-red-500">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shrink-0">
              <ShieldAlert size={22} className="animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-white text-red-700 text-[10px] font-black tracking-wider uppercase">
                  Epidemic Surveillance Siren
                </span>
                <span className="text-xs font-semibold text-red-100">
                  {outbreak.critical_alerts_count} Critical • {outbreak.total_alerts_count} Active Clusters
                </span>
              </div>
              <p className="text-base font-extrabold mt-0.5">
                {outbreak.alerts[0]?.syndrome_name}: {outbreak.alerts[0]?.block_name} Block ({outbreak.alerts[0]?.case_count} cases)
              </p>
              <p className="text-xs text-red-100 mt-1 max-w-2xl leading-relaxed">
                <strong className="text-white">Action Protocol:</strong> {outbreak.alerts[0]?.action_plan}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <button
              type="button"
              onClick={handleResetCluster}
              disabled={simulating}
              className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs backdrop-blur-md transition-all border border-white/20"
            >
              Clear Alert
            </button>
          </div>
        </div>
      )}

      {/* Filter Chips Bar */}
      <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-[#203B38]">
        <button type="button" className="px-3.5 py-1.5 rounded-full bg-white border border-[#DCE5DE] flex items-center gap-1.5 hover:bg-slate-50">
          <span>{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          <ChevronDown size={14} className="text-[#657671]" />
        </button>

        <button type="button" className="px-3.5 py-1.5 rounded-full bg-white border border-[#DCE5DE] flex items-center gap-1.5 hover:bg-slate-50">
          <span>General Medicine OPD</span>
          <ChevronDown size={14} className="text-[#657671]" />
        </button>

        <button type="button" className="px-3.5 py-1.5 rounded-full bg-[#E7F0E9] border border-[#28665C] text-[#28665C] flex items-center gap-1.5">
          <span>{selectedShift}</span>
          <ChevronDown size={14} />
        </button>

        <button type="button" className="px-3.5 py-1.5 rounded-full bg-white border border-[#DCE5DE] flex items-center gap-1.5 hover:bg-slate-50">
          <span>All 4 Tiers</span>
          <ChevronDown size={14} className="text-[#657671]" />
        </button>

        <span className="text-[#657671] text-[11px] ml-auto font-mono">
          Last Synced: {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} IST
        </span>
      </div>

      {/* 4 Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-2">
          <div className="w-8 h-8 rounded-xl bg-[#E7F0E9] flex items-center justify-center text-[#28665C]">
            <Users size={16} />
          </div>
          <div>
            <p className="text-3xl font-black text-[#203B38] font-mono">{registeredCount}</p>
            <p className="text-xs font-bold text-[#203B38] mt-1">Registered today</p>
            <p className="text-[11px] text-[#657671]">Sequential token allocations</p>
          </div>
        </div>

        {/* Card 2 */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700">
            <CheckCircle2 size={16} />
          </div>
          <div>
            <p className="text-3xl font-black text-[#203B38] font-mono">{seenCount}</p>
            <p className="text-xs font-bold text-[#203B38] mt-1">Seen by care team</p>
            <p className="text-[11px] text-[#657671]">Signed & completed consultations</p>
          </div>
        </div>

        {/* Card 3 */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-2">
          <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center text-amber-700">
            <ListOrdered size={16} />
          </div>
          <div>
            <p className="text-3xl font-black text-[#203B38] font-mono">{waitingCount}</p>
            <p className="text-xs font-bold text-[#203B38] mt-1">Currently waiting</p>
            <p className="text-[11px] text-[#657671]">
              {redCount} Red • {orangeCount} Orange • {yellowCount} Yellow • {greenCount} Green
            </p>
          </div>
        </div>

        {/* Card 4 */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-2">
          <div className="w-8 h-8 rounded-xl bg-sky-50 flex items-center justify-center text-sky-700">
            <Hourglass size={16} />
          </div>
          <div>
            <p className="text-3xl font-black text-[#203B38] font-mono">{medianWait} min</p>
            <p className="text-xs font-bold text-[#203B38] mt-1">Median wait</p>
            <p className="text-[11px] text-[#657671]">Triage-to-doctor consult</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Bar Chart on Left, Queue Tiers on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Arrivals Through the Shift */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#203B38]">
                Arrivals through the shift
              </h3>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E7F0E9] text-[#28665C]">
                {registeredCount} total registered
              </span>
            </div>
            <p className="text-xs text-[#657671] mt-0.5">
              Kendrapara OPD arrival velocity • 30-minute intervals
            </p>
          </div>

          {/* Bar Chart Graphic */}
          <div className="h-48 flex items-end justify-between gap-3 pt-6 pb-2 px-4 border-b border-[#F6F7F3]">
            {hourlyArrivals.map((bar) => (
              <div key={bar.time} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="font-mono text-xs font-bold text-[#203B38]">{bar.count}</span>
                <div
                  className={`w-full max-w-[48px] rounded-xl transition-all ${
                    bar.isPeak ? 'bg-[#28665C]' : 'bg-[#98B5AB]'
                  }`}
                  style={{ height: bar.height }}
                />
                <span className="font-mono text-[11px] text-[#657671]">{bar.time}</span>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-[#657671]">
            {seenCount} completed + {waitingCount} in waiting queue = active OPD cohort
          </p>
        </div>

        {/* Right Column (5 cols): Current Queue Tiers */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#203B38]">
              Live Acuity Tiers • {waitingCount} in queue
            </h3>
            <p className="text-xs text-[#657671] mt-0.5">
              Deterministic priority distribution & wait times
            </p>
          </div>

          {/* Tiers List */}
          <div className="space-y-2.5">
            {/* Red */}
            <div className="p-3 bg-[#F6F7F3] rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-[#D92D20] text-white text-xs font-bold">
                  Red (Emergent)
                </span>
                <span className="font-mono font-bold text-sm text-[#203B38]">{redCount}</span>
              </div>
              <span className="text-xs text-[#657671] font-mono">Mean wait {redWait} min</span>
            </div>

            {/* Orange */}
            <div className="p-3 bg-[#F6F7F3] rounded-2xl flex items-center justify-between ring-2 ring-dashed ring-[#EA580C]">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-[#EA580C] text-white text-xs font-bold">
                  Orange (Very Urgent)
                </span>
                <span className="font-mono font-bold text-sm text-[#203B38]">{orangeCount}</span>
              </div>
              <span className="text-xs text-[#657671] font-mono">Mean wait {orangeWait} min</span>
            </div>

            {/* Yellow */}
            <div className="p-3 bg-[#F6F7F3] rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-[#FFF3E8] border border-[#FDBA74] text-[#80500C] text-xs font-bold">
                  Yellow (Urgent)
                </span>
                <span className="font-mono font-bold text-sm text-[#203B38]">{yellowCount}</span>
              </div>
              <span className="text-xs text-[#657671] font-mono">Mean wait {yellowWait} min</span>
            </div>

            {/* Green */}
            <div className="p-3 bg-[#F6F7F3] rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-[#E7F0E9] border border-[#DCE5DE] text-[#28665C] text-xs font-bold">
                  Green (Standard)
                </span>
                <span className="font-mono font-bold text-sm text-[#203B38]">{greenCount}</span>
              </div>
              <span className="text-xs text-[#657671] font-mono">Mean wait {greenWait} min</span>
            </div>
          </div>

          {/* Overdue Alert */}
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2 text-xs font-bold text-amber-900">
            <Clock size={16} className="text-amber-700" />
            <span>Fair-waiting ceiling active • Red prioritized unconditionally</span>
          </div>
        </div>
      </div>

      {/* Kendrapara District Syndromic Outbreak & Disease Surveillance Section */}
      <div className="p-6 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <MapPin size={18} className="text-[#28665C]" />
              <h3 className="text-base font-extrabold text-[#203B38]">
                Kendrapara District Syndromic Surveillance
              </h3>
            </div>
            <p className="text-xs text-[#657671] mt-0.5">
              Automated spatial-temporal cluster tracking across all 9 administrative blocks
            </p>
          </div>

          {/* Committee Demo Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSimulateCluster}
              disabled={simulating}
              className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 font-bold text-xs flex items-center gap-1.5 transition-all active:scale-[0.98]"
            >
              <Zap size={14} className="text-rose-600" />
              <span>Simulate Cluster (Marshaghai ADD)</span>
            </button>

            <button
              type="button"
              onClick={handleResetCluster}
              disabled={simulating}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all"
            >
              Reset
            </button>
          </div>
        </div>

        {/* 9 Blocks Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {(outbreak?.blocks || [
            { block_name: 'Kendrapara Sadar', pin_code: '754211', status: 'NORMAL', total_cases: 2, alerts_count: 0, phc_count: 6 },
            { block_name: 'Marshaghai', pin_code: '754213', status: 'NORMAL', total_cases: 1, alerts_count: 0, phc_count: 5 },
            { block_name: 'Pattamundai', pin_code: '754215', status: 'NORMAL', total_cases: 2, alerts_count: 0, phc_count: 7 },
            { block_name: 'Derabish', pin_code: '754208', status: 'NORMAL', total_cases: 0, alerts_count: 0, phc_count: 4 },
            { block_name: 'Mahakalapada', pin_code: '754224', status: 'NORMAL', total_cases: 1, alerts_count: 0, phc_count: 6 },
            { block_name: 'Rajnagar', pin_code: '754225', status: 'NORMAL', total_cases: 0, alerts_count: 0, phc_count: 5 },
            { block_name: 'Aul', pin_code: '754219', status: 'NORMAL', total_cases: 1, alerts_count: 0, phc_count: 5 },
            { block_name: 'Garadpur', pin_code: '754221', status: 'NORMAL', total_cases: 0, alerts_count: 0, phc_count: 4 },
            { block_name: 'Rajkanika', pin_code: '754227', status: 'NORMAL', total_cases: 0, alerts_count: 0, phc_count: 6 },
          ]).map((b) => {
            const isCritical = b.status === 'CRITICAL';
            const isWarning = b.status === 'WARNING';
            return (
              <div
                key={b.pin_code}
                className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between space-y-2 ${
                  isCritical
                    ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-500'
                    : isWarning
                    ? 'bg-amber-50 border-amber-300'
                    : 'bg-[#F6F7F3] border-[#E5EAE6]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-[#203B38]">{b.block_name}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      isCritical
                        ? 'bg-rose-600 text-white'
                        : isWarning
                        ? 'bg-amber-600 text-white'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#657671]">
                  <span>PIN: {b.pin_code} • {b.phc_count} PHCs</span>
                  <span className="font-mono font-bold text-[#203B38]">{b.total_cases} cases</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
