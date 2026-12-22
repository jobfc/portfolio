import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected rendering error.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#050505] px-6 text-center text-[#f5f5f7]">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#71717a]">
            System Recovery
          </p>
          <h1 className="mt-4 font-display text-2xl font-medium">
            Something went wrong while rendering this view.
          </h1>
          <p className="mt-3 max-w-md text-sm text-[#a1a1aa]">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.assign('/')}
            className="mt-6 border border-[#32323c] bg-[#0f0f12] px-4 py-2 text-xs font-medium text-white transition hover:border-[#3b82f6]"
          >
            Return Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
