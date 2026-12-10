import React, { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../context/ToastContext';
import { api } from '../../lib/api';
import { Holiday, WorkSettings } from '../../types';

export const AdminPengaturanPage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings', 'work'],
    queryFn: async () => {
      const res = await api.get<{ data: WorkSettings }>('/settings/work');
      return res.data.data;
    },
  });

  const { data: holidays } = useQuery({
    queryKey: ['holidays'],
    queryFn: async () => {
      const res = await api.get<{ data: Holiday[] }>('/holidays');
      return res.data.data;
    },
  });

  const [workStartTime, setWorkStartTime] = useState('08:00:00');
  const [workEndTime, setWorkEndTime] = useState('17:00:00');
  const [lateToleranceMinutes, setLateToleranceMinutes] = useState(15);
  const [saving, setSaving] = useState(false);

  const [holidayDate, setHolidayDate] = useState('');
  const [holidayName, setHolidayName] = useState('');

  useEffect(() => {
    if (settings) {
      setWorkStartTime(settings.workStartTime);
      setWorkEndTime(settings.workEndTime);
      setLateToleranceMinutes(settings.lateToleranceMinutes);
    }
  }, [settings]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch('/settings/work', {
        workStartTime,
        workEndTime,
        lateToleranceMinutes: Number(lateToleranceMinutes),
      });
      showToast('Pengaturan jam kerja disimpan.');
      await queryClient.invalidateQueries({ queryKey: ['settings', 'work'] });
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!holidayDate || !holidayName.trim()) return;
    try {
      await api.post('/holidays', { holidayDate, name: holidayName.trim() });
      showToast('Hari libur ditambahkan.');
      setHolidayDate('');
      setHolidayName('');
      await queryClient.invalidateQueries({ queryKey: ['holidays'] });
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteHoliday = async (id: string) => {
    try {
      await api.delete(`/holidays/${id}`);
      showToast('Hari libur dihapus.');
      await queryClient.invalidateQueries({ queryKey: ['holidays'] });
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink">
          Pengaturan Kerja &amp; Hari Libur
        </h1>
        <p className="text-sm text-muted mt-0.5">
          Atur jam masuk, toleransi keterlambatan, dan kalender libur perusahaan.
        </p>
      </div>

      <Card className="space-y-4">
        <h2 className="text-base font-semibold text-ink">Jam Kerja (WIB)</h2>
        {isLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : (
          <form onSubmit={handleSaveSettings} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                label="Jam Masuk"
                type="time"
                step="1"
                value={workStartTime}
                onChange={(e) => setWorkStartTime(e.target.value)}
              />
              <Input
                label="Jam Pulang"
                type="time"
                step="1"
                value={workEndTime}
                onChange={(e) => setWorkEndTime(e.target.value)}
              />
              <Input
                label="Toleransi (Menit)"
                type="number"
                min={0}
                max={120}
                value={lateToleranceMinutes}
                onChange={(e) => setLateToleranceMinutes(Number(e.target.value))}
              />
            </div>
            <Button type="submit" loading={saving}>
              Simpan Pengaturan
            </Button>
          </form>
        )}
      </Card>

      <Card className="space-y-4">
        <h2 className="text-base font-semibold text-ink">Daftar Hari Libur</h2>
        <form onSubmit={handleAddHoliday} className="flex flex-wrap gap-2">
          <input
            type="date"
            required
            value={holidayDate}
            onChange={(e) => setHolidayDate(e.target.value)}
            className="min-h-[44px] px-3 rounded-control border border-hairline text-sm"
          />
          <input
            type="text"
            required
            placeholder="Nama hari libur..."
            value={holidayName}
            onChange={(e) => setHolidayName(e.target.value)}
            className="flex-1 min-w-[180px] min-h-[44px] px-3 rounded-control border border-hairline text-sm"
          />
          <Button type="submit">
            <Plus className="w-4 h-4" />
            <span>Tambah</span>
          </Button>
        </form>

        <div className="divide-y divide-hairline">
          {(holidays ?? []).map((h) => (
            <div
              key={h.id}
              className="py-2.5 flex items-center justify-between text-sm"
            >
              <div>
                <p className="font-medium">{h.name}</p>
                <p className="text-xs text-muted tabular-nums">
                  {h.holidayDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteHoliday(h.id)}
                aria-label="Hapus hari libur"
                className="p-2 text-[#B42318] hover:bg-[#B42318]/10 rounded-lg"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
