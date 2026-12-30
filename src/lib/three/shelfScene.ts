import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { parseHex, shade } from '@/utils/three/color';
import {
  arrangeShelf,
  layoutShelf,
  SHELF_ROW_HEIGHT,
} from '@/utils/three/shelfLayout';
import { createStage, pointerNdc } from './stage';
import {
  BookLook,
  canvasTexture,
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
  /** `right` tells the half of the shelf it stands on. */
  onPick?: (id: string, right: boolean) => void;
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
/** Depth of the bookcase and how far its front is from the middle. */
const DEPTH = 1.7;
const FRONT = DEPTH / 2;
const PLANK = 0.12;
const CROWN = 0.62;
const BASE = 0.3;
/** Air around the bookcase, so a book pulled out stays in the picture. */
const AIR = 1.06;
const LOGO = '/gy-logo.png';

/** A book to the front rests against the back of the shelf. */
const TILT = -0.07;

/** The light of the brand, from its indigo to its pink. */
const brandLight = () =>
  canvasTexture(512, 4, (g, w, h) => {
    const light = g.createLinearGradient(0, 0, w, 0);
    light.addColorStop(0, '#6366f1');
    light.addColorStop(0.5, '#a855f7');
    light.addColorStop(1, '#ec4899');
    g.fillStyle = light;
    g.fillRect(0, 0, w, h);
  });

/** Violet lacquered wood: a long grain, barely there. */
const lacquer = () =>
  canvasTexture(1024, 256, (g, w, h) => {
    g.fillStyle = '#4a2380';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) {
      const y = (i * 97.3) % h;
      g.strokeStyle = i % 3 ? 'rgba(22,8,44,.26)' : 'rgba(214,170,255,.1)';
      g.lineWidth = 0.6 + ((i * 31) % 10) / 7;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(
        w * 0.3,
        y + ((i * 13) % 9) - 4,
        w * 0.7,
        y - ((i * 17) % 9) + 4,
        w,
        y
      );
      g.stroke();
    }
  });

/** The wall behind the books, already lit by the strip of each row. */
const litWall = (rows: number) =>
  canvasTexture(1024, 256 * rows, (g, w, h) => {
    g.fillStyle = '#1a0d33';
    g.fillRect(0, 0, w, h);
    const across = g.createLinearGradient(0, 0, w, 0);
    across.addColorStop(0, '#4f46e5');
    across.addColorStop(0.5, '#9333ea');
    across.addColorStop(1, '#db2777');
    for (let r = 0; r < rows; r++) {
      // Slices that fade downwards: a gradient cannot run both ways at once.
      for (let y = 0; y < 256; y += 2) {
        g.globalAlpha = 0.7 * Math.exp(-y / 90);
        g.fillStyle = across;
        g.fillRect(0, r * 256 + y, w, 2);
      }
    }
    g.globalAlpha = 1;
  });

/** A box whose spine bulges like a bound book. */
const boundBook = (w: number, h: number, d: number) => {
  const geometry = new THREE.BoxGeometry(w, h, d, 10, 1, 1);
  const at = geometry.attributes.position;
  const bulge = Math.min(0.05, w * 0.18);
  for (let i = 0; i < at.count; i++) {
    if (at.getZ(i) > 0) at.setZ(i, d / 2 - bulge * ((2 * at.getX(i)) / w) ** 2);
  }
  geometry.computeVertexNormals();
  return geometry;
};

