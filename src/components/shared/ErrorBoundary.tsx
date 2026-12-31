import React from 'react';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';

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
    return {
      hasError: true,
      message: error?.message || 'Une erreur inattendue est survenue.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('App ErrorBoundary caught:', error);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    let friendly =
      'Une erreur technique inattendue s’est produite. Vos données locales sont conservées.';
    try {
      const parsed = JSON.parse(this.state.message) as {
        error?: string;
        operationType?: string;
      };
      if (parsed.error && parsed.operationType) {
        friendly =
          parsed.error.toLowerCase().includes('permission')
            ? 'Accès refusé par la sécurité Cloud. Vérifiez votre compte ou vos autorisations.'
            : 'La communication avec le service Cloud a été interrompue. Vérifiez votre connexion puis réessayez.';
      }
    } catch {
      if (
        this.state.message &&
        this.state.message.length < 180 &&
        !this.state.message.includes('{') &&
        !this.state.message.includes('at ')
      ) {
        friendly = this.state.message;
      }
    }

    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#F7F3EB] p-4 sm:p-6 text-petrol-900">
        <div className="max-w-md w-full rounded-[28px] bg-white p-6 sm:p-8 shadow-xl border border-petrol-900/10 space-y-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-xl font-extrabold">
            Oups, un incident est survenu
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 break-words">
            {friendly}
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-petrol-800 px-5 text-sm font-bold text-white cursor-pointer hover:bg-petrol-700"
            >
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Recharger l’application</span>
            </button>
            <button
              type="button"
              onClick={() => {
                window.history.replaceState({}, '', '/');
                window.location.reload();
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-petrol-200 bg-white px-5 text-sm font-bold text-petrol-900 cursor-pointer hover:bg-petrol-50"
            >
              <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Retour à l’accueil</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
