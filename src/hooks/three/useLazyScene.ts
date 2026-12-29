import { DependencyList, useEffect, useRef, useState } from 'react';

export interface DisposableScene {
  dispose: () => void;
}

export type SceneStatus = 'loading' | 'ready' | 'failed';

/**
 * Mounts a WebGL scene once its canvas exists. The scene module is imported by
 * `mount`, so three.js stays out of the page bundle. Disposes on unmount, also
 * when the scene arrives after the component left (StrictMode mounts twice).
 */
export function useLazyScene<S extends DisposableScene>(
  mount: (canvas: HTMLCanvasElement) => Promise<S | null>,
  deps: DependencyList
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<S | null>(null);
  const [status, setStatus] = useState<SceneStatus>('loading');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let alive = true;
    let scene: S | null = null;
    setStatus('loading');
    mount(canvas)
      .then((mounted) => {
        if (!alive) {
          mounted?.dispose();
          return;
        }
        scene = mounted;
        sceneRef.current = mounted;
        setStatus(mounted ? 'ready' : 'failed');
      })
      .catch(() => {
        if (alive) setStatus('failed');
      });
    return () => {
      alive = false;
      scene?.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { canvasRef, sceneRef, status };
}
