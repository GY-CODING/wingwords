import * as THREE from 'three';
import { dominantHex, inkFor, parseHex, shade } from '@/utils/three/color';

export interface BookLook {
  title: string;
  author: string;
  color: string;
}

export function canvasTexture(
  width: number,
  height: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext('2d');
  if (g) draw(g, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function wrap(
  g: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
): number {
  const words = text.split(/\s+/);
  let line = '';
  let lines = 0;
  let cursor = y;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (g.measureText(next).width > maxWidth && line) {
      if (lines === maxLines - 1) {
        g.fillText(`${line}…`, x, cursor);
        return cursor;
      }
      g.fillText(line, x, cursor);
      line = word;
      lines++;
      cursor += lineHeight;
    } else {
      line = next;
    }
  }
  g.fillText(line, x, cursor);
  return cursor;
}

/** Drawn cover for books without a usable image, and while the real one loads. */
export function drawnCover(look: BookLook, font: string): THREE.CanvasTexture {
  const color = parseHex(look.color);
  const ink = inkFor(color);
  return canvasTexture(512, 768, (g, w, h) => {
    g.fillStyle = color;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = `${ink}33`;
    g.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      g.beginPath();
      g.arc(w * 0.72, h * 0.32, 36 + i * 30, 0, Math.PI * 2);
      g.stroke();
    }
    g.fillStyle = shade(color, -0.35);
    g.fillRect(0, 0, 22, h);
    g.fillStyle = ink;
    g.font = `600 54px ${font}`;
    const end = wrap(g, look.title, 52, h * 0.6, w - 104, 62, 4);
    g.font = `italic 30px ${font}`;
    g.globalAlpha = 0.8;
    g.fillText(look.author, 52, end + 56);
  });
}

export function drawnSpine(look: BookLook, font: string): THREE.CanvasTexture {
  const color = parseHex(look.color);
  const ink = inkFor(color);
  return canvasTexture(64, 384, (g, w, h) => {
    g.fillStyle = color;
    g.fillRect(0, 0, w, h);
    g.fillStyle = `${ink}22`;
    g.fillRect(0, 22, w, 3);
    g.fillRect(0, h - 28, w, 3);
    g.save();
    g.translate(w / 2 + 7, h - 42);
    g.rotate(-Math.PI / 2);
    g.fillStyle = ink;
    g.font = `600 21px ${font}`;
    let text = look.title;
    while (g.measureText(text).width > h - 84 && text.length > 4) {
      text = text.slice(0, -2);
    }
    g.fillText(text === look.title ? text : `${text.trim()}…`, 0, 0);
    g.restore();
  });
}

/** Longest prefix of the text that fits, with an ellipsis when it was cut. */
function fitText(
  g: CanvasRenderingContext2D,
  text: string,
  max: number
): string {
  let out = text;
  while (g.measureText(out).width > max && out.length > 3) {
    out = out.slice(0, -1);
  }
  return out === text ? text : `${out.trim()}…`;
}

/** The colour of a loaded cover, read from a thumbnail of it. */
export function imageColor(image: CanvasImageSource): string {
  const canvas = document.createElement('canvas');
  canvas.width = 12;
  canvas.height = 18;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  if (!g) return parseHex(undefined);
  g.drawImage(image, 0, 0, 12, 18);
  return dominantHex(g.getImageData(0, 0, 12, 18).data);
}

