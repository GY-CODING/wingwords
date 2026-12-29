import * as THREE from 'three';
import { parseHex, shade } from '@/utils/three/color';
import { createStage, pointerNdc } from './stage';
import {
  BookLook,
  canvasTexture,
  drawnCover,
  fontReady,
  loadTexture,
} from './textures';

export interface ReadingSceneBook extends BookLook {
  id: string;
  coverUrl: string | null;
  /** 0..1 */
  progress: number;
}

export interface ReadingScene {
  setBook: (book: ReadingSceneBook) => void;
  dispose: () => void;
}

export interface ReadingSceneOptions {
  font: string;
  onHover?: (hovering: boolean) => void;
}

const W = 3;
const H = 4.4;
const D = 0.62;
const LEAVES = 7;
const GLYPHS = 'WingwordsLeerabcdeflmnorstuvy'.split('');

function pageTextures() {
  const edge = canvasTexture(64, 512, (g, w, h) => {
    g.fillStyle = '#efe9df';
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 2) {
      g.fillStyle = `rgba(120,100,80,${0.05 + ((x * 37) % 9) / 100})`;
      g.fillRect(x, 0, 1, h);
    }
  });
  const text = canvasTexture(512, 760, (g, w, h) => {
    g.fillStyle = '#f3eee6';
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(40,30,50,.5)';
    for (let y = 70, i = 0; y < h - 60; y += 22, i++) {
      g.fillRect(56, y, i % 7 === 0 ? 220 : 360 + ((i * 13) % 30), 6);
    }
  });
  return { edge, text };
}

