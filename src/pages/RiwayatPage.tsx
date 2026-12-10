import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, CalendarLegend } from '../components/ui/Calendar';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { Sheet } from '../components/ui/Sheet';
import { Skeleton } from '../components/ui/Skeleton';
import { StatusPill } from '../components/ui/StatusPill';
import { api } from '../lib/api';
import { ApprovalStatus, Attendance, MyMonthResponse } from '../types';

export const RiwayatPage: React.FC = () => {
  const todayStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

  const [month, setMonth] = useState(todayStr.slice(0, 7));
  const [filter, setFilter] = useState<'ALL' | ApprovalStatus>('ALL');
  const [selected, setSelected] = useState<Attendance | null>(null);
  const [zoomPhoto, setZoomPhoto] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['attendance', 'me', month],
    queryFn: async () => {
      const res = await api.get<{ data: MyMonthResponse }>(
        `/attendance/me?month=${month}`,
      );
      return res.data.data;
    },
  });

  const filteredItems = (data?.items ?? []).filter((item) =>
    filter === 'ALL' ? true : item.approvalStatus === filter,
  );

  const formatTime = (iso: string | null) =>
    iso
      ? new Date(iso).toLocaleTimeString('id-ID', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
        })
      : '—';

  const formatDateHeader = (dateStr: string) => {
    if (dateStr === todayStr) return 'Hari ini';
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink">
          Riwayat &amp; Kalender
        </h1>
        <p className="text-sm text-muted mt-0.5">
          Pantau kehadiran bulanan dan status persetujuan Admin HRD.
        </p>
      </div>

      {/* Calendar & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 space-y-4">
          {isLoading || !data ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <>
              <Calendar
                month={month}
                days={data.calendarDays}
                onMonthChange={setMonth}
                todayStr={todayStr}
                onSelectDay={(day) => {
                  const found = data.items.find(
                    (i) => i.attendanceDate === day.date,
                  );
                  if (found) setSelected(found);
                }}
              />
              <div className="pt-2 border-t border-hairline">
                <CalendarLegend />
              </div>
            </>
          )}
        </Card>

        <Card className="space-y-4">
          <h2 className="text-sm font-semibold text-ink">Ringkasan Bulan Ini</h2>
          {isLoading || !data ? (
            <Skeleton className="h-40 w-full" />
          ) : (
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-xl bg-surface-muted">
                <p className="text-xs text-muted">Hadir</p>
                <p className="text-xl font-semibold tabular-nums">
                  {data.summary.present}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-surface-muted">
                <p className="text-xs text-muted">Disetujui</p>
                <p className="text-xl font-semibold tabular-nums text-[#2E7D4F]">
                  {data.summary.approved}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-surface-muted">
                <p className="text-xs text-muted">Menunggu</p>
                <p className="text-xl font-semibold tabular-nums text-[#B7791F]">
                  {data.summary.pending}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-surface-muted">
                <p className="text-xs text-muted">Ditolak</p>
                <p className="text-xl font-semibold tabular-nums text-[#B42318]">
                  {data.summary.rejected}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-surface-muted">
                <p className="text-xs text-muted">Belum Absen</p>
                <p className="text-xl font-semibold tabular-nums">
                  {data.summary.absent}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-surface-muted">
                <p className="text-xs text-muted">Terlambat</p>
                <p className="text-xl font-semibold tabular-nums">
                  {data.summary.late}
                </p>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Filter & Grouped List */}
      <div className="space-y-4">
        <SegmentedControl
          value={filter}
          onChange={setFilter}
          options={[
            { label: 'Semua', value: 'ALL' },
            { label: 'Disetujui', value: 'APPROVED' },
            { label: 'Menunggu', value: 'PENDING' },
            { label: 'Ditolak', value: 'REJECTED' },
          ]}
        />

        {isLoading ? (
          <Card>
            <Skeleton className="h-32 w-full" />
          </Card>
        ) : filteredItems.length === 0 ? (
          <Card>
            <EmptyState
              title="Belum ada data absensi"
              description="Data absensi pada filter ini akan muncul di sini."
            />
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredItems.map((item) => (
              <Card
                key={item.id}
                padding="sm"
                className="hover:border-brand/30 transition-colors cursor-pointer"
              >
                <button
                  type="button"
                  onClick={() => setSelected(item)}
                  className="w-full text-left flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-medium text-muted">
                      {formatDateHeader(item.attendanceDate)}
                    </p>
                    <p className="text-sm font-semibold tabular-nums text-ink mt-0.5">
                      In {formatTime(item.checkInAt)} · Out{' '}
                      {formatTime(item.checkOutAt)}
                    </p>
                  </div>
                  <StatusPill status={item.approvalStatus} />
                </button>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Detail Sheet */}
      <Sheet
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? formatDateHeader(selected.attendanceDate) : ''}
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <StatusPill status={selected.approvalStatus} />
              {selected.isLate && (
                <span className="text-xs font-medium text-[#B7791F]">
                  Terlambat
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-surface-muted">
                <p className="text-xs text-muted">Check-In</p>
                <p className="font-semibold tabular-nums">
                  {formatTime(selected.checkInAt)}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-surface-muted">
                <p className="text-xs text-muted">Check-Out</p>
                <p className="font-semibold tabular-nums">
                  {formatTime(selected.checkOutAt)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {selected.checkInPhotoUrl && (
                <button
                  type="button"
                  onClick={() => setZoomPhoto(selected.checkInPhotoUrl)}
                  className="text-left space-y-1"
                >
                  <p className="text-xs text-muted">Foto Check-In</p>
                  <img
                    src={selected.checkInPhotoUrl}
                    alt="Foto Check-In"
                    className="w-full aspect-video object-cover rounded-xl border border-hairline"
                  />
                </button>
              )}
              {selected.checkOutPhotoUrl && (
                <button
                  type="button"
                  onClick={() => setZoomPhoto(selected.checkOutPhotoUrl)}
                  className="text-left space-y-1"
                >
                  <p className="text-xs text-muted">Foto Check-Out</p>
                  <img
                    src={selected.checkOutPhotoUrl}
                    alt="Foto Check-Out"
                    className="w-full aspect-video object-cover rounded-xl border border-hairline"
                  />
                </button>
              )}
            </div>

            {selected.reviewNote && (
              <div className="p-3 rounded-xl bg-[#B42318]/10 text-xs text-[#B42318]">
                <p className="font-semibold">Catatan HRD:</p>
                <p className="mt-0.5">{selected.reviewNote}</p>
              </div>
            )}
          </div>
        )}
      </Sheet>

      {/* Photo Zoom */}
      <Sheet
        open={Boolean(zoomPhoto)}
        onClose={() => setZoomPhoto(null)}
        title="Foto Bukti WFH"
        maxWidth="max-w-2xl"
      >
        {zoomPhoto && (
          <img src={zoomPhoto} alt="Zoom" className="w-full rounded-xl" />
        )}
      </Sheet>
    </div>
  );
};
