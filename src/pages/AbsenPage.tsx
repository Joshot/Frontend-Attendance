import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  LogOut,
  Minus,
  RefreshCw,
  X,
} from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Sheet } from '../components/ui/Sheet';
import { Skeleton } from '../components/ui/Skeleton';
import { StatusPill } from '../components/ui/StatusPill';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { Attendance, DayStatus, MyMonthResponse } from '../types';

function compressImage(
  source: HTMLVideoElement | HTMLImageElement,
  maxWidth = 1280,
  quality = 0.8,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const w =
      source instanceof HTMLVideoElement
        ? source.videoWidth || 640
        : source.naturalWidth || 640;
    const h =
      source instanceof HTMLVideoElement
        ? source.videoHeight || 480
        : source.naturalHeight || 480;

    const scale = w > maxWidth ? maxWidth / w : 1;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return reject(new Error('Canvas tidak tersedia'));
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return reject(new Error('Gagal mengompres foto'));
        resolve(blob);
      },
      'image/jpeg',
      quality,
    );
  });
}

function getWibDateStr(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export const AbsenPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [now, setNow] = useState(new Date());
  const [cameraOpen, setCameraOpen] = useState(false);
  const [photoBlob, setPhotoBlob] = useState<Blob | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [cameraError, setCameraError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const todayStr = getWibDateStr(now);
  const currentMonth = todayStr.slice(0, 7);

  const { data: today, isLoading } = useQuery({
    queryKey: ['attendance', 'today'],
    queryFn: async () => {
      const res = await api.get<{ data: Attendance | null }>(
        '/attendance/today',
      );
      return res.data.data;
    },
  });

  const { data: monthData } = useQuery({
    queryKey: ['attendance', 'me', currentMonth],
    queryFn: async () => {
      const res = await api.get<{ data: MyMonthResponse }>(
        `/attendance/me?month=${currentMonth}`,
      );
      return res.data.data;
    },
  });

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const startCamera = async () => {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Browser tidak mendukung kamera langsung. Gunakan tombol pilih kamera di bawah.',
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError(
        'Izin kamera ditolak atau kamera tidak ditemukan. Pastikan akses kamera diizinkan dan menggunakan HTTPS.',
      );
    }
  };

  useEffect(() => {
    if (cameraOpen && !photoPreview) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [cameraOpen, photoPreview]);

  const handleCapture = async () => {
    if (!videoRef.current) return;
    try {
      const blob = await compressImage(videoRef.current, 1280, 0.8);
      setPhotoBlob(blob);
      setPhotoPreview(URL.createObjectURL(blob));
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleFallbackFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const img = new Image();
    img.onload = async () => {
      const blob = await compressImage(img, 1280, 0.8);
      setPhotoBlob(blob);
      setPhotoPreview(URL.createObjectURL(blob));
    };
    img.src = URL.createObjectURL(file);
  };

  const handleSubmit = async () => {
    if (!photoBlob) return;
    const type = !today?.checkInAt ? 'check-in' : 'check-out';
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('photo', photoBlob, `${type}.jpg`);
      if (note.trim()) formData.append('note', note.trim());

      await api.post(`/attendance/${type}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      showToast(
        type === 'check-in'
          ? 'Check-In WFH berhasil dicatat.'
          : 'Check-Out WFH berhasil dicatat.',
      );
      setCameraOpen(false);
      setPhotoBlob(null);
      setPhotoPreview(null);
      setNote('');
      await queryClient.invalidateQueries({ queryKey: ['attendance'] });
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const hourWib = parseInt(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      hour12: false,
    }).format(now),
    10,
  );
  const greeting =
    hourWib < 11
      ? 'Selamat pagi'
      : hourWib < 15
        ? 'Selamat siang'
        : hourWib < 18
          ? 'Selamat sore'
          : 'Selamat malam';

  const dateLabel = now.toLocaleDateString('id-ID', {
    timeZone: 'Asia/Jakarta',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const timeLabel = now
    .toLocaleTimeString('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })
    .replace(/\./g, ':');

  const formatShortTime = (iso: string | null) =>
    iso
      ? new Date(iso)
          .toLocaleTimeString('id-ID', {
            timeZone: 'Asia/Jakarta',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          })
          .replace(/\./g, ':')
      : '—';

  const hasCheckedIn = Boolean(today?.checkInAt);
  const hasCheckedOut = Boolean(today?.checkOutAt);

  const primaryActionLabel = !hasCheckedIn
    ? 'Check In Sekarang'
    : !hasCheckedOut
      ? 'Check Out Sekarang'
      : 'Absensi Selesai';

  // Build last 7 days ending on todayStr (WIB), oldest -> newest
  const calendarMap = new Map(
    (monthData?.calendarDays ?? []).map((d) => [d.date, d]),
  );
  const last7Days = Array.from({ length: 7 }).map((_, idx) => {
    const offset = idx - 6; // -6 .. 0 (today)
    const d = new Date(now.getTime() + offset * 86400000);
    const dateStr = getWibDateStr(d);
    const dayShort = d.toLocaleDateString('id-ID', {
      timeZone: 'Asia/Jakarta',
      weekday: 'short',
    });
    const dayNum = parseInt(dateStr.split('-')[2], 10);
    const cal = calendarMap.get(dateStr);
    const status: DayStatus =
      cal?.dayStatus ?? (dateStr === todayStr ? 'NOT_YET' : 'ABSENT');
    return { dateStr, dayShort, dayNum, status };
  });

  const hasMissedRecent = last7Days.some(
    (d) =>
      d.dateStr < todayStr &&
      (d.status === 'ABSENT' || d.status === 'INCOMPLETE'),
  );

  const rejectedReason =
    today?.checkInApprovalStatus === 'REJECTED'
      ? today.checkInReviewNote
      : today?.checkOutApprovalStatus === 'REJECTED'
        ? today.checkOutReviewNote
        : null;

  const renderDayIcon = (status: DayStatus) => {
    switch (status) {
      case 'APPROVED':
        return <Check className="w-3.5 h-3.5 text-[#2E7D4F]" strokeWidth={2.2} />;
      case 'PENDING':
        return <Clock className="w-3.5 h-3.5 text-[#B7791F]" strokeWidth={2} />;
      case 'REJECTED':
        return <X className="w-3.5 h-3.5 text-[#B42318]" strokeWidth={2.2} />;
      case 'INCOMPLETE':
        return <LogOut className="w-3.5 h-3.5 text-[#2F5D9E]" strokeWidth={2} />;
      default:
        return <Minus className="w-3.5 h-3.5 text-[#6E6E73]" strokeWidth={2} />;
    }
  };

  return (
    <div className="space-y-6 md:space-y-8">
      {/* a) Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">
            {greeting}, {user?.fullName}
          </p>
          <h1 className="text-[clamp(1.375rem,4vw,1.875rem)] font-semibold tracking-[-0.02em] text-ink mt-0.5">
            {dateLabel}
          </h1>
        </div>
        <div className="text-left md:text-right">
          <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
            Waktu Server (WIB)
          </p>
          <p className="text-2xl md:text-3xl font-semibold tabular-nums tracking-tight text-ink">
            {timeLabel}
          </p>
        </div>
      </div>

      {/* b) Kartu Status Hari Ini */}
      <Card className="rounded-[24px] p-5 md:p-6 space-y-5">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-ink">Hari ini</span>
              {today ? (
                <StatusPill status={today.approvalStatus} />
              ) : (
                <StatusPill status="ABSENT" />
              )}
            </div>

            {/* 2-column Check In & Check Out */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-surface-muted rounded-[16px] p-4 space-y-2">
                <p className="text-xs font-medium text-muted">Check In</p>
                <p className="text-xl md:text-2xl font-semibold tabular-nums text-ink">
                  {formatShortTime(today?.checkInAt ?? null)}
                </p>
                <div className="flex flex-wrap items-center gap-1.5 min-h-[24px]">
                  {today?.checkInAt && (
                    <StatusPill status={today.checkInApprovalStatus} />
                  )}
                  {today?.isLate && (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#B7791F]/14 text-[#B7791F]">
                      Terlambat
                    </span>
                  )}
                </div>
              </div>

              <div className="bg-surface-muted rounded-[16px] p-4 space-y-2">
                <p className="text-xs font-medium text-muted">Check Out</p>
                <p className="text-xl md:text-2xl font-semibold tabular-nums text-ink">
                  {formatShortTime(today?.checkOutAt ?? null)}
                </p>
                <div className="flex flex-wrap items-center gap-1.5 min-h-[24px]">
                  {today?.checkOutAt && today.checkOutApprovalStatus && (
                    <StatusPill status={today.checkOutApprovalStatus} />
                  )}
                </div>
              </div>
            </div>

            {/* Info row: Durasi Kerja & Status */}
            <div className="grid grid-cols-2 gap-3 pt-1 border-t border-hairline text-sm">
              <div>
                <p className="text-xs text-muted">Durasi Kerja</p>
                <p className="font-semibold tabular-nums mt-0.5">
                  {today?.workDurationMinutes != null
                    ? `${Math.floor(today.workDurationMinutes / 60)}j ${today.workDurationMinutes % 60}m`
                    : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Status</p>
                <p className="font-semibold mt-0.5">
                  {!hasCheckedIn
                    ? 'Belum Check-In'
                    : !hasCheckedOut
                      ? 'Sedang Bekerja'
                      : 'Selesai'}
                </p>
              </div>
            </div>

            {rejectedReason && (
              <div className="p-3.5 rounded-[14px] bg-[#B42318]/10 text-xs text-[#B42318]">
                <p className="font-semibold">Catatan Penolakan HRD:</p>
                <p className="mt-0.5">{rejectedReason}</p>
              </div>
            )}

            {/* ONE full-width primary button */}
            <Button
              disabled={hasCheckedIn && hasCheckedOut}
              onClick={() => setCameraOpen(true)}
              className="w-full h-[52px] rounded-[14px]"
            >
              {hasCheckedIn && hasCheckedOut ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <Camera className="w-4 h-4" />
              )}
              <span>{primaryActionLabel}</span>
            </Button>
          </>
        )}
      </Card>

      {/* c) Kartu Pengingat */}
      {hasMissedRecent && (
        <Card padding="sm" className="rounded-[20px]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-ink">
              <AlertTriangle className="w-4 h-4 text-[#B7791F] shrink-0" />
              <span>Ada hari yang belum lengkap dalam 7 hari terakhir.</span>
            </div>
            <Link
              to="/riwayat"
              className="text-xs font-medium text-brand hover:underline shrink-0"
            >
              Cek Riwayat
            </Link>
          </div>
        </Card>
      )}

      {/* d) 7 Hari Terakhir */}
      <Card className="rounded-[24px] p-5 md:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">7 Hari Terakhir</h2>
          <Link
            to="/riwayat"
            className="text-xs font-medium text-brand hover:underline"
          >
            Lihat kalender lengkap
          </Link>
        </div>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5 text-center">
          {last7Days.map((d) => {
            const isToday = d.dateStr === todayStr;
            return (
              <button
                key={d.dateStr}
                type="button"
                onClick={() => navigate('/riwayat')}
                className={`py-2.5 px-1 rounded-2xl bg-surface-muted flex flex-col items-center gap-1 transition-all hover:opacity-85 ${
                  isToday ? 'ring-2 ring-brand ring-offset-1' : ''
                }`}
              >
                <span className="text-[10px] font-medium text-muted">
                  {d.dayShort}
                </span>
                <span className="text-xs font-semibold tabular-nums text-ink">
                  {d.dayNum}
                </span>
                {renderDayIcon(d.status)}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Live Camera Sheet */}
      <Sheet
        open={cameraOpen}
        onClose={() => {
          setCameraOpen(false);
          setPhotoBlob(null);
          setPhotoPreview(null);
        }}
        title={!hasCheckedIn ? 'Foto Live Check-In' : 'Foto Live Check-Out'}
      >
        <div className="space-y-4">
          {photoPreview ? (
            <img
              src={photoPreview}
              alt="Preview foto live"
              className="w-full aspect-video object-cover rounded-2xl border border-hairline"
            />
          ) : cameraError ? (
            <div className="p-6 rounded-2xl bg-surface-muted text-center space-y-3">
              <p className="text-xs text-[#B42318]">{cameraError}</p>
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-control bg-brand text-[#FFFEFC] text-xs font-medium cursor-pointer">
                <Camera className="w-4 h-4" />
                <span>Buka Kamera Perangkat</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="user"
                  onChange={handleFallbackFile}
                  className="hidden"
                />
              </label>
            </div>
          ) : (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full aspect-video object-cover rounded-2xl bg-ink"
            />
          )}

          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">
              Catatan Pekerjaan (Opsional)
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Mengerjakan integrasi API & testing..."
              className="w-full px-3.5 py-2.5 rounded-control border border-hairline bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-brand/25"
            />
          </div>

          <div className="flex gap-3">
            {!photoPreview ? (
              <Button
                type="button"
                onClick={handleCapture}
                disabled={Boolean(cameraError)}
                className="flex-1"
              >
                <Camera className="w-4 h-4" />
                <span>Ambil Foto</span>
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setPhotoBlob(null);
                    setPhotoPreview(null);
                  }}
                  className="flex-1"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Ulangi</span>
                </Button>
                <Button
                  type="button"
                  loading={submitting}
                  onClick={handleSubmit}
                  className="flex-1"
                >
                  Kirim Absensi
                </Button>
              </>
            )}
          </div>
        </div>
      </Sheet>
    </div>
  );
};
