import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background text-on-background flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-surface-container-lowest border border-outline-variant rounded-[20px] p-6 space-y-4 ambient-shadow">
            <div className="flex items-center gap-2 text-primary">
              <span className="material-symbols-outlined">spa</span>
              <h1 className="font-serif text-xl font-semibold text-on-surface">
                12-Week Bloom paused
              </h1>
            </div>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Something interrupted your session. Please reload to return to your rhythm.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full py-3 px-5 rounded-full bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
