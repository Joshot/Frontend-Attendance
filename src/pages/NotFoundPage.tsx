import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center p-6 text-center space-y-4">
      <p className="text-5xl font-semibold tracking-tight text-brand">404</p>
      <h1 className="text-xl font-semibold text-ink">Halaman tidak ditemukan</h1>
      <p className="text-sm text-muted max-w-xs">
        Halaman yang Anda cari tidak tersedia atau telah dipindahkan.
      </p>
      <Link to="/">
        <Button>Kembali ke Beranda</Button>
      </Link>
    </div>
  );
};
