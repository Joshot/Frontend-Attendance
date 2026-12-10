import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Download, X } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Select } from '../../components/ui/Select';
import { Sheet } from '../../components/ui/Sheet';
import { Skeleton } from '../../components/ui/Skeleton';
import { StatusPill } from '../../components/ui/StatusPill';
import { useToast } from '../../context/ToastContext';
import { api } from '../../lib/api';
import { ApprovalStatus, Attendance, PaginationMeta } from '../../types';

export const AdminAbsensiPage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [status, setStatus] = useState<string>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [detail, setDetail] = useState<Attendance | null>(null);
  const [rejectNote, setRejectNote] = useState('');
  const [reviewing, setReviewing] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'attendance', status, startDate, endDate],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: '50' });
      if (status) params.set('status', status);
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);
      const res = await api.get<{ data: Attendance[]; meta: PaginationMeta }>(
        `/admin/attendance?${params.toString()}`,
      );
      return res.data.data;
    },
  });

  const handleReview = async (
    id: string,
    decision: 'APPROVED' | 'REJECTED',
    note?: string,
  ) => {
    if (decision === 'REJECTED' && (!note || !note.trim())) {
      showToast('Alasan penolakan wajib diisi.', 'error');
      return;
    }
    setReviewing(true);
    try {
      await api.patch(`/admin/attendance/${id}/review`, { decision, note });
      showToast(
        decision === 'APPROVED' ? 'Absensi disetujui.' : 'Absensi ditolak.',
      );
      setDetail(null);
      setRejectNote('');
      await queryClient.invalidateQueries({ queryKey: ['admin'] });
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setReviewing(false);
    }
  };

  const handleBulkApprove = async () => {
    if (selectedIds.length === 0) return;
    try {
      await api.post('/admin/attendance/bulk-approve', { ids: selectedIds });
      showToast(`${selectedIds.length} absensi disetujui.`);
      setSelectedIds([]);
      await queryClient.invalidateQueries({ queryKey: ['admin'] });
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleExport = async (format: 'xlsx' | 'csv') => {
    try {
      const params = new URLSearchParams({ format });
      if (status) params.set('status', status);
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);

      const res = await api.get(`/admin/attendance/export?${params.toString()}`, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `absensi-wfh-dexa.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const items = data ?? [];
  const grouped = items.reduce<Record<string, Attendance[]>>((acc, item) => {
    const key = item.attendanceDate;
    acc[key] = acc[key] || [];
    acc[key].push(item);
    return acc;
  }, {});

  const formatTime = (iso: string | null) =>
    iso
      ? new Date(iso).toLocaleTimeString('id-ID', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
        })
      : '—';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink">
            Monitoring &amp; Approval Absensi
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Periksa foto live WFH dan putuskan persetujuan absensi.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleExport('xlsx')}
          >
            <Download className="w-4 h-4" />
            <span>Download Excel</span>
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => handleExport('csv')}
          >
            CSV
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="min-h-[44px] px-3.5 rounded-control border border-hairline bg-surface text-sm"
        />
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="min-h-[44px] px-3.5 rounded-control border border-hairline bg-surface text-sm"
        />
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value as ApprovalStatus | '')}
          className="w-auto"
        >
          <option value="">Semua Status</option>
          <option value="PENDING">Menunggu</option>
          <option value="APPROVED">Disetujui</option>
          <option value="REJECTED">Ditolak</option>
        </Select>

        {selectedIds.length > 0 && (
          <Button size="sm" onClick={handleBulkApprove}>
            <Check className="w-4 h-4" />
            <span>Setujui Terpilih ({selectedIds.length})</span>
          </Button>
        )}
      </div>

      {/* Grouped List */}
      {isLoading ? (
        <Card>
          <Skeleton className="h-48 w-full" />
        </Card>
      ) : Object.keys(grouped).length === 0 ? (
        <Card>
          <EmptyState
            title="Tidak ada data absensi"
            description="Coba ubah filter tanggal atau status."
          />
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([date, list]) => (
            <div key={date} className="space-y-2">
              <div className="sticky top-0 z-10 py-1.5 bg-background/85 backdrop-blur-md flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                  {date}
                </h2>
                <span className="text-xs text-muted">{list.length} data</span>
              </div>

              <Card padding="none" className="divide-y divide-hairline overflow-hidden">
                {list.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 flex items-center justify-between gap-3 hover:bg-surface-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {item.approvalStatus === 'PENDING' && (
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(item.id)}
                          onChange={(e) => {
                            setSelectedIds((prev) =>
                              e.target.checked
                                ? [...prev, item.id]
                                : prev.filter((x) => x !== item.id),
                            );
                          }}
                          className="w-4 h-4 accent-brand"
                        />
                      )}
                      <Avatar name={item.employee?.fullName || 'DG'} size="sm" />
                      <button
                        type="button"
                        onClick={() => setDetail(item)}
                        className="text-left min-w-0"
                      >
                        <p className="text-sm font-semibold truncate">
                          {item.employee?.fullName}
                        </p>
                        <p className="text-xs text-muted tabular-nums">
                          In {formatTime(item.checkInAt)} · Out{' '}
                          {formatTime(item.checkOutAt)}
                          {item.isLate ? ' · Terlambat' : ''}
                        </p>
                      </button>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <StatusPill status={item.approvalStatus} />
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDetail(item)}
                      >
                        Detail
                      </Button>
                    </div>
                  </div>
                ))}
              </Card>
            </div>
          ))}
        </div>
      )}

      {/* Detail & Review Sheet */}
      <Sheet
        open={Boolean(detail)}
        onClose={() => {
          setDetail(null);
          setRejectNote('');
        }}
        title={detail ? `${detail.employee?.fullName} — ${detail.attendanceDate}` : ''}
        maxWidth="max-w-2xl"
      >
        {detail && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <StatusPill status={detail.approvalStatus} />
              <span className="text-xs text-muted tabular-nums">
                In {formatTime(detail.checkInAt)} · Out{' '}
                {formatTime(detail.checkOutAt)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {detail.checkInPhotoUrl && (
                <div className="space-y-1">
                  <p className="text-xs text-muted">Foto Check-In</p>
                  <img
                    src={detail.checkInPhotoUrl}
                    alt="Check-In"
                    className="w-full aspect-video object-cover rounded-xl border border-hairline"
                  />
                </div>
              )}
              {detail.checkOutPhotoUrl && (
                <div className="space-y-1">
                  <p className="text-xs text-muted">Foto Check-Out</p>
                  <img
                    src={detail.checkOutPhotoUrl}
                    alt="Check-Out"
                    className="w-full aspect-video object-cover rounded-xl border border-hairline"
                  />
                </div>
              )}
            </div>

            <div className="space-y-2 pt-2 border-t border-hairline">
              <label className="block text-xs font-medium text-muted">
                Catatan / Alasan Penolakan (wajib jika menolak)
              </label>
              <textarea
                rows={2}
                value={rejectNote}
                onChange={(e) => setRejectNote(e.target.value)}
                placeholder="Contoh: Foto tidak jelas / bukan foto live..."
                className="w-full px-3.5 py-2 rounded-control border border-hairline text-sm"
              />
              <div className="flex gap-2 justify-end pt-1">
                <Button
                  variant="danger"
                  loading={reviewing}
                  onClick={() => handleReview(detail.id, 'REJECTED', rejectNote)}
                >
                  <X className="w-4 h-4" />
                  <span>Tolak</span>
                </Button>
                <Button
                  loading={reviewing}
                  onClick={() => handleReview(detail.id, 'APPROVED', rejectNote)}
                >
                  <Check className="w-4 h-4" />
                  <span>Setujui</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
};
