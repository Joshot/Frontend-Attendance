import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center p-6 text-center space-y-3">
          <p className="text-lg font-semibold text-ink">Terjadi Kesalahan</p>
          <p className="text-xs text-muted max-w-md">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-control bg-brand text-[#FFFEFC] text-sm font-medium"
          >
            Muat Ulang
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
