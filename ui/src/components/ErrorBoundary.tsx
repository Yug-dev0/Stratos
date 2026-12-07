import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an unhandled error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <div className="bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl p-6 shadow-sm space-y-4 my-6">
          <div className="flex items-center gap-3 text-[#BA1A1A]">
            <span className="material-symbols-outlined text-[22px]">warning</span>
            <h3 className="font-bold text-base font-title">Rendering Notice</h3>
          </div>
          <p className="text-xs text-[#5B4041]">
            A temporary component error occurred while rendering this view.
          </p>
          {this.state.error && (
            <div className="bg-white p-3 rounded-lg border border-[#E3BDBF] text-xs font-mono text-[#93000A] overflow-x-auto">
              {this.state.error.message}
            </div>
          )}
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null });
              if (this.props.onReset) this.props.onReset();
            }}
            className="px-5 py-2 bg-[#95002A] hover:bg-[#BE123C] text-white font-semibold rounded-full text-xs transition cursor-pointer font-label"
          >
            Reset View &amp; Return to Console
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
