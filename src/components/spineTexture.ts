import * as THREE from "three";

const TEX_W = 64;
const TEX_H = 512;
const PAD = 28;

/** Draws a vertical spine label (bottom-to-top, like a real book) onto a CanvasTexture. */
export function makeSpineTexture(title: string, color: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, TEX_W, TEX_H);
    // hairline bands near head and tail, a quiet bookbinding detail
    ctx.fillStyle = "rgba(248, 250, 252, 0.18)";
    ctx.fillRect(0, 14, TEX_W, 2);
    ctx.fillRect(0, TEX_H - 16, TEX_W, 2);

    ctx.save();
    ctx.translate(TEX_W / 2 + 9, TEX_H - PAD);
    ctx.rotate(-Math.PI / 2);
    ctx.font = '500 26px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillStyle = "rgba(248, 250, 252, 0.92)";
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
