import * as THREE from 'three';
import { parseHex, shade } from '@/utils/three/color';
import { shortestWay, wrapIndex } from '@/utils/three/showcase';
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

export interface HallSceneBook extends BookLook {
  id: string;
  coverUrl: string | null;
}

export interface HallScene {
  step: (by: number) => void;
  goTo: (index: number) => void;
  open: () => void;
  dispose: () => void;
}

export interface HallSceneOptions {
  font: string;
  onShown?: (index: number) => void;
  onOpen?: (index: number) => void;
}

const W = 2.2;
const H = 3.3;
const D = 0.46;
const FLOOR = -H / 2 - 0.12;
const GOLD = 0xfbbf24;

/**
 * The Hall of Fame as a stage: solid books on a dark mirror, lit by the colour
 * of the one in the middle. They follow the drag, glide on with its speed and
 * settle on the nearest book; tapping the middle one spins it and opens it.
 */
export async function mountHallScene(
  canvas: HTMLCanvasElement,
  books: HallSceneBook[],
  { font, onShown, onOpen }: HallSceneOptions
): Promise<HallScene | null> {
  await fontReady(font);
  const n = books.length;
  const aim = new THREE.Vector2();
  const motion = { pos: 0, vel: 0, target: 0, spin: 0, spinning: false };
  let intro = 0;
  let shown = -1;
  let alive = true;
  let openTimer = 0;
  let unit = 160;

  let cam: THREE.PerspectiveCamera | null = null;
  const fit = (w: number, h: number) => {
    if (!cam) return;
    const dist = w / h < 1 ? 11.5 : 9.6;
    cam.position.set(0, 0.55, dist);
    cam.lookAt(0, -0.15, 0);
    // One book of drag, in px: the width of the middle cover on screen.
    unit =
      (W * h) / (2 * dist * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
  };
  const stage = createStage({
    canvas,
    fov: 32,
    onFrame: (dt, t) => frame(dt, t),
    onResize: fit,
  });
  if (!stage) return null;
  const { scene, camera, isStill } = stage;
  cam = camera;
  fit(canvas.clientWidth || 1, canvas.clientHeight || 1);
  scene.fog = new THREE.Fog(0x0a0a0a, 11, 22);

  scene.add(new THREE.HemisphereLight(0xe9ddff, 0x1a1422, 1.35));
  const key = new THREE.SpotLight(0xfff1d6, 300, 24, 0.62, 0.7, 2);
  key.position.set(1.4, 6.6, 6.2);
  key.target.position.set(0, -0.4, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0004;
  scene.add(key, key.target);
  const glow = new THREE.PointLight(0xffffff, 110, 14, 2);
  glow.position.set(0, 1, -2.4);
  scene.add(glow);
  const rims = [-1, 1].map((side) => {
    const light = new THREE.PointLight(GOLD, 34, 12, 2);
    light.position.set(side * 5, 2.6, 1.6);
    scene.add(light);
    return light;
  });

  const soft = canvasTexture(256, 256, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.4, 'rgba(255,255,255,.35)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, w, w);
  });
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: soft,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    })
  );
  halo.position.set(0, 0.4, -3.4);
  halo.scale.set(11, 8, 1);
  scene.add(halo);

  const edge = canvasTexture(64, 256, (g, w, h) => {
    g.fillStyle = '#efe6d6';
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 2) {
      g.fillStyle = `rgba(110,88,60,${0.08 + ((x * 37) % 9) / 70})`;
      g.fillRect(x, 0, 1, h);
    }
  });
  const paper = new THREE.MeshStandardMaterial({ map: edge, roughness: 0.95 });
  const blockGeo = new THREE.BoxGeometry(W - 0.1, H - 0.12, D - 0.08);
  const boardGeo = new THREE.BoxGeometry(W, H, 0.045);
  const spineGeo = new THREE.BoxGeometry(0.05, H, D);

  const solids = books.map((look) => {
    const color = parseHex(look.color);
    const board = new THREE.MeshStandardMaterial({
      color: shade(color, -0.15),
      roughness: 0.55,
    });
    const front = new THREE.MeshStandardMaterial({
      map: drawnCover(look, font),
      roughness: 0.42,
      metalness: 0.05,
    });
    const spine = new THREE.MeshStandardMaterial({
      map: drawnSpine(look, font),
      roughness: 0.5,
    });
    const body = new THREE.Group();
    const block = new THREE.Mesh(blockGeo, paper);
    const cover = new THREE.Mesh(boardGeo, [
      board,
      board,
      board,
      board,
      front,
      board,
    ]);
    cover.position.z = D / 2;
    const back = new THREE.Mesh(boardGeo, board);
    back.position.z = -D / 2;
    const side = new THREE.Mesh(spineGeo, [
      board,
      spine,
      board,
      board,
      board,
      board,
    ]);
    side.position.x = -W / 2 + 0.02;
    for (const mesh of [block, cover, back, side]) mesh.castShadow = true;
    body.add(block, cover, back, side);
    scene.add(body);
    // The mirror shares geometry and materials, so it costs only draw calls.
    const twin = body.clone();
    twin.traverse((node) => (node.castShadow = false));
    const mirror = new THREE.Group();
    mirror.scale.y = -1;
    mirror.position.y = FLOOR * 2;
    mirror.add(twin);
    scene.add(mirror);
    return { body, twin, color: new THREE.Color(color), board, front, spine };
  });

  books.forEach((look, i) => {
    if (!look.coverUrl) return;
    loadTexture(look.coverUrl)
      .then((texture) => {
        if (!alive) return texture.dispose();
        const solid = solids[i];
        const cut = coverSpine(
          look,
          texture.image as HTMLImageElement,
          D / H,
          font
        );
        solid.front.map?.dispose();
        solid.front.map = texture;
        solid.spine.map?.dispose();
        solid.spine.map = cut.texture;
        solid.board.color.set(shade(cut.color, -0.15));
        solid.color.set(cut.color);
        solid.front.needsUpdate = solid.spine.needsUpdate = true;
      })
      .catch(() => undefined);
  });

  // Page-coloured glass over the mirrored books: the floor has no visible edge.
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 40),
    new THREE.MeshBasicMaterial({
      color: 0x0a0a0a,
      transparent: true,
      opacity: 0.8,
      toneMapped: false,
      fog: false,
    })
  );
  glass.rotation.x = -Math.PI / 2;
  glass.position.y = FLOOR;
  scene.add(glass);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 20),
    new THREE.ShadowMaterial({ opacity: 0.55 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = FLOOR + 0.005;
  shadow.receiveShadow = true;
  scene.add(shadow);
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 5),
    new THREE.MeshBasicMaterial({
      map: soft,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    })
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0, FLOOR + 0.01, 0.2);
  scene.add(pool);

  const count = stage.isCoarse ? 40 : 90;
  const dustAt = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    dustAt[i * 3] = (((i * 73) % 100) / 100 - 0.5) * 12;
    dustAt[i * 3 + 1] = (((i * 37) % 100) / 100) * 5 - 1.6;
    dustAt[i * 3 + 2] = (((i * 53) % 100) / 100) * 6 - 3.5;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustAt, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      map: soft,
      color: 0xfde68a,
      size: 0.07,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(dust);

  const settle = (target: number, vel = motion.vel) => {
    motion.target = n > 1 ? target : 0;
    motion.vel = vel;
  };
  const open = () => {
    if (motion.spinning) return;
    const index = wrapIndex(motion.pos, n);
    if (isStill()) return onOpen?.(index);
    motion.spinning = true;
    openTimer = window.setTimeout(() => onOpen?.(index), 520);
  };

  let drag: {
    x: number;
    last: number;
    t: number;
    v: number;
    from: number;
    moved: boolean;
  } | null = null;
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hitIndex = (e: PointerEvent) => {
    ray.setFromCamera(pointerNdc(e, canvas, ndc), camera);
    const hit = ray.intersectObjects(
      solids.map((s) => s.body),
      true
    )[0];
    return hit ? solids.findIndex((s) => s.body === hit.object.parent) : -1;
  };
  const onDown = (e: PointerEvent) => {
    drag = {
      x: e.clientX,
      last: e.clientX,
      t: performance.now(),
      v: 0,
      from: motion.pos,
      moved: false,
    };
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    aim.copy(pointerNdc(e, canvas, ndc));
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 5) drag.moved = true;
    const now = performance.now();
    const speed = (e.clientX - drag.last) / Math.max(8, now - drag.t);
    drag.v = 0.75 * speed + 0.25 * drag.v;
    drag.t = now;
    drag.last = e.clientX;
    if (n > 1 && drag.moved) motion.pos = drag.from - dx / unit;
  };
  const onUp = (e: PointerEvent) => {
    const d = drag;
    drag = null;
    if (!d) return;
    if (d.moved) {
      const vel = (-d.v * 1000) / unit;
      const fling = Math.max(-2, Math.min(2, vel * 0.22));
      settle(Math.round(motion.pos + fling), vel);
      return;
    }
    if (e.type === 'pointercancel') return;
    const index = hitIndex(e);
    if (index < 0) return;
    const away = Math.round(shortestWay(index - motion.pos, n));
    if (away === 0) open();
    else settle(Math.round(motion.pos) + away);
  };
  const onLeave = () => aim.set(0, 0);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('pointerleave', onLeave);

  const tint = new THREE.Color(0xffffff);
  function frame(dt: number, t: number) {
    const still = isStill();
    if (still) {
      motion.pos = drag ? motion.pos : motion.target;
      intro = 1;
    } else {
      intro = Math.min(1, intro + dt / 1.5);
      if (!drag) {
        const pull = (motion.target - motion.pos) * 150 - motion.vel * 20;
        motion.vel += pull * dt;
        motion.pos += motion.vel * dt;
      }
      if (motion.spinning) {
        motion.spin = Math.min(Math.PI * 2, motion.spin + dt * 9);
        if (motion.spin >= Math.PI * 2)
          Object.assign(motion, { spin: 0, spinning: false });
      }
    }
    const index = wrapIndex(motion.pos, n);
    if (index !== shown) onShown?.((shown = index));

    const rise = 1 - (1 - intro) ** 4;
    solids.forEach((solid, i) => {
      const d = shortestWay(i - motion.pos, n);
      const far = Math.abs(d);
      const side = Math.sign(d);
      const near = Math.min(far, 1);
      const rest = Math.max(far - 1, 0);
      const middle = 1 - near;
      const delay = Math.min(1, Math.max(0, rise * 1.35 - far * 0.17));
      const { body, twin } = solid;
      body.position.set(
        side * (near * 2.35 + rest * 1.75) * (0.35 + delay * 0.65),
        (still ? 0 : Math.sin(t * 1.3) * 0.045 + 0.05) * middle -
          (1 - delay) * 1.4,
        middle * 1.1 - near * 0.9 - rest * 1.3
      );
      body.rotation.set(
        -aim.y * 0.1 * middle,
        -side * (near * 0.72 + rest * 0.12) +
          middle *
            (aim.x * 0.42 +
              motion.spin +
              (still ? 0 : Math.sin(t * 0.7) * 0.1)),
        0
      );
      // At the back of the ring a book changes side: it is out of sight there.
      const size = Math.min(1, Math.max(0, (2.45 - far) * 3)) || 0;
      body.scale.setScalar(Math.max(0.001, (n > 4 ? size : 1) * delay));
      twin.position.copy(body.position);
      twin.rotation.copy(body.rotation);
      twin.scale.copy(body.scale);
    });

    tint.lerp(solids[index].color, still ? 1 : 1 - Math.exp(-dt * 4));
    glow.color.copy(tint);
    (halo.material as THREE.SpriteMaterial).color.copy(tint);
    (halo.material as THREE.SpriteMaterial).opacity = 0.85 * rise;
    (pool.material as THREE.MeshBasicMaterial).color.copy(tint);
    for (const light of rims) light.intensity = 34 * rise;
    if (!still) {
      dust.rotation.y = Math.sin(t * 0.05) * 0.4;
      dust.position.y = Math.sin(t * 0.22) * 0.35;
    }
  }

  return {
    step: (by) => settle(Math.round(motion.target) + by),
    goTo: (index) =>
      settle(
        Math.round(motion.pos) +
          Math.round(shortestWay(index - Math.round(motion.pos), n))
      ),
    open,
    dispose: () => {
      alive = false;
      window.clearTimeout(openTimer);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
      stage.dispose();
    },
  };
}
