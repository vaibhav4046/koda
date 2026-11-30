import * as THREE from "three";

const TEX_W = 64;
const TEX_H = 512;
const PAD = 28;

/** Relative luminance check so paper/sage spines get forest ink, dark spines get paper text. */
function isLight(hex: string): boolean {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 140;
}

/** Draws a vertical spine label (bottom-to-top, like a real book) onto a CanvasTexture. */
export function makeSpineTexture(title: string, color: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext("2d");
  const ink = isLight(color) ? "39, 63, 43" : "242, 245, 235";
  if (ctx) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, TEX_W, TEX_H);
    // hairline bands near head and tail, a quiet bookbinding detail
    ctx.fillStyle = `rgba(${ink}, 0.22)`;
    ctx.fillRect(0, 14, TEX_W, 2);
    ctx.fillRect(0, TEX_H - 16, TEX_W, 2);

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
  tex.anisotropy = 4;
  return tex;
}
