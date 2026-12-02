import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error?.message || 'Erro inesperado ao renderizar.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#08060f] text-[#efe6d2] flex flex-col items-center justify-center px-6 text-center">
          <h1 className="text-2xl font-bold mb-3" style={{ fontFamily: 'Cinzel Decorative, serif' }}>
            Algo perturbou o Véu
          </h1>
          <p className="text-sm text-[#c2b8d6]/80 max-w-md mb-6">
            {this.state.errorMessage}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2.5 rounded bg-[#f2a54a] text-[#08060f] font-bold text-xs uppercase tracking-wider"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            Recarregar página
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