/** A hardcover whose cover and pages open like wings while the pointer is on it. */
export async function mountReadingScene(
  canvas: HTMLCanvasElement,
  { font, onHover }: ReadingSceneOptions
): Promise<ReadingScene | null> {
  await fontReady(font);
  const state = { open: 0, spin: 0, swapping: false, hovering: false };
  const aim = new THREE.Vector2();
  let wanted: ReadingSceneBook | null = null;
  let shown: ReadingSceneBook | null = null;
  let progress = 0;

  const book = new THREE.Group();
  let cam: THREE.PerspectiveCamera | null = null;
  // Wide hero: the book sits on the left and the text on the right.
  const layout = { x: 0, s: 1 };
  const fit = (w: number, h: number) => {
    const wide = w > 900;
    layout.x = wide ? -Math.min(4.2, (w / h) * 1.9) : 0;
    layout.s = wide ? 0.92 : 0.8;
    cam?.position.set(0, 0.4, w / h < 0.9 ? 17 : 14);
  };
  const stage = createStage({
    canvas,
    fov: 30,
    onFrame: (dt, t) => frame(dt, t),
    onResize: (w, h) => fit(w, h),
  });
  if (!stage) return null;
  const { scene, camera, isStill } = stage;
  cam = camera;
  fit(canvas.clientWidth || 1, canvas.clientHeight || 1);

  scene.add(new THREE.HemisphereLight(0xd9c8ff, 0x0a0710, 0.75));
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(4, 6, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);
  const rim = new THREE.PointLight(0x9333ea, 80, 20, 2);
  rim.position.set(-4, 2, -3);
  scene.add(rim);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.ShadowMaterial({ opacity: 0.3 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.9;
  floor.receiveShadow = true;
  scene.add(floor);

  const pages = pageTextures();
  const paper = new THREE.MeshStandardMaterial({
    color: 0xf3eee6,
    roughness: 0.9,
  });
  const edge = new THREE.MeshStandardMaterial({
    map: pages.edge,
    roughness: 0.95,
  });
  const block = new THREE.Mesh(
    new THREE.BoxGeometry(W - 0.12, H - 0.14, D - 0.1),
    [
      edge,
      paper,
      edge,
      edge,
      new THREE.MeshStandardMaterial({ map: pages.text, roughness: 0.9 }),
      paper,
    ]
  );
  block.position.x = 0.04;
  const board = new THREE.MeshStandardMaterial({
    color: 0x4a1d5e,
    roughness: 0.6,
  });
  const coverMat = new THREE.MeshStandardMaterial({
    roughness: 0.5,
    metalness: 0.05,
  });
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.05), board);
  back.position.z = -D / 2;
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.06, H, D + 0.05), board);
  spine.position.x = -W / 2;
  const hinge = new THREE.Group();
  hinge.position.set(-W / 2, 0, D / 2);
  const front = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.05), [
    board,
    board,
    board,
    board,
    coverMat,
    paper,
  ]);
  front.position.x = W / 2;
  hinge.add(front);
  for (const mesh of [block, back, spine, front]) mesh.castShadow = true;
  book.add(block, back, spine, hinge);
  scene.add(book);

  const leafMat = new THREE.MeshStandardMaterial({
    map: pages.text,
    roughness: 0.9,
    side: THREE.DoubleSide,
    emissive: 0x2a2233,
  });
  const leaves = Array.from({ length: LEAVES }, (_, i) => {
    const geo = new THREE.PlaneGeometry(W - 0.16, H - 0.18, 18, 1);
    geo.translate((W - 0.16) / 2, 0, 0);
    const mesh = new THREE.Mesh(geo, leafMat);
    mesh.castShadow = true;
    const pivot = new THREE.Group();
    pivot.position.set(-W / 2 + 0.03, 0, D / 2 - 0.06 - i * 0.012);
    pivot.add(mesh);
    book.add(pivot);
    return {
      pivot,
      geo,
      base: Float32Array.from(geo.attributes.position.array),
      phase: i * 0.6,
    };
  });

  const ribbon = new THREE.Mesh(
    new THREE.PlaneGeometry(0.12, 0.9, 1, 10),
    new THREE.MeshStandardMaterial({
      color: 0x9333ea,
      emissive: 0x3b0764,
      roughness: 0.5,
      side: THREE.DoubleSide,
    })
  );
  ribbon.geometry.translate(0, -0.45, 0);
  ribbon.position.set(0, -H / 2 + 0.1, D / 2 - 0.2);
  book.add(ribbon);

  const glyphTextures = GLYPHS.map((ch) =>
    canvasTexture(64, 64, (g) => {
      g.fillStyle = '#fff';
      g.font = `italic 46px ${font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(ch, 32, 34);
    })
  );
  const motes = Array.from({ length: stage.isCoarse ? 24 : 48 }, (_, i) => {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glyphTextures[i % glyphTextures.length],
        color: i % 3 ? 0xc084fc : 0xf4f1f8,
        transparent: true,
        opacity: 0.1 + ((i * 7) % 10) / 40,
        depthWrite: false,
      })
    );
    const a = (i / 48) * Math.PI * 2;
    const r = 3.4 + ((i * 11) % 9) * 0.5;
    sprite.position.set(
      Math.cos(a) * r,
      ((i * 17) % 14) / 2 - 3.5,
      Math.sin(a) * r * 0.5 - 2.5
    );
    sprite.scale.setScalar(0.2 + ((i * 5) % 6) / 20);
    sprite.userData = {
      y: sprite.position.y,
      speed: 0.15 + ((i * 3) % 7) / 18,
      phase: i,
    };
    scene.add(sprite);
    return sprite;
  });

  const applyLook = (b: ReadingSceneBook) => {
    const color = parseHex(b.color);
    board.color.set(shade(color, -0.15));
    coverMat.map?.dispose();
    coverMat.map = drawnCover(b, font);
    coverMat.needsUpdate = true;
    shown = b;
    if (!b.coverUrl) return;
    loadTexture(b.coverUrl)
      .then((texture) => {
        if (shown?.id !== b.id) return texture.dispose();
        coverMat.map?.dispose();
        coverMat.map = texture;
        coverMat.needsUpdate = true;
      })
      .catch(() => undefined);
  };

  // Fixed hover zone: the open book slides away from the cursor, and testing
  // the book itself made it close again under a still pointer.
  const zone = new THREE.Mesh(
    new THREE.BoxGeometry(W * 2.3, H * 1.15, D * 2),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  zone.position.set(0.9, 0.1, 0);
  scene.add(zone);

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const onMove = (e: PointerEvent) => {
    pointerNdc(e, canvas, ndc);
    aim.copy(ndc);
    ray.setFromCamera(ndc, camera);
    const hovering = ray.intersectObject(zone).length > 0;
    if (hovering !== state.hovering) {
      state.hovering = hovering;
      onHover?.(hovering);
    }
  };
  const onLeave = () => {
    aim.set(0, 0);
    if (state.hovering) onHover?.((state.hovering = false));
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);

  function frame(dt: number, t: number) {
    const still = isStill();
    if (wanted && wanted.id !== shown?.id && !state.swapping)
      state.swapping = true;
    if (state.swapping && wanted) {
      state.spin += still ? Math.PI : dt * 7;
      if (state.spin >= Math.PI / 2 && shown?.id !== wanted.id)
        applyLook(wanted);
      if (state.spin >= Math.PI)
        Object.assign(state, { spin: 0, swapping: false });
    }
    const ease = still ? 1 : 1 - Math.exp(-dt * 3);
    state.open += ((state.hovering ? 1 : 0) - state.open) * ease;
    progress += ((wanted?.progress ?? 0) - progress) * ease;
    const { open } = state;
    book.position.x +=
      (layout.x + open * 1.3 - book.position.x) *
      (still ? 1 : 1 - Math.exp(-dt * 5));
    book.scale.setScalar(layout.s);
    zone.position.x = layout.x + 0.9 * layout.s;
    zone.scale.setScalar(layout.s);
    book.position.y = still ? 0.1 : 0.1 + Math.sin(t * 1.1) * 0.12;
    book.rotation.y =
      0.62 - open * 0.8 + aim.x * 0.3 + (state.swapping ? state.spin * 2 : 0);
    book.rotation.x = -0.08 - aim.y * 0.2;
    hinge.rotation.y = -open * 2.55;
    leaves.forEach((leaf, i) => {
      const f = i / (LEAVES - 1);
      const flap = still ? 0 : Math.sin(t * 3.2 + leaf.phase) * 0.16 * open;
      leaf.pivot.rotation.y = -open * (0.35 + f * 1.95) - flap;
      const pos = leaf.geo.attributes.position;
      for (let v = 0; v < pos.count; v++) {
        const u = leaf.base[v * 3] / (W - 0.16);
        pos.setZ(
          v,
          Math.sin(u * Math.PI) * 0.35 * open * (0.4 + f) + u * u * flap * 1.2
        );
      }
      pos.needsUpdate = true;
    });
    ribbon.position.x = -W / 2 + 0.25 + progress * (W - 0.5);
    for (const sprite of motes) {
      const { y, speed, phase } = sprite.userData as {
        y: number;
        speed: number;
        phase: number;
      };
      if (!still) sprite.position.y = y + ((t * speed + phase) % 7) - 3.5;
    }
    rim.intensity = 80 + open * 60;
  }

  return {
    setBook: (b) => {
      wanted = b;
      if (!shown) applyLook(b);
    },
    dispose: () => {
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      stage.dispose();
    },
  };
}
