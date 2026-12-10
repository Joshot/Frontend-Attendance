import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CalendarDay, DayStatus } from '../../types';

interface CalendarProps {
  month: string; // YYYY-MM
  days: CalendarDay[];
  onMonthChange: (nextMonth: string) => void;
  onSelectDay?: (day: CalendarDay) => void;
  todayStr: string;
}

const DAY_HEADERS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const STATUS_CELL_CLASS: Record<DayStatus, string> = {
  APPROVED: 'bg-[#2E7D4F]/12 text-[#2E7D4F] font-medium',
  PENDING: 'bg-[#B7791F]/14 text-[#B7791F] font-medium',
  REJECTED: 'bg-[#B42318]/12 text-[#B42318] font-medium',
  INCOMPLETE: 'bg-[#2F5D9E]/12 text-[#2F5D9E] font-medium',
  ABSENT: 'border border-dashed border-[#6E6E73]/50 text-[#6E6E73]',
  NOT_YET: 'text-ink font-medium',
  HOLIDAY: 'text-[#A1A1A6]',
  FUTURE: 'text-[#A1A1A6]/45 cursor-not-allowed',
};

export const CalendarLegend: React.FC = () => {
  const items: Array<{ label: string; cls: string }> = [
    { label: 'Disetujui', cls: 'bg-[#2E7D4F]' },
    { label: 'Menunggu', cls: 'bg-[#B7791F]' },
    { label: 'Ditolak', cls: 'bg-[#B42318]' },
    { label: 'Belum Check-Out', cls: 'bg-[#2F5D9E]' },
    { label: 'Belum Absen', cls: 'border border-dashed border-[#6E6E73]' },
    { label: 'Libur', cls: 'bg-[#A1A1A6]/40' },
  ];

  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted">
      {items.map((it) => (
        <div key={it.label} className="flex items-center gap-1.5">
          <span className={`w-2.5 h-2.5 rounded-full ${it.cls}`} />
          <span>{it.label}</span>
        </div>
      ))}
    </div>
  );
};

export const Calendar: React.FC<CalendarProps> = ({
  month,
  days,
  onMonthChange,
  onSelectDay,
  todayStr,
}) => {
  const [year, mon] = month.split('-').map(Number);
  const firstDayOfMonth = new Date(year, mon - 1, 1).getDay(); // 0=Sun..6=Sat
  const leadingEmpty = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

  const shiftMonth = (delta: number) => {
    const dt = new Date(year, mon - 1 + delta, 1);
    const next = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    onMonthChange(next);
  };

  const monthLabel = new Date(year, mon - 1, 1).toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold tracking-[-0.01em] text-ink capitalize">
          {monthLabel}
        </h3>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onMonthChange(todayStr.slice(0, 7))}
            className="px-3 py-1.5 rounded-control text-xs font-medium bg-surface-muted hover:bg-black/5 text-ink"
          >
            Hari ini
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Bulan sebelumnya"
            className="p-2 rounded-control hover:bg-black/5 text-ink"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Bulan berikutnya"
            className="p-2 rounded-control hover:bg-black/5 text-ink"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center">
        {DAY_HEADERS.map((h) => (
          <div key={h} className="text-[11px] font-medium text-muted py-1">
            {h}
          </div>
        ))}

        {Array.from({ length: leadingEmpty }).map((_, idx) => (
          <div key={`empty-${idx}`} />
        ))}

        {days.map((day) => {
          const dayNum = parseInt(day.date.split('-')[2], 10);
          const isToday = day.date === todayStr;
          const isFuture = day.dayStatus === 'FUTURE';

          return (
            <button
              key={day.date}
              type="button"
              disabled={isFuture}
              onClick={() => !isFuture && onSelectDay?.(day)}
              title={day.holidayName || day.date}
              className={`h-10 rounded-xl text-xs tabular-nums flex flex-col items-center justify-center transition-all ${
                STATUS_CELL_CLASS[day.dayStatus]
              } ${isToday ? 'ring-2 ring-brand ring-offset-1' : ''} ${
                !isFuture && onSelectDay ? 'hover:opacity-80 cursor-pointer' : ''
              }`}
            >
              <span>{dayNum}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
