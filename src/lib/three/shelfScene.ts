import * as THREE from 'three';
import { parseHex, shade } from '@/utils/three/color';
import {
  arrangeShelf,
  layoutShelf,
  SHELF_ROW_HEIGHT,
} from '@/utils/three/shelfLayout';
import { createStage, pointerNdc } from './stage';
import {
  BookLook,
  coverSpine,
  drawnCover,
  drawnSpine,
  fontReady,
  loadTexture,
} from './textures';

export interface ShelfSceneBook extends BookLook {
  id: string;
  coverUrl: string | null;
  pageCount: number;
  rating: number;
  status: string;
}

export interface ShelfScene {
  setHighlight: (ids: ReadonlySet<string> | null) => void;
  setPicked: (id: string | null) => void;
  dispose: () => void;
}

export interface ShelfSceneOptions {
  font: string;
  onHover?: (id: string | null) => void;
  onPick?: (id: string) => void;
}

interface Slot {
  mesh: THREE.Mesh;
  book: ShelfSceneBook;
  home: THREE.Vector3;
  faceOut: boolean;
  spine: THREE.MeshStandardMaterial;
  side: THREE.MeshStandardMaterial;
  front: THREE.MeshStandardMaterial;
  /** Thickness over height, so the spine art is not stretched. */
  aspect: number;
}

/** Covers in flight at once: enough to dress the shelf quickly without a flood. */
const LOADS = 6;
/** Part of a wide hero the bookcase takes; the rest is for the text. */
const WIDE_SHARE = 0.62;
/** A book to the front rests against the back of the shelf. */
const TILT = -0.07;

