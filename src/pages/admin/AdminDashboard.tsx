import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { StatusPill } from '../../components/ui/StatusPill';
import { api } from '../../lib/api';
import { AdminDashboardSummary } from '../../types';

export const AdminDashboard: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: async () => {
      const res = await api.get<{ data: AdminDashboardSummary }>(
        '/admin/dashboard/summary',
      );
      return res.data.data;
    },
  });

  const stats = [
    { label: 'Karyawan Aktif', value: data?.activeEmployees ?? 0 },
    { label: 'Sudah Check-In', value: data?.checkedInToday ?? 0 },
    { label: 'Belum Absen', value: data?.absentToday ?? 0 },
    { label: 'Menunggu Review', value: data?.pendingReviewCount ?? 0 },
    { label: 'Terlambat Hari Ini', value: data?.lateToday ?? 0 },
  ];

  const maxChart = Math.max(1, ...(data?.chart.map((c) => c.count) ?? [1]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink">
          Ringkasan Hari Ini
        </h1>
        <p className="text-sm text-muted mt-0.5">
          Monitoring kehadiran WFH Dexa Group secara real-time.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {stats.map((s) => (
          <Card key={s.label} padding="sm">
            <p className="text-xs text-muted">{s.label}</p>
            {isLoading ? (
              <Skeleton className="h-7 w-12 mt-1.5" />
            ) : (
              <p className="text-2xl font-semibold tabular-nums text-ink mt-1">
                {s.value}
              </p>
            )}
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Perlu Direview */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">Perlu Direview</h2>
            <Link
              to="/admin/absensi?status=PENDING"
              className="text-xs font-medium text-brand hover:underline inline-flex items-center gap-1"
            >
              <span>Lihat semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {isLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : !(data?.pendingList?.length) ? (
            <EmptyState
              title="Semua absensi sudah direview"
              description="Tidak ada absensi berstatus menunggu saat ini."
            />
          ) : (
            <div className="divide-y divide-hairline">
              {(data?.pendingList ?? []).map((item) => (
                <div
                  key={item.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={item.employee?.fullName || 'DG'} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {item.employee?.fullName}
                      </p>
                      <p className="text-xs text-muted">
                        {item.attendanceDate}
                      </p>
                    </div>
                  </div>
                  <StatusPill status={item.approvalStatus} />
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* 7-Day Flat SVG Bar Chart */}
        <Card className="space-y-4">
          <h2 className="text-sm font-semibold text-ink">
            Kehadiran 7 Hari Terakhir
          </h2>
          {isLoading || !data ? (
            <Skeleton className="h-40 w-full" />
          ) : (
            <div className="pt-2">
              <svg
                viewBox="0 0 280 120"
                className="w-full h-40 overflow-visible"
                role="img"
                aria-label="Grafik kehadiran 7 hari terakhir"
              >
                {data.chart.map((c, idx) => {
                  const barH = Math.max(6, (c.count / maxChart) * 80);
                  const x = idx * 40 + 8;
                  const y = 90 - barH;
                  return (
                    <g key={c.date}>
                      <rect
                        x={x}
                        y={y}
                        width={24}
                        height={barH}
                        rx={6}
                        fill="#A62823"
                      />
                      <text
                        x={x + 12}
                        y={y - 5}
                        textAnchor="middle"
                        fontSize="10"
                        fill="#1D1D1F"
                      >
                        {c.count}
                      </text>
                      <text
                        x={x + 12}
                        y={108}
                        textAnchor="middle"
                        fontSize="9"
                        fill="#6E6E73"
                      >
                        {c.date.slice(8)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
