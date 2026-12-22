import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Erro inesperado.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
          <div className="bg-white border border-red-200 rounded-xl shadow-sm p-8 max-w-md w-full text-center space-y-4">
            <h1 className="text-2xl font-bold text-gray-900">Algo deu errado</h1>
            <p className="text-sm text-gray-600">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-brand-orange text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-brand-orange-dark transition-colors"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
