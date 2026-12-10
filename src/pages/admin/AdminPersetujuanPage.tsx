import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, X } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { Sheet } from '../../components/ui/Sheet';
import { Skeleton } from '../../components/ui/Skeleton';
import { usePendingSummary } from '../../hooks/usePendingSummary';
import { useToast } from '../../context/ToastContext';
import { api } from '../../lib/api';
import { EventType } from '../../types';

interface PendingEvent {
  attendanceId: string;
  type: EventType;
  attendanceDate: string;
  eventAt: string;
  photoUrl: string | null;
  note: string | null;
  isLate: boolean;
  employee: {
    id: string;
    fullName: string;
    department: string;
    position: string;
  };
}

export const AdminPersetujuanPage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const { data: summary } = usePendingSummary();

  const [typeFilter, setTypeFilter] = useState<'ALL' | EventType>('ALL');
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [detail, setDetail] = useState<PendingEvent | null>(null);
  const [rejectTarget, setRejectTarget] = useState<PendingEvent | null>(null);
  const [rejectNote, setRejectNote] = useState('');
  const [processing, setProcessing] = useState(false);

  const { data: events, isLoading } = useQuery({
    queryKey: ['admin', 'approvals', typeFilter],
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const res = await api.get<{ data: PendingEvent[] }>(
        `/admin/approvals?type=${typeFilter}`,
      );
      return res.data.data;
    },
  });

  const makeKey = (ev: PendingEvent) => `${ev.attendanceId}::${ev.type}`;

  const toggleKey = (key: string) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const invalidateAll = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin'] });
  };

  const handleApprove = async (ev: PendingEvent) => {
    setProcessing(true);
    try {
      await api.patch(`/admin/attendance/${ev.attendanceId}/review`, {
        type: ev.type,
        decision: 'APPROVED',
      });
      showToast('Absensi disetujui.');
      setDetail(null);
      await invalidateAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget || !rejectNote.trim()) {
      showToast('Alasan penolakan wajib diisi.', 'error');
      return;
    }
    setProcessing(true);
    try {
      await api.patch(`/admin/attendance/${rejectTarget.attendanceId}/review`, {
        type: rejectTarget.type,
        decision: 'REJECTED',
        note: rejectNote.trim(),
      });
      showToast('Absensi ditolak.');
      setRejectTarget(null);
      setRejectNote('');
      setDetail(null);
      await invalidateAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setProcessing(false);
    }
  };

  const handleBulkApprove = async () => {
    if (selectedKeys.length === 0) return;
    setProcessing(true);
    try {
      const items = selectedKeys.map((k) => {
        const [attendanceId, type] = k.split('::') as [string, EventType];
        return { attendanceId, type };
      });
      await api.post('/admin/approvals/bulk-approve', { items });
      showToast(`${items.length} absensi disetujui.`);
      setSelectedKeys([]);
      await invalidateAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setProcessing(false);
    }
  };

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
    });

  const groupedByDay = (events ?? []).reduce<Record<string, PendingEvent[]>>(
    (acc, ev) => {
      acc[ev.attendanceDate] = acc[ev.attendanceDate] || [];
      acc[ev.attendanceDate].push(ev);
      return acc;
    },
    {},
  );

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink">
          Antrean Persetujuan
        </h1>
        <p className="text-sm text-muted mt-0.5">
          Tinjau absensi Check-In dan Check-Out karyawan yang menunggu persetujuan.
        </p>
      </div>

      <SegmentedControl
        value={typeFilter}
        onChange={setTypeFilter}
        options={[
          { label: `Semua (${summary?.total ?? 0})`, value: 'ALL' },
          { label: `Check In (${summary?.checkIn ?? 0})`, value: 'CHECK_IN' },
          { label: `Check Out (${summary?.checkOut ?? 0})`, value: 'CHECK_OUT' },
        ]}
      />

      {isLoading ? (
        <Card>
          <Skeleton className="h-48 w-full" />
        </Card>
      ) : Object.keys(groupedByDay).length === 0 ? (
        <Card>
          <EmptyState
            title="Semua absensi sudah ditinjau"
            description="Tidak ada antrean persetujuan saat ini."
          />
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedByDay).map(([date, dayEvents]) => {
            const checkIns = dayEvents.filter((e) => e.type === 'CHECK_IN');
            const checkOuts = dayEvents.filter((e) => e.type === 'CHECK_OUT');

            return (
              <div key={date} className="space-y-3">
                <div className="sticky top-0 z-10 py-1.5 bg-background/85 backdrop-blur-md flex items-center justify-between">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                    {date}
                  </h2>
                  <span className="text-xs text-muted">
                    {dayEvents.length} menunggu
                  </span>
                </div>

                {checkIns.length > 0 && (
                  <Card padding="none" className="overflow-hidden">
                    <div className="px-4 py-2.5 bg-surface-muted border-b border-hairline flex items-center justify-between text-xs font-semibold text-ink">
                      <span>Check In ({checkIns.length})</span>
                    </div>
                    <div className="divide-y divide-hairline">
                      {checkIns.map((ev) => {
                        const key = makeKey(ev);
                        return (
                          <div
                            key={key}
                            className="p-4 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <input
                                type="checkbox"
                                checked={selectedKeys.includes(key)}
                                onChange={() => toggleKey(key)}
                                className="w-4 h-4 accent-brand"
                              />
                              <Avatar name={ev.employee.fullName} size="sm" />
                              <button
                                type="button"
                                onClick={() => setDetail(ev)}
                                className="text-left min-w-0"
                              >
                                <p className="text-sm font-semibold truncate">
                                  {ev.employee.fullName}
                                </p>
                                <p className="text-xs text-muted tabular-nums">
                                  {ev.employee.department} · {formatTime(ev.eventAt)}
                                  {ev.isLate ? ' · Terlambat' : ''}
                                </p>
                              </button>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setRejectTarget(ev)}
                              >
                                <X className="w-3.5 h-3.5 text-[#B42318]" />
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => handleApprove(ev)}
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Setujui</span>
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                )}

                {checkOuts.length > 0 && (
                  <Card padding="none" className="overflow-hidden">
                    <div className="px-4 py-2.5 bg-surface-muted border-b border-hairline flex items-center justify-between text-xs font-semibold text-ink">
                      <span>Check Out ({checkOuts.length})</span>
                    </div>
                    <div className="divide-y divide-hairline">
                      {checkOuts.map((ev) => {
                        const key = makeKey(ev);
                        return (
                          <div
                            key={key}
                            className="p-4 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <input
                                type="checkbox"
                                checked={selectedKeys.includes(key)}
                                onChange={() => toggleKey(key)}
                                className="w-4 h-4 accent-brand"
                              />
                              <Avatar name={ev.employee.fullName} size="sm" />
                              <button
                                type="button"
                                onClick={() => setDetail(ev)}
                                className="text-left min-w-0"
                              >
                                <p className="text-sm font-semibold truncate">
                                  {ev.employee.fullName}
                                </p>
                                <p className="text-xs text-muted tabular-nums">
                                  {ev.employee.department} · {formatTime(ev.eventAt)}
                                </p>
                              </button>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setRejectTarget(ev)}
                              >
                                <X className="w-3.5 h-3.5 text-[#B42318]" />
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => handleApprove(ev)}
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Setujui</span>
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Bulk Approve Bar */}
      {selectedKeys.length > 0 && (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-40">
          <Button
            size="lg"
            loading={processing}
            onClick={handleBulkApprove}
            className="shadow-float"
          >
            <Check className="w-4 h-4" />
            <span>Setujui {selectedKeys.length} terpilih</span>
          </Button>
        </div>
      )}

      {/* Detail Sheet */}
      <Sheet
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={
          detail
            ? `${detail.employee.fullName} (${detail.type === 'CHECK_IN' ? 'Check In' : 'Check Out'})`
            : ''
        }
      >
        {detail && (
          <div className="space-y-4 text-sm">
            <p className="text-xs text-muted">
              Tercatat otomatis oleh sistem · {detail.attendanceDate} ·{' '}
              {formatTime(detail.eventAt)} WIB
            </p>
            {detail.photoUrl && (
              <img
                src={detail.photoUrl}
                alt="Foto Live"
                className="w-full aspect-video object-cover rounded-xl border border-hairline"
              />
            )}
            {detail.note && (
              <p className="text-xs text-ink bg-surface-muted p-3 rounded-xl">
                {detail.note}
              </p>
            )}
            <div className="flex gap-2 justify-end">
              <Button
                variant="danger"
                onClick={() => setRejectTarget(detail)}
              >
                Tolak
              </Button>
              <Button loading={processing} onClick={() => handleApprove(detail)}>
                Setujui
              </Button>
            </div>
          </div>
        )}
      </Sheet>

      {/* Reject Reason Sheet */}
      <Sheet
        open={Boolean(rejectTarget)}
        onClose={() => {
          setRejectTarget(null);
          setRejectNote('');
        }}
        title="Alasan Penolakan"
      >
        <form onSubmit={handleReject} className="space-y-4">
          <textarea
            rows={3}
            required
            value={rejectNote}
            onChange={(e) => setRejectNote(e.target.value)}
            placeholder="Tuliskan alasan penolakan yang jelas..."
            className="w-full px-3.5 py-2.5 rounded-control border border-hairline text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setRejectTarget(null)}
            >
              Batal
            </Button>
            <Button type="submit" variant="danger" loading={processing}>
              Tolak Absensi
            </Button>
          </div>
        </form>
      </Sheet>
    </div>
  );
};
