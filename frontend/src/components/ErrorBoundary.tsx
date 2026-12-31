import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[WorkTrack UI Error]', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F4F7FB] p-6">
          <div className="w-full max-w-md rounded-[28px] border border-[#DCE7F3] bg-white p-8 text-center shadow-lg">
            <h1 className="text-xl font-extrabold text-[#0B192C]">Something went wrong</h1>
            <p className="mt-2 text-sm font-medium text-[#475569]">
              Your attendance data is safely stored. Click below to reload WorkTrack.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="wt-btn-primary mt-5"
            >
              Reload WorkTrack
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
