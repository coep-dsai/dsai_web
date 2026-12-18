/** 3×3 Sobel kernel (horizontal gradient). */
export const SOBEL_X = [
  [-1, 0, 1],
  [-2, 0, 2],
  [-1, 0, 1],
];

/** Valid 2-D convolution (cross-correlation, as in CNNs). Returns the map and its max |value|. */
export function convolve(img: number[][], K: number[][]): { out: number[][]; mx: number } {
  const kh = K.length;
  const kw = K[0].length;
  const oh = img.length - kh + 1;
  const ow = img[0].length - kw + 1;
  const out: number[][] = [];
  let mx = 1e-6;
  for (let y = 0; y < oh; y++) {
    const row: number[] = [];
    for (let x = 0; x < ow; x++) {
      let s = 0;
      for (let j = 0; j < kh; j++) for (let i = 0; i < kw; i++) s += K[j][i] * img[y + j][x + i];
      row.push(s);
      mx = Math.max(mx, Math.abs(s));
    }
    out.push(row);
  }
  return { out, mx };
}

interface CvData {
  img: number[][];
  out: number[][];
  mx: number;
}

/** Render a 16×16 "A" with Chakra Petch. Call `reset` after the font loads. */
export function createCvViz() {
  let data: CvData | null = null;
  const get = (): CvData => {
    if (data) return data;
    const oc = document.createElement('canvas');
    oc.width = oc.height = 16;
    const c = oc.getContext('2d')!;
    c.fillStyle = '#000';
    c.font = '700 15px "Chakra Petch", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('A', 8, 9);
    const d = c.getImageData(0, 0, 16, 16).data;
    const img: number[][] = [];
    for (let y = 0; y < 16; y++) {
      const row: number[] = [];
      for (let x = 0; x < 16; x++) row.push(d[(y * 16 + x) * 4 + 3] / 255);
      img.push(row);
    }
    data = { img, ...convolve(img, SOBEL_X) };
    return data;
  };

  const draw = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => {
    const d = get();
    const cs = Math.min((w - 60) / 30, (h - 30) / 16);
    const ox = 6;
    const oy = 22;
    const ox2 = ox + cs * 16 + 48;
    const k = Math.floor(t * 9) % (14 * 14 + 30);
    const kx = k % 14;
    const ky = Math.floor(k / 14);
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = 'rgba(10,10,10,' + (0.06 + d.img[y][x] * 0.9).toFixed(3) + ')';
        ctx.fillRect(ox + x * cs, oy + y * cs, cs - 1, cs - 1);
      }
    for (let y = 0; y < 14; y++)
      for (let x = 0; x < 14; x++) {
        if (y * 14 + x > k) continue;
        const v = d.out[y][x] / d.mx;
        ctx.fillStyle = v >= 0 ? 'rgba(10,10,10,' + (v * 0.95).toFixed(3) + ')' : 'rgba(10,10,10,0)';
        ctx.fillRect(ox2 + x * cs, oy + (y + 1) * cs, cs - 1, cs - 1);
        if (v < 0) {
          ctx.strokeStyle = 'rgba(10,10,10,' + (-v * 0.9).toFixed(3) + ')';
          ctx.strokeRect(ox2 + x * cs + 1, oy + (y + 1) * cs + 1, cs - 3, cs - 3);
        }
      }
    ctx.strokeStyle = '#0A0A0A';
    ctx.lineWidth = 1;
    ctx.strokeRect(ox2 - 1, oy + cs - 1, cs * 14 + 1, cs * 14 + 1);
    if (k < 196) {
      ctx.lineWidth = 2;
      ctx.strokeRect(ox + kx * cs - 1, oy + ky * cs - 1, cs * 3 + 1, cs * 3 + 1);
      ctx.strokeRect(ox2 + kx * cs - 1, oy + (ky + 1) * cs - 1, cs + 1, cs + 1);
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.moveTo(ox + (kx + 3) * cs, oy + (ky + 1.5) * cs);
      ctx.lineTo(ox2 + kx * cs, oy + (ky + 1.5) * cs);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.lineWidth = 1;
    ctx.fillStyle = '#0A0A0A';
    ctx.font = '12px "IBM Plex Sans", sans-serif';
    ctx.fillText('input 16×16', ox, 14);
    ctx.fillText('feature map 14×14', ox2, 14);
  };

  return {
    draw,
    reset: () => {
      data = null;
    },
  };
}