/** The library as a lit bookcase: hover pulls a spine out, a click turns the book to its cover. */
export async function mountShelfScene(
  canvas: HTMLCanvasElement,
  library: ShelfSceneBook[],
  { font, onHover, onPick }: ShelfSceneOptions
): Promise<ShelfScene | null> {
  await fontReady(font);
  const books = arrangeShelf(library);
  let highlight: ReadonlySet<string> | null = null;
  let picked: string | null = null;
  let hover: string | null = null;
  const aim = new THREE.Vector2();
  const shelf = new THREE.Group();
  const slots: Slot[] = [];
  const { clientWidth: boxW, clientHeight: boxH } = canvas;
  const share = boxW > 900 ? WIDE_SHARE : 1;
  const layout = layoutShelf(books, (boxW * share) / (boxH || 1) || 1);
  const rowsY = Array.from(
    { length: layout.rows },
    (_, r) => (layout.rows - 1 - r) * SHELF_ROW_HEIGHT
  );
  const top = rowsY[0] + SHELF_ROW_HEIGHT;
  const centerY = top / 2 - 0.1;

  let cam: THREE.PerspectiveCamera | null = null;
  // On a wide hero the shelf fills the right side and leaves the left for text.
  const fit = (w: number, h: number) => {
    if (!cam) return;
    const aspect = w / h;
    const wide = w > 900;
    const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const span = layout.width + 1.4;
    const needH = (top + 0.8) / 2 / tan;
    const needW = span / 2 / (tan * aspect * (wide ? WIDE_SHARE : 1));
    const dist = Math.max(needH, needW) * 1.08;
    const visible = 2 * dist * tan * aspect;
    const x = wide ? -(visible / 2 - span / 2 - visible * 0.03) : 0;
    cam.position.set(x, centerY, dist);
  };
  const stage = createStage({
    canvas,
    onFrame: (dt, t) => frame(dt, t),
    onResize: fit,
  });
  if (!stage) return null;
  const { scene, camera, isStill } = stage;
  cam = camera;
  fit(canvas.clientWidth || 1, canvas.clientHeight || 1);

  scene.add(new THREE.HemisphereLight(0xf1eaff, 0x1a1422, 1.5));
  const key = new THREE.DirectionalLight(0xfff4e6, 3);
  key.position.set(-3, top + 4, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {
    left: -layout.width,
    right: layout.width,
    top: top + 2,
    bottom: -3,
  });
  scene.add(key);

  const wood = new THREE.MeshStandardMaterial({
    color: 0x1b1520,
    roughness: 0.7,
  });
  const add = (mesh: THREE.Mesh, x: number, y: number, z: number) => {
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    shelf.add(mesh);
  };
  const W = layout.width + 0.6;
  add(
    new THREE.Mesh(
      new THREE.BoxGeometry(W, top + 0.2, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x100c14, roughness: 0.9 })
    ),
    0,
    top / 2 - 0.1,
    -0.8
  );
  add(
    new THREE.Mesh(new THREE.BoxGeometry(W + 0.12, 0.12, 1.7), wood),
    0,
    top,
    0
  );
  for (const s of [-1, 1])
    add(
      new THREE.Mesh(new THREE.BoxGeometry(0.12, top + 0.2, 1.7), wood),
      s * (W / 2),
      top / 2 - 0.1,
      0
    );
  const strip = new THREE.MeshBasicMaterial({ color: 0xc084fc });
  for (const y of rowsY) {
    add(
      new THREE.Mesh(new THREE.BoxGeometry(W, 0.12, 1.7), wood),
      0,
      y - 0.06,
      0
    );
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(W - 0.2, 0.025, 0.04),
      strip
    );
    led.position.set(0, y + SHELF_ROW_HEIGHT - 0.14, 0.7);
    shelf.add(led);
    const light = new THREE.PointLight(0xa855f7, 4, 3.5, 2);
    light.position.set(0, y + SHELF_ROW_HEIGHT - 0.3, 0.6);
    shelf.add(light);
  }

  const pages = new THREE.MeshStandardMaterial({
    color: 0xeee6da,
    roughness: 0.95,
  });
  layout.slots.forEach((s, i) => {
    const book = books[i];
    const color = parseHex(book.color);
    const side = new THREE.MeshStandardMaterial({
      color: shade(color, -0.1),
      roughness: 0.6,
    });
    const spine = new THREE.MeshStandardMaterial({
      map: drawnSpine(book, font),
      roughness: 0.5,
      emissive: 0xffffff,
      emissiveIntensity: 0,
    });
    const front = new THREE.MeshStandardMaterial({
      map: drawnCover(book, font),
      roughness: 0.55,
    });
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(s.thickness, s.height, s.depth),
      [front, side, pages, pages, spine, pages]
    );
    mesh.castShadow = mesh.receiveShadow = true;
    const home = new THREE.Vector3(
      s.x,
      rowsY[s.row] + s.height / 2,
      s.faceOut ? 0.52 - s.thickness / 2 : 0.7 - s.depth / 2
    );
    mesh.position.copy(home);
    if (s.faceOut) mesh.rotation.set(TILT, -Math.PI / 2, 0);
    mesh.userData.index = i;
    shelf.add(mesh);
    slots.push({
      mesh,
      book,
      home,
      faceOut: s.faceOut,
      spine,
      side,
      front,
      aspect: s.thickness / s.height,
    });
  });
  scene.add(shelf);

  // Every book is dressed from its real cover: the spine, the boards and the
  // front. The shelf fills in reading order, a few at a time.
  let alive = true;
  const queue = slots.filter((slot) => slot.book.coverUrl);
  const dress = async (slot: Slot) => {
    const cover = await loadTexture(slot.book.coverUrl as string);
    if (!alive) return cover.dispose();
    const { texture, color } = coverSpine(
      slot.book,
      cover.image as HTMLImageElement,
      slot.aspect,
      font
    );
    slot.spine.map?.dispose();
    slot.spine.map = texture;
    slot.front.map?.dispose();
    slot.front.map = cover;
    slot.side.color.set(shade(color, -0.1));
    slot.spine.needsUpdate = slot.front.needsUpdate = true;
  };
  const worker = async () => {
    for (let slot = queue.shift(); slot && alive; slot = queue.shift()) {
      await dress(slot).catch(() => undefined);
    }
  };
  for (let i = 0; i < LOADS; i++) void worker();

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const meshes = slots.map((s) => s.mesh);
  const hit = (e: PointerEvent | MouseEvent): Slot | null => {
    ray.setFromCamera(pointerNdc(e, canvas, ndc), camera);
    const first = ray.intersectObjects(meshes)[0];
    return first ? slots[first.object.userData.index as number] : null;
  };
  const onMove = (e: PointerEvent) => {
    aim.copy(pointerNdc(e, canvas, ndc));
    const id = hit(e)?.book.id ?? null;
    if (id !== hover) onHover?.((hover = id));
  };
  const onClick = (e: MouseEvent) => {
    const slot = hit(e);
    if (slot) onPick?.(slot.book.id);
  };
  const onLeave = () => {
    aim.set(0, 0);
    if (hover) onHover?.((hover = null));
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('pointerleave', onLeave);

  const target = new THREE.Vector3();
  function frame(dt: number, t: number) {
    const still = isStill();
    const k = still ? 1 : 1 - Math.exp(-dt * 7);
    for (const slot of slots) {
      const { id } = slot.book;
      const match = !highlight || highlight.has(id);
      const isPicked = id === picked;
      const isHover = id === hover;
      target.copy(slot.home);
      if (!match) target.z -= 0.45;
      if (isHover && !isPicked) target.z += 0.35;
      if (isPicked)
        target.set(slot.home.x, slot.home.y + 0.15, slot.home.z + 1.2);
      slot.mesh.position.lerp(target, k);
      const turn = isPicked
        ? -Math.PI / 2 + 0.35 + (still ? 0 : Math.sin(t * 0.8) * 0.08)
        : slot.faceOut
          ? -Math.PI / 2
          : 0;
      slot.mesh.rotation.y += (turn - slot.mesh.rotation.y) * k;
      slot.spine.emissiveIntensity +=
        ((isHover ? 0.18 : 0) - slot.spine.emissiveIntensity) * k;
      const dim = match ? 1 : 0.3;
      const shown = slot.spine.color.r + (dim - slot.spine.color.r) * k;
      slot.spine.color.setScalar(shown);
      if (slot.faceOut) slot.front.color.setScalar(shown);
    }
    shelf.rotation.y += (aim.x * 0.12 - 0.08 - shelf.rotation.y) * k * 0.4;
    shelf.rotation.x += (aim.y * -0.04 - shelf.rotation.x) * k * 0.4;
  }

  return {
    setHighlight: (ids) => {
      highlight = ids;
    },
    setPicked: (id) => {
      picked = id;
    },
    dispose: () => {
      alive = false;
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('click', onClick);
      canvas.removeEventListener('pointerleave', onLeave);
      stage.dispose();
    },
  };
}
