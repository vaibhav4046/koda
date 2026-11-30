import * as THREE from "three";
import { isLight } from "./libraryUtils";

const TEX_W = 64;
const TEX_H = 512;
const PAD = 28;

/** Supersample canvas textures by the display's pixel ratio (1.5x floor, 2x cap to bound GPU memory) so spine text stays crisp. */
function hiDpiCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D | null } {
  const scale = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext("2d");
  ctx?.scale(scale, scale);
  return { canvas, ctx };
}

/** Draws a vertical spine label (bottom-to-top, like a real book) onto a CanvasTexture. */
export function makeSpineTexture(title: string, color: string, accent?: string): THREE.CanvasTexture {
  const { canvas, ctx } = hiDpiCanvas(TEX_W, TEX_H);
  const ink = isLight(color) ? "39, 63, 43" : "242, 245, 235";
  if (ctx) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, TEX_W, TEX_H);
    // hairline bands near head and tail, a quiet bookbinding detail
    ctx.fillStyle = `rgba(${ink}, 0.22)`;
    ctx.fillRect(0, 14, TEX_W, 2);
    ctx.fillRect(0, TEX_H - 16, TEX_W, 2);
    if (accent) {
      ctx.fillStyle = accent;
      ctx.fillRect(0, 26, TEX_W, 7);
    }

    ctx.save();
    ctx.translate(TEX_W / 2 + 9, TEX_H - PAD);
    ctx.rotate(-Math.PI / 2);
    ctx.font = '600 26px Inter, system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillStyle = `rgba(${ink}, 0.95)`;
    ctx.textBaseline = "alphabetic";
    const max = TEX_H - PAD * 2 - 18;
    let text = title;
    while (text.length > 1 && ctx.measureText(text).width > max) text = text.slice(0, -1);
    if (text !== title) text = `${text.trimEnd()}…`;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Title page shown inside an opened book: paper ground, serif title wrapped to lines, topic in leaf ink. */
export function makePageTexture(title: string, topic: string): THREE.CanvasTexture {
  const { canvas, ctx } = hiDpiCanvas(384, 512);
  if (ctx) {
    ctx.fillStyle = "#F2F5EB";
    ctx.fillRect(0, 0, 384, 512);
    ctx.fillStyle = "#1E7B00";
    ctx.font = '600 18px Inter, system-ui, sans-serif';
    ctx.fillText(topic.toUpperCase().slice(0, 28), 32, 64);
    ctx.fillStyle = "#273F2B";
    ctx.font = '34px "Instrument Serif", Georgia, serif';
    const words = title.split(/\s+/);
    let line = "";
    let y = 120;
    for (const w of words) {
      const next = line ? `${line} ${w}` : w;
      if (ctx.measureText(next).width > 320 && line) {
        ctx.fillText(line, 32, y);
        line = w;
        y += 40;
        if (y > 440) break;
      } else line = next;
    }
    if (y <= 440) ctx.fillText(line, 32, y);
    ctx.fillStyle = "rgba(39, 63, 43, 0.25)";
    ctx.fillRect(32, 470, 320, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Engraved bookcase plaque: dark plate with bevel, uppercase topic, count; the underrated plaque is paper with a caption. */
export function makePlaqueTexture(topic: string, count: number, caption?: string): THREE.CanvasTexture {
  const w = 512;
  const h = caption ? 160 : 112;
  const { canvas, ctx } = hiDpiCanvas(w, h);
  if (ctx) {
    const isPaper = Boolean(caption);
    ctx.fillStyle = isPaper ? "#F2F5EB" : "#1F3522";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = isPaper ? "#68EF3F" : "rgba(183, 189, 165, 0.45)";
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.textAlign = "center";
    const label = topic.toUpperCase().slice(0, 32);
    let size = 34;
    do ctx.font = `600 ${size--}px "Geist Mono", ui-monospace, Consolas, monospace`;
    while (size > 16 && ctx.measureText(label).width > w - 48);
    // engraved: dark cut, light lower lip
    ctx.fillStyle = isPaper ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.10)";
    ctx.fillText(label, w / 2, 54);
    ctx.fillStyle = isPaper ? "#273F2B" : "#B7BDA5";
    ctx.fillText(label, w / 2, 52);
    ctx.font = '22px "Geist Mono", ui-monospace, Consolas, monospace';
    ctx.fillStyle = isPaper ? "#1E7B00" : "rgba(183, 189, 165, 0.7)";
    ctx.fillText(`${count} ${count === 1 ? "book" : "books"}`, w / 2, 88);
    if (caption) {
      ctx.font = '20px Inter, system-ui, sans-serif';
      ctx.fillStyle = "#30322A";
      ctx.fillText(caption, w / 2, 130);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
