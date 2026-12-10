import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';

export const ProfilPage: React.FC = () => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch('/auth/change-password', {
        currentPassword,
        newPassword,
      });
      showToast('Password berhasil diperbarui.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink">
          Profil Karyawan
        </h1>
        <p className="text-sm text-muted mt-0.5">
          Data diri dikelola oleh Admin HRD Dexa Group.
        </p>
      </div>

      <Card className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-xs text-muted">Kode Karyawan</p>
          <p className="font-medium mt-0.5">{user?.employeeCode}</p>
        </div>
        <div>
          <p className="text-xs text-muted">Nama Lengkap</p>
          <p className="font-medium mt-0.5">{user?.fullName}</p>
        </div>
        <div>
          <p className="text-xs text-muted">Email</p>
          <p className="font-medium mt-0.5">{user?.email}</p>
        </div>
        <div>
          <p className="text-xs text-muted">Departemen &amp; Jabatan</p>
          <p className="font-medium mt-0.5">
            {user?.department} · {user?.position}
          </p>
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-base font-semibold text-ink">Ubah Password</h2>
        <form onSubmit={handleChangePassword} className="space-y-3">
          <Input
            label="Password Saat Ini"
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <Input
            label="Password Baru (minimal 6 karakter)"
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <Button type="submit" loading={saving}>
            Simpan Password
          </Button>
        </form>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-ink">Keluar dari Akun</p>
            <p className="text-xs text-muted">
              Akhiri sesi Anda di perangkat ini.
            </p>
          </div>
          <Button variant="secondary" onClick={handleLogout}>
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </Button>
        </div>
      </Card>
    </div>
  );
};
