import React, { useState } from 'react';
import { Download, ChevronDown, Clock, Users, CheckCircle2, ListOrdered, Hourglass } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [selectedShift, setSelectedShift] = useState('Morning shift');

  const hourlyArrivals = [
    { time: '08:00', count: 18, height: '48%' },
    { time: '08:30', count: 34, height: '92%', isPeak: true },
    { time: '09:00', count: 28, height: '76%' },
    { time: '09:30', count: 24, height: '65%' },
    { time: '10:00', count: 14, height: '38%' },
    { time: '10:30', count: 8, height: '22%' },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Page Title & Export Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#203B38] tracking-tight">
            A steady view of the day.
          </h1>
          <p className="text-sm text-[#657671] mt-1 font-medium">
            Daily operations • All figures are synthetic demo metrics, not evaluation results
          </p>
        </div>

        <button
          type="button"
          onClick={() => alert('Exporting anonymized CSV dataset...')}
          className="h-11 px-5 rounded-xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-sm shadow-sm flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <Download size={16} />
          <span>Anonymised export</span>
        </button>
      </div>

      {/* Filter Chips Bar */}
      <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-[#203B38]">
        <button type="button" className="px-3.5 py-1.5 rounded-full bg-white border border-[#DCE5DE] flex items-center gap-1.5 hover:bg-slate-50">
          <span>14 Oct 2026</span>
          <ChevronDown size={14} className="text-[#657671]" />
        </button>

        <button type="button" className="px-3.5 py-1.5 rounded-full bg-white border border-[#DCE5DE] flex items-center gap-1.5 hover:bg-slate-50">
          <span>General medicine</span>
          <ChevronDown size={14} className="text-[#657671]" />
        </button>

        <button type="button" className="px-3.5 py-1.5 rounded-full bg-[#E7F0E9] border border-[#28665C] text-[#28665C] flex items-center gap-1.5">
          <span>{selectedShift}</span>
          <ChevronDown size={14} />
        </button>

        <button type="button" className="px-3.5 py-1.5 rounded-full bg-white border border-[#DCE5DE] flex items-center gap-1.5 hover:bg-slate-50">
          <span>All tiers</span>
          <ChevronDown size={14} className="text-[#657671]" />
        </button>

        <span className="text-[#657671] text-[11px] ml-auto">
          Demo snapshot • 10:32 IST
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
            <p className="text-3xl font-black text-[#203B38] font-mono">126</p>
            <p className="text-xs font-bold text-[#203B38] mt-1">Registered today</p>
            <p className="text-[11px] text-[#657671]">Morning shift</p>
          </div>
        </div>

        {/* Card 2 */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-2">
          <div className="w-8 h-8 rounded-xl bg-[#E7F0E9] flex items-center justify-center text-[#28665C]">
            <CheckCircle2 size={16} />
          </div>
          <div>
            <p className="text-3xl font-black text-[#203B38] font-mono">108</p>
            <p className="text-xs font-bold text-[#203B38] mt-1">Seen by care team</p>
            <p className="text-[11px] text-[#657671]">Completed visits</p>
          </div>
        </div>

        {/* Card 3 */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-2">
          <div className="w-8 h-8 rounded-xl bg-[#E7F0E9] flex items-center justify-center text-[#28665C]">
            <ListOrdered size={16} />
          </div>
          <div>
            <p className="text-3xl font-black text-[#203B38] font-mono">6</p>
            <p className="text-xs font-bold text-[#203B38] mt-1">Currently waiting</p>
            <p className="text-[11px] text-[#657671]">1 Red • 2 Orange • 2 Yellow • 1 Green</p>
          </div>
        </div>

        {/* Card 4 */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-2">
          <div className="w-8 h-8 rounded-xl bg-[#E7F0E9] flex items-center justify-center text-[#28665C]">
            <Hourglass size={16} />
          </div>
          <div>
            <p className="text-3xl font-black text-[#203B38] font-mono">18 min</p>
            <p className="text-xs font-bold text-[#203B38] mt-1">Median wait</p>
            <p className="text-[11px] text-[#657671]">Completed visits only</p>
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
                126 total
              </span>
            </div>
            <p className="text-xs text-[#657671] mt-0.5">
              Synthetic counts • 30-minute bins, IST • last bin partial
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
            108 seen + 6 waiting + 12 left before consultation = 126 registered
          </p>
        </div>

        {/* Right Column (5 cols): Current Queue Tiers */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#203B38]">
              Current queue • 6 patients
            </h3>
            <p className="text-xs text-[#657671] mt-0.5">
              Acuity breakdown and mean wait times
            </p>
          </div>

          {/* Tiers List */}
          <div className="space-y-2.5">
            {/* Red */}
            <div className="p-3 bg-[#F6F7F3] rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-[#D92D20] text-white text-xs font-bold">
                  Red
                </span>
                <span className="font-mono font-bold text-sm text-[#203B38]">1</span>
              </div>
              <span className="text-xs text-[#657671]">Mean wait 2 min</span>
            </div>

            {/* Orange (Dashed highlight ring matching Figma) */}
            <div className="p-3 bg-[#F6F7F3] rounded-2xl flex items-center justify-between ring-2 ring-dashed ring-[#EA580C]">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-[#EA580C] text-white text-xs font-bold">
                  Orange
                </span>
                <span className="font-mono font-bold text-sm text-[#203B38]">2</span>
              </div>
              <span className="text-xs text-[#657671]">Mean wait 13 min</span>
            </div>

            {/* Yellow */}
            <div className="p-3 bg-[#F6F7F3] rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-[#FFF3E8] border border-[#FDBA74] text-[#80500C] text-xs font-bold">
                  Yellow
                </span>
                <span className="font-mono font-bold text-sm text-[#203B38]">2</span>
              </div>
              <span className="text-xs text-[#657671]">Mean wait 38 min</span>
            </div>

            {/* Green */}
            <div className="p-3 bg-[#F6F7F3] rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-[#E7F0E9] border border-[#DCE5DE] text-[#28665C] text-xs font-bold">
                  Green
                </span>
                <span className="font-mono font-bold text-sm text-[#203B38]">1</span>
              </div>
              <span className="text-xs text-[#657671]">Mean wait 9 min</span>
            </div>
          </div>

          {/* Overdue Alert */}
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2 text-xs font-bold text-amber-900">
            <Clock size={16} className="text-amber-700" />
            <span>2 overdue • nurse review</span>
          </div>

          <p className="text-[10px] text-[#657671]">
            Suggested review targets pending hospital approval. Not service guarantees.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
