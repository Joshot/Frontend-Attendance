import React from 'react';
import { Check, Clock, LogOut, Minus, X } from 'lucide-react';
import { ApprovalStatus, DayStatus } from '../../types';

interface StatusPillProps {
  status: ApprovalStatus | DayStatus;
}

export const StatusPill: React.FC<StatusPillProps> = ({ status }) => {
  const map: Record<
    string,
    { label: string; cls: string; icon: React.ReactNode }
  > = {
    APPROVED: {
      label: 'Disetujui',
      cls: 'bg-[#2E7D4F]/12 text-[#2E7D4F]',
      icon: <Check className="w-3.5 h-3.5" strokeWidth={2} />,
    },
    PENDING: {
      label: 'Menunggu',
      cls: 'bg-[#B7791F]/14 text-[#B7791F]',
      icon: <Clock className="w-3.5 h-3.5" strokeWidth={2} />,
    },
    REJECTED: {
      label: 'Ditolak',
      cls: 'bg-[#B42318]/12 text-[#B42318]',
      icon: <X className="w-3.5 h-3.5" strokeWidth={2} />,
    },
    INCOMPLETE: {
      label: 'Belum Check-Out',
      cls: 'bg-[#2F5D9E]/12 text-[#2F5D9E]',
      icon: <LogOut className="w-3.5 h-3.5" strokeWidth={2} />,
    },
    ABSENT: {
      label: 'Belum Absen',
      cls: 'border border-dashed border-[#6E6E73]/50 text-[#6E6E73]',
      icon: <Minus className="w-3.5 h-3.5" strokeWidth={2} />,
    },
    HOLIDAY: {
      label: 'Libur',
      cls: 'text-[#A1A1A6]',
      icon: <Minus className="w-3.5 h-3.5" strokeWidth={1.75} />,
    },
  };

  const cfg = map[status] || map.PENDING;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${cfg.cls}`}
    >
      {cfg.icon}
      <span>{cfg.label}</span>
    </span>
  );
};
