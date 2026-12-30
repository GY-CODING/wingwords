import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { inkFor, parseHex, shade } from '@/utils/three/color';
import { bookThickness } from '@/utils/three/shelfLayout';
import { createStage, pointerNdc } from './stage';
import {
  BookLook,
  canvasTexture,
  coverSpine,
  drawnCover,
  drawnSpine,
  fontReady,
  loadTexture,
  wrapText,
} from './textures';

export interface PedestalBook extends BookLook {
  id: string;
  coverUrl: string | null;
  pageCount: number;
  /** 0..1 */
  progress: number;
  synopsis: string;
}

export interface PedestalScene {
  select: (index: number) => void;
  /** How far the light runs, 0..1. */
  setProgress: (ratio: number) => void;
  dispose: () => void;
}

interface Options {
  font: string;
  onPick: (index: number) => void;
}

const W = 2;
const H = 3;
const BOARD = 0.055;
/** At rest the book shows its cover and a slice of its spine. */
const REST = 0.42;
const FLOOR = 0.3;
const RIM = 1.72;
/** Where on the ring the neighbours of the chosen book wait. */
const SIDE = (115 / 180) * Math.PI;
/** The light starts at the back left and ends at the back right. */
const ARC_FROM = Math.PI * 1.14;
const ARC = Math.PI * 1.28;
const ARC_STEPS = 220;
const ARC_SIDES = 8;

const BRAND = [0x6366f1, 0xa855f7, 0xec4899].map((c) => new THREE.Color(c));
const brandAt = (u: number, out: THREE.Color) =>
  u < 0.5
    ? out.lerpColors(BRAND[0], BRAND[1], u * 2)
    : out.lerpColors(BRAND[1], BRAND[2], u * 2 - 1);

/** Strips of light around the object: what its varnish reflects as it turns. */
function studioLight(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x0b0712);
  const strip = (
    color: number,
    power: number,
    size: [number, number],
    at: [number, number, number]
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(...size),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(power),
        side: THREE.DoubleSide,
      })
    );
    mesh.position.set(...at);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  strip(0xfff3e6, 7, [3, 6], [5, 4, 6]);
  strip(0x6d5cff, 9, [1.4, 9], [-8, 1, 1]);
  strip(0xff4fb0, 7, [1.2, 9], [8, 1, -2]);
  strip(0xb58cff, 4, [9, 1.4], [0, 8, -1]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0.03);
  pmrem.dispose();
  room.traverse((node) => {
    const mesh = node as THREE.Mesh;
    mesh.geometry?.dispose();
    (mesh.material as THREE.Material | undefined)?.dispose();
  });
  return target;
}

/** The back of the jacket, with the synopsis, as printed books have it. */
const backCover = (book: PedestalBook, color: string, font: string) =>
  canvasTexture(768, 1152, (g, w, h) => {
    const ground = shade(color, -0.35);
    const ink = inkFor(ground);
    g.fillStyle = ground;
    g.fillRect(0, 0, w, h);
    g.fillStyle = ink;
    g.font = `700 62px ${font}`;
    const end = wrapText(g, book.title, 72, 150, w - 144, 70, 2);
    g.globalAlpha = 0.92;
    g.font = `42px ${font}`;
    wrapText(g, book.synopsis, 72, end + 100, w - 144, 60, 13);
  });

/** Fills the board like `object-fit: cover`. */
function fitCover(texture: THREE.Texture) {
  const { width, height } = texture.image as HTMLImageElement;
  const ratio = width / height / (W / H);
  if (ratio > 1) texture.repeat.set(1 / ratio, 1);
  else texture.repeat.set(1, ratio);
  texture.offset.set((1 - texture.repeat.x) / 2, (1 - texture.repeat.y) / 2);
}

const sheets = () =>
  canvasTexture(256, 64, (g, w, h) => {
    g.fillStyle = '#ece4d6';
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 2) {
      g.fillStyle = `rgba(95,75,60,${0.08 + ((x * 37) % 11) / 45})`;
      g.fillRect(x, 0, 1, h);
    }
  });

