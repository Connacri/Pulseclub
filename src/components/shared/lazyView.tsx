import { lazy, Suspense, type ComponentProps, type ComponentType } from 'react';

const Skeleton = () => (
  <div role="status" aria-label="Chargement" className="space-y-3 p-4 animate-pulse">
    <div className="h-6 w-1/2 rounded-lg bg-petrol-300/40" />
    <div className="h-28 rounded-2xl bg-petrol-300/30" />
    <div className="h-28 rounded-2xl bg-petrol-300/30" />
  </div>
);

/** Charge un écran seulement quand il est affiché. */
export function lazyView<M, K extends keyof M>(load: () => Promise<M>, name: K) {
  type C = M[K] extends ComponentType<any> ? M[K] : never;
  const View = lazy(() => load().then((m) => ({ default: m[name] as C })));
  return (props: ComponentProps<C>) => (
    <Suspense fallback={<Skeleton />}>
      <View {...(props as any)} />
    </Suspense>
  );
}
