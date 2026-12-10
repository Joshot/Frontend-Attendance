import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';

export interface PendingSummary {
  total: number;
  checkIn: number;
  checkOut: number;
}

export function usePendingSummary() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'ADMIN_HRD';
  const prevTotalRef = useRef<number | null>(null);

  const query = useQuery({
    queryKey: ['admin', 'approvals', 'summary'],
    enabled: isAdmin,
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const res = await api.get<{ data: PendingSummary }>(
        '/admin/approvals/summary',
      );
      return res.data.data;
    },
  });

  useEffect(() => {
    if (!isAdmin) return;
    const total = query.data?.total ?? 0;
    document.title = total > 0 ? `(${total}) Dexa Group` : 'Dexa Group — Absensi WFH';

    if (prevTotalRef.current !== null && total > prevTotalRef.current) {
      const diff = total - prevTotalRef.current;
      showToast(`Ada ${diff} absen baru menunggu persetujuan`);
    }
    if (query.data) {
      prevTotalRef.current = total;
    }
  }, [query.data, isAdmin, showToast]);

  return query;
}
