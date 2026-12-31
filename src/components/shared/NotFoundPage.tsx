import { Compass, Home, ArrowLeft } from 'lucide-react';

export interface NotFoundPageProps {
  requestedPath?: string;
  onGoHome: () => void;
}

export function NotFoundPage({ requestedPath, onGoHome }: NotFoundPageProps) {
  return (
    <main className="min-h-dvh flex items-center justify-center bg-[#F7F3EB] px-4 py-12 text-petrol-950">
      <div className="w-full max-w-lg rounded-[32px] border border-petrol-900/10 bg-white p-6 sm:p-10 shadow-xl text-center space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-apricot-100 text-apricot-700">
          <Compass className="h-8 w-8" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-apricot-600">
            Erreur 404
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-petrol-950">
            Page introuvable
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            La page que vous recherchez n’existe pas, a été déplacée ou l’adresse saisie est incorrecte.
          </p>
          {requestedPath && (
            <p className="mx-auto max-w-full truncate rounded-xl bg-petrol-50 px-3 py-1.5 font-mono text-xs text-petrol-800">
              {requestedPath}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={onGoHome}
            className="btn-amber inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-apricot-500 px-6 text-sm font-extrabold text-petrol-950 hover:bg-apricot-400 transition cursor-pointer"
          >
            <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Retour à l’accueil</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined' && window.history.length > 1) {
                window.history.back();
              } else {
                onGoHome();
              }
            }}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-petrol-200 bg-white px-5 text-sm font-bold text-petrol-900 hover:bg-petrol-50 transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Page précédente</span>
          </button>
        </div>
      </div>
    </main>
  );
}
