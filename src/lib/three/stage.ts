import * as THREE from 'three';

export interface Stage {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  isStill: () => boolean;
  isCoarse: boolean;
  dispose: () => void;
}

export interface StageOptions {
  canvas: HTMLCanvasElement;
  fov?: number;
  /** Sharper than usual, for a scene that is small or has text to read. */
  maxPixelRatio?: number;
  /** Drawn larger and scaled down on plain screens: small text stays clean. */
  minPixelRatio?: number;
  onFrame: (dt: number, t: number) => void;
  onResize?: (width: number, height: number) => void;
}

export function disposeObject(root: THREE.Object3D): void {
  root.traverse((node) => {
    const mesh = node as THREE.Mesh;
    mesh.geometry?.dispose();
    const materials = ([] as THREE.Material[]).concat(mesh.material ?? []);
    for (const material of materials) {
      for (const value of Object.values(material)) {
        if (value instanceof THREE.Texture) value.dispose();
      }
      material.dispose();
    }
  });
}

/**
 * One renderer per canvas. It pauses while the canvas is off screen or the tab
 * is hidden, and freezes time (but keeps rendering) with reduced motion.
 */
export function createStage({
  canvas,
  fov = 32,
  maxPixelRatio,
  minPixelRatio = 1,
  onFrame,
  onResize,
}: StageOptions): Stage | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let still = motion.matches;
  const onMotion = () => {
    still = motion.matches;
  };
  motion.addEventListener('change', onMotion);
  const isCoarse = window.matchMedia('(pointer: coarse)').matches;

  renderer.setPixelRatio(
    Math.min(
      Math.max(window.devicePixelRatio, minPixelRatio),
      maxPixelRatio ?? (isCoarse ? 1.5 : 1.75)
    )
  );
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
  const box = canvas.parentElement ?? canvas;

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = box;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    onResize?.(w, h);
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(box);

  let raf = 0;
  let last = 0;
  let t = 0;
  let onScreen = true;
  let lost = false;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((now - (last || now)) / 1000, 0.05);
    last = now;
    if (!still) t += dt;
    onFrame(dt, t);
    renderer.render(scene, camera);
  };
  const sync = () => {
    cancelAnimationFrame(raf);
    last = 0;
    if (onScreen && !document.hidden && !lost)
      raf = requestAnimationFrame(loop);
  };
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  });
  io.observe(box);
  document.addEventListener('visibilitychange', sync);
  const onLost = (e: Event) => {
    e.preventDefault();
    lost = true;
    sync();
  };
  canvas.addEventListener('webglcontextlost', onLost);

  return {
    renderer,
    scene,
    camera,
    isStill: () => still,
    isCoarse,
    dispose: () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      motion.removeEventListener('change', onMotion);
      document.removeEventListener('visibilitychange', sync);
      canvas.removeEventListener('webglcontextlost', onLost);
      disposeObject(scene);
      renderer.dispose();
    },
  };
}

/** Pointer position in normalised device coordinates (-1..1). */
export function pointerNdc(
  e: PointerEvent | MouseEvent,
  canvas: HTMLCanvasElement,
  out: THREE.Vector2
): THREE.Vector2 {
  const r = canvas.getBoundingClientRect();
  return out.set(
    ((e.clientX - r.left) / r.width) * 2 - 1,
    -((e.clientY - r.top) / r.height) * 2 + 1
  );
}
