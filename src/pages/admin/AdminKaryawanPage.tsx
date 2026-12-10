import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { KeyRound, Plus, Search } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Sheet } from '../../components/ui/Sheet';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../context/ToastContext';
import { api } from '../../lib/api';
import { PaginationMeta, User, UserRole } from '../../types';

const emptyForm = {
  fullName: '',
  email: '',
  birthDate: '',
  role: 'EMPLOYEE' as UserRole,
  department: '',
  position: '',
  phone: '',
};

export const AdminKaryawanPage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'employees', search, statusFilter, page],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: '15',
      });
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter) params.set('status', statusFilter);
      const res = await api.get<{ data: User[]; meta: PaginationMeta }>(
        `/employees?${params.toString()}`,
      );
      return res.data;
    },
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setSheetOpen(true);
  };

  const openEdit = (emp: User) => {
    setEditing(emp);
    setForm({
      fullName: emp.fullName,
      email: emp.email,
      birthDate: '',
      role: emp.role,
      department: emp.department,
      position: emp.position,
      phone: emp.phone || '',
    });
    setSheetOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const { birthDate: _bd, ...rest } = form;
        await api.patch(`/employees/${editing.id}`, rest);
        showToast('Data karyawan diperbarui.');
      } else {
        await api.post('/employees', form);
        showToast('Karyawan baru berhasil ditambahkan.');
      }
      setSheetOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'employees'] });
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (emp: User) => {
    try {
      await api.patch(`/employees/${emp.id}/status`, {
        isActive: !emp.isActive,
      });
      showToast(
        emp.isActive ? 'Akun dinonaktifkan.' : 'Akun diaktifkan kembali.',
      );
      await queryClient.invalidateQueries({ queryKey: ['admin', 'employees'] });
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleResetPassword = async (emp: User) => {
    const pw = prompt(`Masukkan password baru untuk ${emp.fullName} (min 6 karakter):`);
    if (!pw || pw.length < 6) return;
    try {
      await api.post(`/employees/${emp.id}/reset-password`, {
        newPassword: pw,
      });
      showToast('Password berhasil direset.');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const employees = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink">
            Master Data Karyawan
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Kelola akun karyawan dan hak akses Dexa Group.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" />
          <span>Tambah Karyawan</span>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari nama, kode, atau email..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-control border border-hairline bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-brand/25"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="w-auto"
        >
          <option value="">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Nonaktif</option>
        </Select>
      </div>

      {/* List */}
      <Card padding="none" className="overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : employees.length === 0 ? (
          <EmptyState
            title="Tidak ada karyawan"
            description="Ubah kata kunci pencarian atau filter status."
          />
        ) : (
          <div className="divide-y divide-hairline">
            {employees.map((emp) => (
              <div
                key={emp.id}
                className="p-4 md:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={emp.fullName} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold truncate">
                        {emp.fullName}
                      </p>
                      <span className="text-[11px] font-medium text-muted">
                        {emp.employeeCode}
                      </span>
                    </div>
                    <p className="text-xs text-muted truncate">
                      {emp.position} · {emp.department} · {emp.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => openEdit(emp)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleResetPassword(emp)}
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Reset PW</span>
                  </Button>
                  <Button
                    size="sm"
                    variant={emp.isActive ? 'secondary' : 'primary'}
                    onClick={() => handleToggleStatus(emp)}
                  >
                    {emp.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-muted">
          <span>
            Halaman {meta.page} dari {meta.totalPages} ({meta.total} karyawan)
          </span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Sebelumnya
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Berikutnya
            </Button>
          </div>
        </div>
      )}

      {/* Add/Edit Sheet */}
      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editing ? 'Edit Karyawan' : 'Tambah Karyawan Baru'}
      >
        <form onSubmit={handleSave} className="space-y-3">
          <Input
            label="Nama Lengkap"
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />
          <Input
            label="Email Perusahaan"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          {!editing && (
            <Input
              label="Tanggal Lahir (Password Default: DDMMYYYY)"
              type="date"
              value={form.birthDate}
              onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
            />
          )}
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Departemen (Opsional)"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            />
            <Input
              label="Jabatan (Opsional)"
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Role"
              value={form.role}
              onChange={(e) =>
                setForm({ ...form, role: e.target.value as UserRole })
              }
            >
              <option value="EMPLOYEE">Karyawan</option>
              <option value="ADMIN_HRD">Admin HRD</option>
            </Select>
            <Input
              label="Telepon (Opsional)"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setSheetOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" loading={saving}>
              Simpan
            </Button>
          </div>
        </form>
      </Sheet>
    </div>
  );
};
