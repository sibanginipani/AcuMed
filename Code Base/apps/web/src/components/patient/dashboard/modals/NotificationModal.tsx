import React, { useEffect } from 'react';
import { X, Bell, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({
  isOpen,
  onClose,
}) => {
  // Prevent background body scroll when modal is active (mobile & desktop)
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const notifications = [
    {
      id: 1,
      title: 'Token #24 General Medicine Active',
      message: 'Dr. Debi Prasad Jena is currently calling token #22 at OPD Counter 3.',
      time: '10 mins ago',
      type: 'info',
    },
    {
      id: 2,
      title: 'Morning Medicine Taken',
      message: 'Metformin 500mg logged for 08:30 AM. 6-day adherence streak active!',
      time: '2 hours ago',
      type: 'success',
    },
    {
      id: 3,
      title: 'Monthly BP & Sugar Review Due',
      message: 'Routine check scheduled with Kendrapara District Hospital OPD team.',
      time: 'Yesterday',
      type: 'reminder',
    },
  ];

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-xs overscroll-none touch-none animate-in fade-in duration-200 cursor-pointer"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 shadow-2xl border border-[#E4EAF2] space-y-4 max-h-[85vh] sm:max-h-[88vh] overflow-y-auto overscroll-contain touch-pan-y cursor-default select-none"
      >
        
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#E9F4FF] text-[#1688E8] flex items-center justify-center">
              <Bell size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#101D3A]">Hospital Notifications</h3>
              <p className="text-xs text-[#526582]">District Hospital Kendrapara Care Updates</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Notifications List */}
        <div className="space-y-2.5 max-h-[60vh] overflow-y-auto">
          {notifications.map((n) => (
            <div
              key={n.id}
              className="p-3.5 rounded-2xl bg-[#F5F7FB] border border-[#E5EBF3] space-y-1 hover:border-blue-200 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#101D3A] flex items-center gap-1.5">
                  {n.type === 'success' && <CheckCircle2 size={13} className="text-[#24A765]" />}
                  {n.type === 'info' && <Clock size={13} className="text-[#1688E8]" />}
                  {n.type === 'reminder' && <AlertTriangle size={13} className="text-[#E4A13B]" />}
                  {n.title}
                </span>
                <span className="text-[10px] text-[#526582]">{n.time}</span>
              </div>
              <p className="text-xs text-[#526582] leading-relaxed">
                {n.message}
              </p>
            </div>
          ))}
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-[#1688E8] text-white font-bold text-xs hover:bg-blue-600 active:scale-98 transition-all"
        >
          Close Notifications
        </button>

      </div>
    </div>
  );
};

