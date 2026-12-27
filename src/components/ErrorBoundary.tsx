import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 space-y-4">
            <h1 className="font-display text-xl font-bold text-slate-900">
              Unable to complete request
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {this.state.message.startsWith('{')
                ? 'A database permission or validation rule prevented this action. Please sign in with an authorized account or reload the page.'
                : this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.history.pushState({}, '', '/');
                window.dispatchEvent(new PopStateEvent('popstate'));
              }}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#1E7E8B] hover:bg-[#155E68] rounded-lg cursor-pointer transition-colors"
            >
              Return to StudiesCorner Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