/** A long subtitle never fits on a spine. */
const shortTitle = (title: string) =>
  title.length > 22 ? title.split(/[:(]/)[0].trim() || title : title;

/**
 * Where the cover is calmest, as a 0..1 position for a full-height strip this
 * wide: sky, wall or plain colour instead of slices of lettering.
 */
function calmStrip(image: HTMLImageElement, share: number): number {
  const w = 48;
  const h = 72;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  if (!g) return 0;
  g.drawImage(image, 0, 0, w, h);
  const { data } = g.getImageData(0, 0, w, h);
  const light = (x: number, y: number) => {
    const i = (y * w + x) * 4;
    return data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
  };
  const busy = Array.from({ length: w - 1 }, (_, x) => {
    let sum = 0;
    for (let y = 0; y < h - 1; y++)
      sum +=
        Math.abs(light(x, y) - light(x + 1, y)) +
        Math.abs(light(x, y) - light(x, y + 1));
    return sum;
  });
  const size = Math.max(2, Math.round(w * share));
  let best = 0;
  let least = Infinity;
  // The very edge of a scan is often a border or a shadow.
  for (let x = 1; x + size < w - 1; x++) {
    const sum = busy.slice(x, x + size).reduce((n, v) => n + v, 0);
    if (sum < least) {
      least = sum;
      best = x;
    }
  }
  return best / w;
}

/**
 * A spine as a real dust jacket has it: the art of the cover carries on over
 * it. A full-height strip of the cover, softened, with the title on top.
 */
export function coverSpine(
  look: BookLook,
  image: HTMLImageElement,
  aspect: number,
  font: string
): { texture: THREE.CanvasTexture; color: string } {
  const color = imageColor(image);
  const height = 720;
  const width = Math.round(Math.min(256, Math.max(72, height * aspect)));
  const share = Math.min(0.5, (image.height * aspect) / image.width);
  const from = calmStrip(image, share);
  const soft = document.createElement('canvas');
  soft.width = 6;
  soft.height = 40;
  const small = soft.getContext('2d');
  if (small) {
    small.imageSmoothingQuality = 'high';
    small.drawImage(
      image,
      from * image.width,
      0,
      share * image.width,
      image.height,
      0,
      0,
      6,
      40
    );
  }
  const texture = canvasTexture(width, height, (g, w, h) => {
    g.imageSmoothingQuality = 'high';
    // Half a pixel in from each edge: the stretch has nothing to fade into.
    g.drawImage(soft, 0.5, 0.5, 5, 39, 0, 0, w, h);

    const mid = document.createElement('canvas');
    mid.width = mid.height = 1;
    const one = mid.getContext('2d');
    one?.drawImage(soft, 0, 4, 6, 32, 0, 0, 1, 1);
    const [r, gr, b] = one?.getImageData(0, 0, 1, 1).data ?? [40, 30, 50];
    const under = `#${[r, gr, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
    const ink = inkFor(under);
    const dark = ink === '#ffffff';
    g.fillStyle = dark ? 'rgba(0,0,0,.22)' : 'rgba(255,255,255,.22)';
    g.fillRect(0, 0, w, h);

    const round = g.createLinearGradient(0, 0, w, 0);
    round.addColorStop(0, 'rgba(0,0,0,.42)');
    round.addColorStop(0.14, 'rgba(0,0,0,.06)');
    round.addColorStop(0.4, 'rgba(255,255,255,.14)');
    round.addColorStop(0.86, 'rgba(0,0,0,.05)');
    round.addColorStop(1, 'rgba(0,0,0,.42)');
    g.fillStyle = round;
    g.fillRect(0, 0, w, h);

    g.fillStyle = ink;
    g.globalAlpha = 0.75;
    for (const y of [30, 38, h - 42, h - 34]) g.fillRect(0, y, w, 3);
    g.globalAlpha = 1;

    const room = h - 124;
    const title = shortTitle(look.title);
    const twoLines = w > 100 && !!look.author;
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate(-Math.PI / 2);
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    g.shadowColor = dark ? 'rgba(0,0,0,.6)' : 'rgba(255,255,255,.5)';
    g.shadowBlur = 8;
    let size = Math.min(w * (twoLines ? 0.42 : 0.58), 84);
    g.font = `700 ${size}px ${font}`;
    while (g.measureText(title).width > room && size > 24) {
      size -= 1;
      g.font = `700 ${size}px ${font}`;
    }
    g.fillText(fitText(g, title, room), 0, twoLines ? -w * 0.13 : 0);
    if (twoLines) {
      g.font = `italic ${Math.min(w * 0.2, 36)}px ${font}`;
      g.fillText(fitText(g, look.author, room), 0, w * 0.24);
    }
    g.restore();
  });
  return { texture, color };
}

export function loadTexture(url: string): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    new THREE.TextureLoader().load(
      url,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 8;
        resolve(texture);
      },
      undefined,
      reject
    );
  });
}

/** Canvas text needs the web font loaded first, or it draws in the fallback. */
export async function fontReady(font: string): Promise<void> {
  if (!document.fonts) return;
  await Promise.race([
    document.fonts.load(`600 24px ${font}`),
    new Promise((resolve) => setTimeout(resolve, 1500)),
  ]);
}
