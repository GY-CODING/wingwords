import { act, render, screen } from '@testing-library/react';
import React from 'react';
import { DisposableScene, useLazyScene } from './useLazyScene';

type Mount = (canvas: HTMLCanvasElement) => Promise<DisposableScene | null>;

function Probe({
  mount,
  withCanvas = true,
  dep = 0,
}: {
  mount: Mount;
  withCanvas?: boolean;
  dep?: number;
}) {
  const { canvasRef, sceneRef, status } = useLazyScene(mount, [dep]);
  return (
    <div>
      {withCanvas && <canvas ref={canvasRef} />}
      <span data-testid="status">{status}</span>
      <span data-testid="scene">{sceneRef.current ? 'yes' : 'no'}</span>
    </div>
  );
}

const flush = () =>
  act(async () => {
    await Promise.resolve();
  });

describe('useLazyScene', () => {
  it('mounts the scene on the canvas and disposes it on unmount', async () => {
    const scene = { dispose: jest.fn() };
    const mount = jest.fn().mockResolvedValue(scene);
    const { unmount } = render(<Probe mount={mount} />);
    await flush();
    expect(mount).toHaveBeenCalledWith(expect.any(HTMLCanvasElement));
    expect(screen.getByTestId('status').textContent).toBe('ready');
    unmount();
    expect(scene.dispose).toHaveBeenCalledTimes(1);
  });

  it('reports failure when there is no WebGL or the import fails', async () => {
    const { rerender } = render(
      <Probe mount={jest.fn().mockResolvedValue(null)} />
    );
    await flush();
    expect(screen.getByTestId('status').textContent).toBe('failed');
    rerender(
      <Probe mount={jest.fn().mockRejectedValue(new Error('x'))} dep={1} />
    );
    await flush();
    expect(screen.getByTestId('status').textContent).toBe('failed');
  });

  it('disposes a scene that arrives after unmount', async () => {
    const scene = { dispose: jest.fn() };
    let resolve: (s: DisposableScene) => void = () => undefined;
    const mount = jest.fn(
      () => new Promise<DisposableScene>((r) => (resolve = r))
    );
    const { unmount } = render(<Probe mount={mount} />);
    unmount();
    await act(async () => resolve(scene));
    expect(scene.dispose).toHaveBeenCalledTimes(1);

    let resolveNull: (s: null) => void = () => undefined;
    const empty = render(
      <Probe mount={() => new Promise<null>((r) => (resolveNull = r))} />
    );
    empty.unmount();
    await act(async () => resolveNull(null));
  });

  it('ignores a failure after unmount and waits without a canvas', async () => {
    let reject: (e: Error) => void = () => undefined;
    const late = jest.fn(
      () => new Promise<DisposableScene>((_, r) => (reject = r))
    );
    const { unmount } = render(<Probe mount={late} />);
    unmount();
    await act(async () => reject(new Error('late')));
    const never = jest.fn();
    render(<Probe mount={never} withCanvas={false} />);
    expect(never).not.toHaveBeenCalled();
  });
});
