import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Avatar } from '../../components/ui/Avatar';
import { Calendar, CalendarLegend } from '../../components/ui/Calendar';
import { Card } from '../../components/ui/Card';
import { Sheet } from '../../components/ui/Sheet';
import { Skeleton } from '../../components/ui/Skeleton';
import { StatusPill } from '../../components/ui/StatusPill';
import { api } from '../../lib/api';
import { Attendance, CalendarDay, DayStatus, User } from '../../types';

export const AdminKalenderPage: React.FC = () => {
  const todayStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

  const [month, setMonth] = useState(todayStr.slice(0, 7));
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const { data: calData, isLoading } = useQuery({
    queryKey: ['admin', 'calendar', month],
    queryFn: async () => {
      const res = await api.get<{
        data: {
          month: string;
          days: Array<{
            date: string;
            totalActive: number;
            presentCount: number;
            pendingCount: number;
            approvedCount: number;
            rejectedCount: number;
            isHoliday: boolean;
            holidayName: string | null;
            isFuture: boolean;
          }>;
        };
      }>(`/admin/attendance/calendar?month=${month}`);
      return res.data.data;
    },
  });

  const { data: dayDetail, isLoading: loadingDay } = useQuery({
    queryKey: ['admin', 'day', selectedDate],
    enabled: Boolean(selectedDate),
    queryFn: async () => {
      const res = await api.get<{
        data: {
          date: string;
          rows: Array<{
            employee: User;
            dayStatus: DayStatus;
            attendance: Attendance | null;
          }>;
        };
      }>(`/admin/attendance/day/${selectedDate}`);
      return res.data.data;
    },
  });

  const calendarDays: CalendarDay[] = (calData?.days ?? []).map((d) => {
    let dayStatus: DayStatus = 'ABSENT';
    if (d.isFuture) dayStatus = 'FUTURE';
    else if (d.isHoliday && d.presentCount === 0) dayStatus = 'HOLIDAY';
    else if (d.pendingCount > 0) dayStatus = 'PENDING';
    else if (d.rejectedCount > 0 && d.approvedCount === 0) dayStatus = 'REJECTED';
    else if (d.approvedCount > 0) dayStatus = 'APPROVED';

    return {
      date: d.date,
      dayStatus,
      holidayName: d.holidayName,
      isLate: false,
      attendanceId: null,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink">
          Kalender Perusahaan
        </h1>
        <p className="text-sm text-muted mt-0.5">
          Klik tanggal untuk melihat seluruh karyawan aktif termasuk yang belum absen.
        </p>
      </div>

      <Card className="space-y-4">
        {isLoading ? (
          <Skeleton className="h-72 w-full" />
        ) : (
          <>
            <Calendar
              month={month}
              days={calendarDays}
              onMonthChange={setMonth}
              todayStr={todayStr}
              onSelectDay={(d) => setSelectedDate(d.date)}
            />
            <div className="pt-2 border-t border-hairline">
              <CalendarLegend />
            </div>
          </>
        )}
      </Card>

      <Sheet
        open={Boolean(selectedDate)}
        onClose={() => setSelectedDate(null)}
        title={selectedDate ? `Kehadiran ${selectedDate}` : ''}
        maxWidth="max-w-xl"
      >
        {loadingDay ? (
          <Skeleton className="h-40 w-full" />
        ) : (
          <div className="divide-y divide-hairline">
            {(dayDetail?.rows ?? []).map((row) => (
              <div
                key={row.employee.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={row.employee.fullName} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {row.employee.fullName}
                    </p>
                    <p className="text-xs text-muted truncate">
                      {row.employee.department}
                    </p>
                  </div>
                </div>
                <StatusPill status={row.dayStatus} />
              </div>
            ))}
          </div>
        )}
      </Sheet>
    </div>
  );
};
