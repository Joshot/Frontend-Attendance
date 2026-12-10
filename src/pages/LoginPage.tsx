import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Wordmark } from '../components/ui/Wordmark';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState(
    () => localStorage.getItem('dexa_saved_email') || '',
  );
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password, rememberMe);
      navigate(user.role === 'ADMIN_HRD' ? '/admin' : '/absen');
    } catch (err: any) {
      setError(err.message || 'Email atau password salah.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col md:flex-row">
      {/* Left Brand Panel (Desktop) / Top Header (Mobile) */}
      <div className="bg-brand text-[#FFFEFC] px-6 pt-12 pb-16 md:pb-12 md:w-1/2 md:flex md:flex-col md:justify-between md:p-12">
        <div className="max-w-md mx-auto md:mx-0">
          <Wordmark variant="on-red" size="lg" />
          <p className="mt-3 text-sm md:text-base text-white/85 leading-relaxed">
            Portal Absensi Work From Home &amp; Monitoring Kehadiran Karyawan.
          </p>
        </div>
        <p className="hidden md:block text-xs text-white/60">
          © 2026 Dexa Group
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 bg-background -mt-6 md:mt-0 rounded-t-[28px] md:rounded-none px-6 py-8 md:p-12 flex flex-col justify-center">
        <div className="w-full max-w-sm mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink">
              Masuk ke Akun
            </h1>
            <p className="mt-1 text-sm text-muted">
              Gunakan akun perusahaan yang dikelola oleh Admin HRD.
            </p>
          </div>

          {error && (
            <div className="px-4 py-3 rounded-control bg-[#B42318]/10 text-xs font-medium text-[#B42318]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Perusahaan"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@dexagroup.com"
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-muted">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 rounded-control border border-hairline bg-surface text-ink placeholder:text-tertiary focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? 'Sembunyikan password' : 'Lihat password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-muted hover:text-ink"
                >
                  {showPw ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-muted cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded accent-brand"
              />
              <span>Ingat saya</span>
            </label>

            <Button
              type="submit"
              loading={submitting}
              className="w-full"
              size="lg"
            >
              Masuk
            </Button>
          </form>

          <p className="text-center text-xs text-muted">
            Belum memiliki akun? Hubungi Admin HRD Dexa Group.
          </p>
          <p className="md:hidden text-center text-xs text-tertiary pt-4">
            © 2026 Dexa Group
          </p>
        </div>
      </div>
    </div>
  );
};