/** The library as a lit bookcase that never moves, only its books do: hover pulls a spine out, a click turns the book to its cover. */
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
  const shelf = new THREE.Group();
  const slots: Slot[] = [];
  const layout = layoutShelf(
    books,
    canvas.clientWidth / (canvas.clientHeight || 1) || 1
  );
  const rowsY = Array.from(
    { length: layout.rows },
    (_, r) => (layout.rows - 1 - r) * SHELF_ROW_HEIGHT
  );
  const top = rowsY[0] + SHELF_ROW_HEIGHT;
  const W = layout.width + 0.4;
  const height = top + CROWN + BASE;
  const centerY = (top + CROWN - BASE) / 2;

  let cam: THREE.PerspectiveCamera | null = null;
  // Straight on and whole: what has to fit is its front, the nearest part.
  const fit = (w: number, h: number) => {
    if (!cam) return;
    const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const needH = height / 2 / tan;
    const needW = (W + PLANK) / 2 / (tan * (w / h));
    cam.position.set(0, centerY, FRONT + Math.max(needH, needW) * AIR);
  };
  const stage = createStage({
    canvas,
    fov: 24,
    maxPixelRatio: 2,
    minPixelRatio: 2,
    onFrame: (dt) => frame(dt),
    onResize: fit,
  });
  if (!stage) return null;
  const { scene, camera, renderer, isStill } = stage;
  // Keeps covers in their own colours; the filmic curve washes them out.
  renderer.toneMapping = THREE.NeutralToneMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = room.texture;
  scene.environmentIntensity = 0.3;
  cam = camera;
  fit(canvas.clientWidth || 1, canvas.clientHeight || 1);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x3a2060, 1.5));
  const key = new THREE.DirectionalLight(0xfff6ec, 2.4);
  key.position.set(-3, top + 4, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 5;
  Object.assign(key.shadow.camera, {
    left: -layout.width,
    right: layout.width,
    top: top + 2,
    bottom: -3,
  });
  scene.add(key);

  const wood = new THREE.MeshStandardMaterial({
    map: lacquer(),
    roughness: 0.55,
    envMapIntensity: 0.35,
  });
  const strip = new THREE.MeshBasicMaterial({
    map: brandLight(),
    toneMapped: false,
  });
  const put = (mesh: THREE.Mesh, x: number, y: number, z: number) => {
    mesh.position.set(x, y, z);
    shelf.add(mesh);
    return mesh;
  };
  const board = (
    [w, h, d]: [number, number, number],
    x: number,
    y: number,
    z = 0
  ) => {
    const mesh = put(
      new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, 0.025), wood),
      x,
      y,
      z
    );
    mesh.castShadow = mesh.receiveShadow = true;
  };
  const led = (width: number, y: number, z: number) =>
    put(
      new THREE.Mesh(new THREE.BoxGeometry(width, 0.022, 0.03), strip),
      0,
      y,
      z
    );

  put(
    new THREE.Mesh(
      new THREE.PlaneGeometry(W, top),
      new THREE.MeshStandardMaterial({
        map: litWall(layout.rows),
        emissiveMap: litWall(layout.rows),
        emissive: 0xffffff,
        emissiveIntensity: 0.8,
        roughness: 0.9,
      })
    ),
    0,
    top / 2,
    -FRONT + 0.05
  ).receiveShadow = true;
  for (const side of [-1, 1])
    board([PLANK, top + 0.1, DEPTH], (side * W) / 2, top / 2);
  for (const y of rowsY) {
    board([W, PLANK, DEPTH - 0.04], 0, y - PLANK / 2);
    led(W - PLANK, y + SHELF_ROW_HEIGHT - PLANK - 0.02, FRONT - 0.12);
    const light = new THREE.PointLight(0xc084fc, 1.6, 4, 2);
    light.position.set(0, y + SHELF_ROW_HEIGHT - 0.3, 0.6);
    shelf.add(light);
  }
  // Crown and base close the piece, with the logo lit on the crown.
  board([W + PLANK, CROWN, DEPTH], 0, top + CROWN / 2);
  board([W + PLANK, BASE - PLANK, DEPTH], 0, -PLANK - (BASE - PLANK) / 2);
  led(W + PLANK - 0.08, top + 0.02, FRONT + 0.005);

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
    const mesh = new THREE.Mesh(boundBook(s.thickness, s.height, s.depth), [
      front,
      side,
      pages,
      pages,
      spine,
      pages,
    ]);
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
  void loadTexture(LOGO)
    .then((map) => {
      if (!alive) return map.dispose();
      const size = CROWN * 0.86;
      const logo = new THREE.Mesh(
        new THREE.PlaneGeometry(size, size),
        new THREE.MeshBasicMaterial({
          map,
          transparent: true,
          toneMapped: false,
        })
      );
      put(logo, 0, top + CROWN / 2 + 0.03, FRONT + 0.01);
    })
    .catch(() => undefined);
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
    const id = hit(e)?.book.id ?? null;
    if (id !== hover) onHover?.((hover = id));
  };
  const onClick = (e: MouseEvent) => {
    const slot = hit(e);
    if (slot) onPick?.(slot.book.id, slot.home.x > 0);
  };
  const onLeave = () => {
    if (hover) onHover?.((hover = null));
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('pointerleave', onLeave);

  const target = new THREE.Vector3();
  // A cover turned at the very end of a row would leave the picture.
  const reach = W / 2 - 0.6;
  function frame(dt: number) {
    const k = isStill() ? 1 : 1 - Math.exp(-dt * 7);
    for (const slot of slots) {
      const { id } = slot.book;
      const match = !highlight || highlight.has(id);
      const isPicked = id === picked;
      const isHover = id === hover;
      target.copy(slot.home);
      if (!match) target.z -= 0.45;
      if (isHover && !isPicked) target.z += 0.35;
      if (isPicked)
        target.set(
          THREE.MathUtils.clamp(slot.home.x, -reach, reach),
          slot.home.y + 0.1,
          FRONT + 0.5
        );
      slot.mesh.position.lerp(target, k);
      const turn = isPicked
        ? -Math.PI / 2 + 0.3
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
      room.dispose();
      pmrem.dispose();
      stage.dispose();
    },
  };
}