function buildBook(book: PedestalBook, font: string, maxAnisotropy: number) {
  const depth = bookThickness(book.pageCount) * 1.45;
  const color = parseHex(book.color);
  const group = new THREE.Group();
  const cloth = new THREE.MeshPhysicalMaterial({
    color: shade(color, -0.12),
    roughness: 0.5,
    clearcoat: 0.35,
    clearcoatRoughness: 0.35,
  });
  const jacket = (map: THREE.Texture) => {
    map.anisotropy = maxAnisotropy;
    return new THREE.MeshPhysicalMaterial({
      map,
      roughness: 0.48,
      clearcoat: 0.55,
      clearcoatRoughness: 0.22,
    });
  };
  const add = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material | THREE.Material[],
    x: number,
    y: number,
    z: number
  ) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  const face = depth / 2 - BOARD / 2;
  for (const side of [1, -1])
    add(
      new RoundedBoxGeometry(W, H, BOARD, 3, 0.022),
      cloth,
      0,
      H / 2,
      side * face
    );
  const front = jacket(drawnCover(book, font));
  add(
    new THREE.PlaneGeometry(W - 0.03, H - 0.03),
    front,
    0,
    H / 2,
    depth / 2 + 0.002
  );
  const back = jacket(backCover(book, color, font));
  add(
    new THREE.PlaneGeometry(W - 0.03, H - 0.03),
    back,
    0,
    H / 2,
    -depth / 2 - 0.002
  ).rotation.y = Math.PI;

  // The sheets run along the thickness: seen from above and from the side.
  const edge = sheets();
  const side = edge.clone();
  side.center.set(0.5, 0.5);
  const top = edge.clone();
  top.rotation = Math.PI / 2;
  const sideMat = new THREE.MeshStandardMaterial({
    map: side,
    roughness: 0.95,
  });
  const topMat = new THREE.MeshStandardMaterial({ map: top, roughness: 0.95 });
  edge.dispose();
  add(
    new THREE.BoxGeometry(W - 0.1, H - 0.12, depth - BOARD * 2),
    [sideMat, sideMat, topMat, topMat, sideMat, sideMat],
    -0.03,
    H / 2,
    0
  );

  // A rounded spine, bulging a little out of the boards.
  const bulge = Math.min(0.1, depth * 0.2);
  const radius = (depth * depth) / (8 * bulge) + bulge / 2;
  const half = Math.asin(depth / 2 / radius);
  const spine = jacket(drawnSpine(book, font));
  add(
    new THREE.CylinderGeometry(
      radius,
      radius,
      H,
      24,
      1,
      true,
      Math.PI * 1.5 - half,
      half * 2
    ),
    spine,
    -W / 2 + radius * Math.cos(half) + 0.004,
    H / 2,
    0
  );

  const tail = new THREE.Shape(
    [
      [-0.045, -0.2],
      [0.045, -0.2],
      [0.045, 0.2],
      [0, 0.14],
      [-0.045, 0.2],
    ].map(([x, y]) => new THREE.Vector2(x, y))
  );
  const ribbon = add(
    new THREE.ShapeGeometry(tail),
    new THREE.MeshStandardMaterial({
      color: 0x9333ea,
      emissive: 0x6b21a8,
      emissiveIntensity: 0.5,
      roughness: 0.5,
      side: THREE.DoubleSide,
    }),
    0.5,
    H + 0.02,
    0
  );
  const setMark = (ratio: number) => {
    const room = depth - BOARD * 2 - 0.02;
    ribbon.position.z = room / 2 - ratio * room;
    ribbon.visible = ratio > 0;
  };
  setMark(book.progress);

  const dress = (cover: THREE.Texture) => {
    const image = cover.image as HTMLImageElement;
    const look = coverSpine(book, image, depth / H, font);
    fitCover(cover);
    cover.anisotropy = look.texture.anisotropy = maxAnisotropy;
    front.map?.dispose();
    front.map = cover;
    spine.map?.dispose();
    spine.map = look.texture;
    back.map?.dispose();
    back.map = backCover(book, look.color, font);
    cloth.color.set(shade(look.color, -0.12));
    front.needsUpdate = spine.needsUpdate = back.needsUpdate = true;
  };
  return {
    group,
    dress,
    setMark,
    lit: [cloth, front, spine, back, sideMat, topMat],
  };
}

/**
 * What you are reading, as the item screen of a game: the chosen book stands
 * still on a pedestal whose light runs as far as you have read, the others wait
 * behind, and dragging turns it round to its synopsis.
 */
