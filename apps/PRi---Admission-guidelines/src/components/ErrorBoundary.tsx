import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('App error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError && this.state.error) {
      return (
        <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center p-8">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-red-200 dark:border-red-800 p-8 max-w-2xl">
            <h1 className="text-xl font-bold text-red-700 dark:text-red-400 mb-4">Algo ha fallado</h1>
            <p className="text-slate-600 dark:text-slate-400 mb-4">{this.state.error.message}</p>
            <pre className="bg-slate-100 dark:bg-slate-800 p-4 rounded text-xs overflow-auto max-h-40 text-slate-800 dark:text-slate-300">
              {this.state.error.stack}
            </pre>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 font-medium transition-colors"
            >
              Recargar página
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
