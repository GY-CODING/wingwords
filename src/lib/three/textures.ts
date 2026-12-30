import * as THREE from 'three';
import {
  CoverPalette,
  coverPalette,
  inkFor,
  parseHex,
  shade,
} from '@/utils/three/color';
import { hashUnit } from '@/utils/three/shelfLayout';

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
  texture.anisotropy = 16;
  return texture;
}

export function wrapText(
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
    const end = wrapText(g, look.title, 52, h * 0.6, w - 104, 62, 4);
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

/** The colours of a loaded cover, read from a thumbnail of it. */
function imagePalette(image: CanvasImageSource, seed: number): CoverPalette {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 48;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  if (!g) return coverPalette([], seed);
  g.drawImage(image, 0, 0, 32, 48);
  return coverPalette(g.getImageData(0, 0, 32, 48).data, seed);
}

/** A long subtitle never fits on a spine. */
const shortTitle = (title: string) =>
  title.length > 22 ? title.split(/[:(]/)[0].trim() || title : title;

const GOLD = '#f2d291';

/**
 * A bound spine in the colours of its cover, in one of three designs so that
 * neighbours differ: blocks at both ends, a label behind the title, or a
 * window with the art of the cover.
 */
export function coverSpine(
  look: BookLook,
  image: HTMLImageElement,
  aspect: number,
  font: string
): { texture: THREE.CanvasTexture; color: string } {
  const seed = hashUnit(look.title);
  const { main, accent } = imagePalette(image, seed);
  const height = 1024;
  const width = Math.round(Math.min(360, Math.max(96, height * aspect)));
  const design = Math.floor(hashUnit(look.title, 3) * 3);
  const texture = canvasTexture(width, height, (g, w, h) => {
    g.imageSmoothingQuality = 'high';
    g.fillStyle = main;
    g.fillRect(0, 0, w, h);

    const foil = inkFor(main) === '#ffffff' ? GOLD : shade(main, -0.6);
    const line = (y: number, size = 4) => {
      g.fillStyle = foil;
      g.fillRect(0, y, w, size);
    };
    let from = 60;
    let to = h - 60;
    let under = main;
    if (design === 0) {
      g.fillStyle = accent;
      g.fillRect(0, 0, w, 92);
      g.fillRect(0, h - 92, w, 92);
      line(92);
      line(h - 96);
      from = 124;
      to = h - 124;
    } else if (design === 1) {
      under = accent;
      from = 130;
      to = h - 130;
      g.fillStyle = accent;
      g.fillRect(0, from - 30, w, to - from + 60);
      for (const y of [from - 34, to + 30, 40, 52, h - 56, h - 44]) line(y);
    } else {
      const tall = Math.min(230, w * 1.5);
      const scale = Math.max(w / image.width, tall / image.height);
      g.save();
      g.beginPath();
      g.rect(0, 0, w, tall);
      g.clip();
      g.drawImage(
        image,
        (w - image.width * scale) / 2,
        (tall - image.height * scale) / 2,
        image.width * scale,
        image.height * scale
      );
      g.restore();
      for (const y of [tall, h - 64, h - 52]) line(y);
      from = tall + 34;
      to = h - 92;
    }

    // Light falls off towards the hinges.
    const round = g.createLinearGradient(0, 0, w, 0);
    round.addColorStop(0, 'rgba(0,0,0,.3)');
    round.addColorStop(0.16, 'rgba(0,0,0,0)');
    round.addColorStop(0.36, 'rgba(255,255,255,.16)');
    round.addColorStop(0.6, 'rgba(255,255,255,0)');
    round.addColorStop(1, 'rgba(0,0,0,.3)');
    g.fillStyle = round;
    g.fillRect(0, 0, w, h);

    const room = to - from;
    const title = shortTitle(look.title);
    const twoLines = w > 150 && !!look.author;
    g.save();
    g.translate(w / 2, (from + to) / 2);
    g.rotate(-Math.PI / 2);
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    g.fillStyle = inkFor(under);
    let size = Math.min(w * (twoLines ? 0.42 : 0.6), 120);
    g.font = `700 ${size}px ${font}`;
    while (g.measureText(title).width > room && size > 34) {
      size -= 1;
      g.font = `700 ${size}px ${font}`;
    }
    g.fillText(fitText(g, title, room), 0, twoLines ? -w * 0.13 : 0);
    if (twoLines) {
      g.font = `italic ${Math.min(w * 0.2, 50)}px ${font}`;
      g.fillText(fitText(g, look.author, room), 0, w * 0.24);
    }
    g.restore();
  });
  return { texture, color: main };
}

export function loadTexture(url: string): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    new THREE.TextureLoader().load(
      url,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 16;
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