export async function mountPedestalScene(
  canvas: HTMLCanvasElement,
  library: PedestalBook[],
  { font, onPick }: Options
): Promise<PedestalScene | null> {
  await fontReady(font);
  // The stage measures itself while it is being created.
  let cam: THREE.PerspectiveCamera | null = null;
  const fit = (w: number, h: number) => {
    // Room for the pedestal across, or for the book in height.
    cam?.position.set(0, 3.1, Math.max(9.9, 11.2 / (w / h)));
    cam?.lookAt(0, 1.48, 0);
  };
  const stage = createStage({
    canvas,
    fov: 26,
    maxPixelRatio: 2,
    onFrame: (dt) => frame(dt),
    onResize: fit,
  });
  if (!stage) return null;
  const { renderer, scene, camera, isStill } = stage;
  cam = camera;
  fit(canvas.clientWidth || 1, canvas.clientHeight || 1);

  const studio = studioLight(renderer);
  scene.environment = studio.texture;
  scene.environmentIntensity = 0.7;
  const key = new THREE.DirectionalLight(0xfff4e8, 3.5);
  key.position.set(3, 6.5, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 6;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3 });
  scene.add(key);
  for (const [color, x] of [
    [0x6366f1, -4],
    [0xec4899, 4],
  ]) {
    const rim = new THREE.PointLight(color, 38, 14, 2);
    rim.position.set(x, 3, -2.4);
    scene.add(rim);
  }

  const lacquer = new THREE.MeshPhysicalMaterial({
    color: 0x1b1226,
    roughness: 0.32,
    metalness: 0.2,
    clearcoat: 0.8,
    clearcoatRoughness: 0.25,
  });
  const profile = [
    [0, FLOOR],
    [RIM - 0.14, FLOOR],
    [RIM - 0.06, FLOOR - 0.03],
    [RIM - 0.04, FLOOR - 0.09],
    [RIM - 0.04, 0.13],
    [RIM + 0.08, 0.08],
    [RIM + 0.1, 0],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const base = new THREE.Mesh(
    new THREE.LatheGeometry(profile.reverse(), 96),
    lacquer
  );
  base.receiveShadow = base.castShadow = true;
  scene.add(base);
  // The table fades out before the edge of the card.
  const table = new THREE.Mesh(
    new THREE.CircleGeometry(4.6, 72),
    new THREE.MeshStandardMaterial({
      color: 0x1b1226,
      roughness: 0.62,
      metalness: 0.2,
      transparent: true,
      alphaMap: canvasTexture(256, 256, (g, w, h) => {
        const fade = g.createRadialGradient(
          w / 2,
          h / 2,
          w * 0.2,
          w / 2,
          h / 2,
          w / 2
        );
        fade.addColorStop(0, '#fff');
        fade.addColorStop(1, '#000');
        g.fillStyle = fade;
        g.fillRect(0, 0, w, h);
      }),
    })
  );
  table.rotation.x = -Math.PI / 2;
  table.receiveShadow = true;
  scene.add(table);

  class Rim extends THREE.Curve<THREE.Vector3> {
    getPoint(u: number, out = new THREE.Vector3()) {
      const a = ARC_FROM - u * ARC;
      return out.set(Math.cos(a) * RIM, 0.17, Math.sin(a) * RIM);
    }
  }
  const tube = (radius: number) =>
    new THREE.TubeGeometry(new Rim(), ARC_STEPS, radius, ARC_SIDES);
  scene.add(
    new THREE.Mesh(
      tube(0.026),
      new THREE.MeshBasicMaterial({ color: 0x3a2c52, toneMapped: false })
    )
  );
  const lightGeometry = tube(0.05);
  const colors = new Float32Array(lightGeometry.attributes.position.count * 3);
  const tint = new THREE.Color();
  for (let i = 0; i <= ARC_STEPS; i++) {
    brandAt(i / ARC_STEPS, tint);
    for (let j = 0; j <= ARC_SIDES; j++)
      tint.toArray(colors, (i * (ARC_SIDES + 1) + j) * 3);
  }
  lightGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  scene.add(
    new THREE.Mesh(
      lightGeometry,
      new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
    )
  );
  // Where the light has got to; it also spills on the table and the book.
  const tip = new THREE.PointLight(0xa855f7, 0, 3.2, 1.6);
  scene.add(tip);

  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  const books = library.map((book) => ({
    ...buildBook(book, font, anisotropy),
    source: book,
  }));
  let alive = true;
  for (const book of books) {
    scene.add(book.group);
    if (book.source.coverUrl)
      loadTexture(book.source.coverUrl)
        .then((cover) => (alive ? book.dress(cover) : cover.dispose()))
        .catch(() => undefined);
  }

  let chosen = 0;
  let wanted = library[0]?.progress ?? 0;
  let shown = 0;
  let turn = REST;
  let dragged = 0;
  let flipped = false;
  let hold: { x: number; y: number; from: number; moved: boolean } | null =
    null;
  // Two books take two places of three, so that they never cross.
  const n = Math.max(3, books.length);
  /** Places from the front, the short way round. */
  const placesFrom = (from: number, i: number) =>
    ((((i - from + n / 2) % n) + n) % n) - n / 2;
  /** Which book is at the front; a fraction while the ring turns. */
  let front = 0;

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hit = (e: PointerEvent) => {
    ray.setFromCamera(pointerNdc(e, canvas, ndc), camera);
    const first = ray.intersectObjects(books.map((b) => b.group))[0];
    return first ? books.findIndex((b) => b.group === first.object.parent) : -1;
  };
  const onDown = (e: PointerEvent) => {
    const i = hit(e);
    if (i < 0) return;
    if (i !== chosen) return onPick(i);
    hold = { x: e.clientX, y: e.clientY, from: turn, moved: false };
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (hold) {
      dragged = (e.clientX - hold.x) * 0.013;
      if (Math.abs(e.clientX - hold.x) > 5) hold.moved = true;
      canvas.style.cursor = 'grabbing';
      return;
    }
    const i = hit(e);
    canvas.style.cursor = i < 0 ? '' : i === chosen ? 'grab' : 'pointer';
  };
  const onUp = () => {
    if (!hold) return;
    // A press turns it over; a drag leaves it on the side it was nearest to.
    if (!hold.moved) flipped = !flipped;
    else flipped = Math.cos(hold.from + dragged) < 0;
    turn = hold.from + dragged;
    // From the nearest lap, so letting go never unwinds a full turn.
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    if (flipped && turn < 0) turn += Math.PI * 2;
    hold = null;
    dragged = 0;
    canvas.style.cursor = 'grab';
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);

  function frame(dt: number) {
    const still = isStill();
    const ease = (speed: number) => (still ? 1 : 1 - Math.exp(-dt * speed));
    const move = ease(6);
    if (hold) turn = hold.from + dragged;
    else turn += ((flipped ? Math.PI + 0.12 : REST) - turn) * ease(7);

    front += placesFrom(front, chosen) * move;
    books.forEach((book, i) => {
      const at = placesFrom(front, i);
      const away = Math.abs(at);
      const far = Math.min(1, away);
      const angle =
        far * SIDE +
        (away > 1 ? ((away - 1) / (n / 2 - 1)) * (Math.PI - SIDE) : 0);
      const { group } = book;
      group.visible = away < 2.4;
      group.position.set(
        Math.sign(at) * Math.sin(angle) * 2.26,
        FLOOR * (1 - far),
        (Math.cos(angle) - 1) * 1.76
      );
      group.scale.setScalar(1 - far * 0.12);
      const aside = at > 0 ? -0.35 : 0.5;
      group.rotation.y = i === chosen ? turn * (1 - far) + aside * far : aside;
      const light = 1 - far * 0.72;
      for (const material of book.lit) {
        material.envMapIntensity = light;
        if (material.map) material.color.setScalar(light);
      }
    });

    shown += (wanted - shown) * ease(5);
    const segments = Math.round(shown * ARC_STEPS);
    lightGeometry.setDrawRange(0, segments * ARC_SIDES * 6);
    const a = ARC_FROM - shown * ARC;
    tip.position.set(Math.cos(a) * 1.95, 0.4, Math.sin(a) * 1.95);
    brandAt(shown, tip.color);
    tip.intensity = shown > 0.005 ? 3.5 : 0;
  }

  return {
    select: (index) => {
      if (index === chosen || !books[index]) return;
      chosen = index;
      turn = REST;
      flipped = false;
      hold = null;
    },
    setProgress: (ratio) => {
      wanted = ratio;
      books[chosen]?.setMark(ratio);
    },
    dispose: () => {
      alive = false;
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      studio.dispose();
      stage.dispose();
    },
  };
}
