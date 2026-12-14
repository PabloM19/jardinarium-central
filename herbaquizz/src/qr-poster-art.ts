import {create, toDataURL, toString} from 'qrcode';
import {jsPDF} from 'jspdf';

export type PosterFormat = 'a6' | 'a5' | 'a4' | 'ticket' | 'pedido' | 'story';

export type PosterSettings = {
  title: string;
  description: string;
  instruction: string;
  brand: string;
  layout: 'classic' | 'waves' | 'card';
  primary: string;
  accent: string;
  align: 'left' | 'center' | 'right';
  background: boolean;
  showLogo: boolean;
  logoAlign: 'left' | 'center' | 'right';
};

const DPI = 300;
const MM_PER_INCH = 25.4;
const STORY_WIDTH_MM = 91.44;
const STORY_HEIGHT_MM = 162.56;
const FONT = 'Quicksand, Arial, sans-serif';
const LATIN_FONT = '/assets/fonts/quicksand-21dc8b9f-878a98ae.woff2';

export const formats: Record<PosterFormat, {label: string; widthMm: number; heightMm: number}> = {
  a6: {label: 'A6', widthMm: 105, heightMm: 148},
  a5: {label: 'A5', widthMm: 148, heightMm: 210},
  a4: {label: 'A4', widthMm: 210, heightMm: 297},
  ticket: {label: 'Ticket', widthMm: 80, heightMm: 114},
  pedido: {label: 'Pedido', widthMm: 90, heightMm: 124},
  story: {label: 'Story', widthMm: STORY_WIDTH_MM, heightMm: STORY_HEIGHT_MM},
};

type Rgb = [number, number, number];
type Align = PosterSettings['align'];
type Slot = {h: number; grow?: number; draw?: (y: number) => void};

const PAPER: Rgb = [246, 244, 238];
const CREAM: Rgb = [255, 252, 247];
const INK: Rgb = [23, 49, 39];
const LIGHT: Rgb = [247, 246, 241];

let fontReady: Promise<void> | null = null;

function pxAt300(mm: number): number {
  return Math.max(1, Math.round((mm / MM_PER_INCH) * DPI));
}

function hexToRgb(value: string, fallback: Rgb): Rgb {
  const match = /^#([0-9a-fA-F]{6})$/.exec(value.trim());
  if (!match) return fallback;
  const hex = match[1];
  return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
}

function channel(value: number): number {
  const color = value / 255;
  return color <= 0.03928 ? color / 12.92 : ((color + 0.055) / 1.055) ** 2.4;
}

function luminance(color: Rgb): number {
  return 0.2126 * channel(color[0]) + 0.7152 * channel(color[1]) + 0.0722 * channel(color[2]);
}

function contrast(a: Rgb, b: Rgb): number {
  const left = luminance(a);
  const right = luminance(b);
  return (Math.max(left, right) + 0.05) / (Math.min(left, right) + 0.05);
}

function mix(a: Rgb, b: Rgb, amount: number): Rgb {
  return [
    Math.round(a[0] + (b[0] - a[0]) * amount),
    Math.round(a[1] + (b[1] - a[1]) * amount),
    Math.round(a[2] + (b[2] - a[2]) * amount),
  ];
}

function inkFor(background: Rgb, preferred: Rgb): Rgb {
  if (contrast(preferred, background) >= 4.5) return preferred;
  return contrast(INK, background) >= contrast(LIGHT, background) ? INK : LIGHT;
}

function css(color: Rgb, alpha = 1): string {
  if (alpha < 1) return `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`;
  return `rgb(${color[0]}, ${color[1]}, ${color[2]})`;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | undefined> {
  return new Promise(resolve => {
    const timer = window.setTimeout(() => resolve(undefined), ms);
    promise.then(
      value => {
        window.clearTimeout(timer);
        resolve(value);
      },
      () => {
        window.clearTimeout(timer);
        resolve(undefined);
      },
    );
  });
}

function ensureQuicksand(): Promise<void> {
  if (!fontReady) {
    fontReady = (async () => {
      if (typeof document === 'undefined' || !document.fonts) return;
      if (!document.fonts.check('16px Quicksand')) {
        const descriptors = [{weight: '400 700'}, {weight: '400'}];
        for (const descriptor of descriptors) {
          try {
            const face = new FontFace('Quicksand', `url("${LATIN_FONT}")`, {
              style: 'normal',
              weight: descriptor.weight,
              display: 'swap',
            });
            const loaded = await withTimeout(face.load(), 2500);
            if (!loaded) continue;
            document.fonts.add(loaded);
            break;
          } catch {
            /* Prueba el peso fijo si el archivo no admite un rango. */
          }
        }
      }
      await withTimeout(document.fonts.load('700 32px Quicksand'), 2500);
      await withTimeout(document.fonts.load('600 32px Quicksand'), 2500);
      await withTimeout(document.fonts.load('400 32px Quicksand'), 2500);
    })();
  }
  return fontReady;
}

function traceRoundRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  for (const paragraph of paragraphs) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    let current = '';
    for (const word of words) {
      let piece = '';
      const chunks: string[] = [];
      for (const char of word) {
        const next = piece + char;
        if (piece && ctx.measureText(next).width > maxWidth) {
          chunks.push(piece);
          piece = char;
        } else piece = next;
      }
      if (piece) chunks.push(piece);
      for (const chunk of chunks) {
        const trial = current ? `${current} ${chunk}` : chunk;
        if (current && ctx.measureText(trial).width > maxWidth) {
          lines.push(current);
          current = chunk;
        } else current = trial;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function ellipsis(ctx: CanvasRenderingContext2D, line: string, maxWidth: number): string {
  if (ctx.measureText(line).width <= maxWidth) return line;
  let text = line.trimEnd();
  while (text && ctx.measureText(`${text}…`).width > maxWidth) text = text.slice(0, -1).trimEnd();
  return text ? `${text}…` : '';
}

function anchor(align: Align, left: number, width: number): number {
  if (align === 'center') return left + width / 2;
  if (align === 'right') return left + width;
  return left;
}

function drawLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  y: number,
  size: number,
  lineHeight: number,
  align: Align,
  color: Rgb,
) {
  ctx.fillStyle = css(color);
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  lines.forEach((line, index) => {
    ctx.fillText(line, x, y + index * size * lineHeight);
  });
}

function fitBlock(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  size: number,
  weight: number,
  lineHeight: number,
  maxLines: number,
): {lines: string[]; height: number; size: number} {
  const clean = text.trim();
  if (!clean || maxWidth <= 0) return {lines: [], height: 0, size};
  ctx.font = `${weight} ${size}px ${FONT}`;
  let lines = wrapText(ctx, clean, maxWidth);
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = ellipsis(ctx, lines[maxLines - 1], maxWidth);
  }
  return {lines, height: lines.length * size * lineHeight, size};
}

function drawTracked(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  align: Align,
  tracking: number,
  color: Rgb,
) {
  const chars = [...text];
  if (!chars.length) return;
  const widths = chars.map(char => ctx.measureText(char).width);
  const total = widths.reduce((sum, width) => sum + width, 0) + tracking * (chars.length - 1);
  let cursor = x;
  if (align === 'center') cursor = x - total / 2;
  if (align === 'right') cursor = x - total;
  ctx.fillStyle = css(color);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  chars.forEach((char, index) => {
    ctx.fillText(char, cursor, y);
    cursor += widths[index] + tracking;
  });
}

function fitBrand(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  size: number,
): {text: string; size: number; tracking: number; height: number} {
  const clean = text.trim();
  if (!clean) return {text: '', size, tracking: 0, height: 0};
  let fontSize = size;
  while (fontSize >= size * 0.62) {
    ctx.font = `600 ${fontSize}px ${FONT}`;
    let tracking = fontSize * 0.14;
    while (tracking >= 0) {
      const widths = [...clean].map(char => ctx.measureText(char).width);
      const total = widths.reduce((sum, width) => sum + width, 0) + tracking * Math.max(0, clean.length - 1);
      if (total <= maxWidth) return {text: clean, size: fontSize, tracking, height: fontSize * 1.15};
      tracking -= fontSize * 0.02;
    }
    fontSize *= 0.92;
  }
  ctx.font = `600 ${fontSize}px ${FONT}`;
  return {text: ellipsis(ctx, clean, maxWidth), size: fontSize, tracking: 0, height: fontSize * 1.15};
}

function drawLogo(
  ctx: CanvasRenderingContext2D,
  logo: HTMLImageElement,
  left: number,
  y: number,
  maxWidth: number,
  maxHeight: number,
  align: Align,
  plate: boolean,
) {
  const scale = Math.min(maxWidth / logo.naturalWidth, maxHeight / logo.naturalHeight);
  const width = logo.naturalWidth * scale;
  const height = logo.naturalHeight * scale;
  const x = align === 'center' ? left + (maxWidth - width) / 2 : align === 'right' ? left + maxWidth - width : left;
  const top = y + (maxHeight - height) / 2;
  if (plate) {
    const padX = Math.max(6, maxHeight * 0.1);
    const padY = Math.max(4, maxHeight * 0.07);
    ctx.fillStyle = '#ffffff';
    traceRoundRect(ctx, x - padX, top - padY, width + padX * 2, height + padY * 2, padY);
    ctx.fill();
  }
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(logo, x, top, width, height);
  ctx.restore();
}

function drawQr(
  ctx: CanvasRenderingContext2D,
  link: string,
  x: number,
  y: number,
  size: number,
  radius: number,
  stroke: Rgb,
) {
  traceRoundRect(ctx, x, y, size, size, radius);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = css(stroke);
  ctx.lineWidth = Math.max(1, size * 0.012);
  ctx.stroke();
  const value = link.trim();
  if (!value) return;
  const symbol = create(value, {errorCorrectionLevel: 'M'});
  const count = symbol.modules.size;
  const quiet = 4;
  const cells = count + quiet * 2;
  const moduleSize = Math.max(1, Math.floor((size - ctx.lineWidth * 2) / cells));
  const drawn = moduleSize * cells;
  const originX = Math.round(x + (size - drawn) / 2);
  const originY = Math.round(y + (size - drawn) / 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(originX, originY, drawn, drawn);
  ctx.fillStyle = '#000000';
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (!symbol.modules.get(row, col)) continue;
      ctx.fillRect(originX + (col + quiet) * moduleSize, originY + (row + quiet) * moduleSize, moduleSize, moduleSize);
    }
  }
}

function fillWave(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  crest: number,
  amplitude: number,
  cycles: number,
  color: Rgb,
  side: 'top' | 'bottom',
) {
  ctx.beginPath();
  ctx.moveTo(0, side === 'top' ? 0 : height);
  const steps = Math.max(24, Math.ceil(width / 3));
  for (let step = 0; step <= steps; step += 1) {
    const x = (width * step) / steps;
    const y = crest + Math.sin((x / width) * Math.PI * 2 * cycles) * amplitude;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(width, side === 'top' ? 0 : height);
  ctx.closePath();
  ctx.fillStyle = css(color);
  ctx.fill();
}

function drawSprig(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: Rgb) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = css(color);
  ctx.fillStyle = css(color);
  ctx.lineWidth = Math.max(1, size * 0.045);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(size * 0.08, size);
  ctx.quadraticCurveTo(size * 0.28, size * 0.46, size * 0.12, size * 0.02);
  ctx.stroke();
  const leaves: Array<[number, number, number]> = [
    [0.62, 0.7, -0.5],
    [0.18, 0.46, 0.7],
    [0.58, 0.28, -0.35],
  ];
  for (const [lx, ly, rotation] of leaves) {
    ctx.save();
    ctx.translate(size * lx, size * ly);
    ctx.rotate(rotation);
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.18, size * 0.075, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function flow(slots: Slot[], top: number, bottom: number) {
  const used = slots.reduce((sum, slot) => sum + slot.h, 0);
  const extra = Math.max(0, bottom - top - used);
  const grow = slots.reduce((sum, slot) => sum + (slot.grow ?? 0), 0) || 1;
  let y = top;
  for (const slot of slots) {
    const height = slot.h + extra * ((slot.grow ?? 0) / grow);
    slot.draw?.(y);
    y += height;
  }
}

function usableLogo(logo: HTMLImageElement | null, show: boolean): logo is HTMLImageElement {
  return Boolean(show && logo && logo.complete && logo.naturalWidth > 0 && logo.naturalHeight > 0);
}

type Theme = {
  page: Rgb;
  card: Rgb;
  ink: Rgb;
  muted: Rgb;
  accent: Rgb;
  primary: Rgb;
  plateStroke: Rgb;
  logoPlate: boolean;
};

function themeFor(settings: PosterSettings): Theme {
  const primary = hexToRgb(settings.primary, [0, 99, 65]);
  const accent = hexToRgb(settings.accent, [198, 212, 0]);
  const page = settings.background ? primary : settings.layout === 'card' ? mix(PAPER, accent, 0.28) : PAPER;
  const card = settings.layout === 'card' ? CREAM : page;
  const inkSurface = settings.layout === 'card' ? card : page;
  const ink = inkFor(inkSurface, settings.background && settings.layout !== 'card' ? LIGHT : primary);
  const muted = contrast(mix(ink, inkSurface, 0.28), inkSurface) >= 3 ? mix(ink, inkSurface, 0.28) : ink;
  const plateStroke = luminance(inkSurface) > 0.78 ? accent : mix(accent, LIGHT, 0.25);
  return {page, card, ink, muted, accent, primary, plateStroke, logoPlate: luminance(inkSurface) < 0.55};
}

function paint(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  settings: PosterSettings,
  link: string,
  logo: HTMLImageElement | null,
) {
  const theme = themeFor(settings);
  const u = width / 100;
  const logoOk = usableLogo(logo, settings.showLogo);
  ctx.fillStyle = css(theme.page);
  ctx.fillRect(0, 0, width, height);

  let left = 7.4 * u;
  let right = width - 7.4 * u;
  let top = 7.2 * u;
  let bottom = height - 7.2 * u;

  if (settings.layout === 'classic') {
    ctx.fillStyle = css(theme.accent);
    ctx.fillRect(0, 0, width, 2.15 * u);
    ctx.fillRect(0, height - 2.15 * u, width, 2.15 * u);
    top += 2.4 * u;
    bottom -= 2.4 * u;
  }

  if (settings.layout === 'waves') {
    fillWave(ctx, width, height, height * 0.14, 2.1 * u, 1.15, mix(theme.accent, theme.page, settings.background ? 0.08 : 0.2), 'top');
    fillWave(ctx, width, height, height * 0.8, 2.8 * u, 1.35, settings.background ? theme.accent : theme.primary, 'bottom');
    ctx.fillStyle = css(settings.background ? LIGHT : theme.accent, 0.85);
    for (const [px, py, radius] of [
      [0.12, 0.9, 0.9],
      [0.84, 0.86, 1.25],
      [0.7, 0.94, 0.7],
    ] as const) {
      ctx.beginPath();
      ctx.arc(width * px, height * py, u * radius, 0, Math.PI * 2);
      ctx.fill();
    }
    top = 11 * u;
    bottom = height - 6.4 * u;
  }

  if (settings.layout === 'card') {
    const outer = 5.5 * u;
    ctx.save();
    ctx.shadowColor = 'rgba(23, 49, 39, 0.16)';
    ctx.shadowBlur = 2.4 * u;
    ctx.shadowOffsetY = 0.8 * u;
    traceRoundRect(ctx, outer, outer, width - outer * 2, height - outer * 2, 3.2 * u);
    ctx.fillStyle = css(theme.card);
    ctx.fill();
    ctx.restore();
    ctx.save();
    traceRoundRect(ctx, outer, outer, width - outer * 2, height - outer * 2, 3.2 * u);
    ctx.clip();
    ctx.fillStyle = css(theme.accent);
    ctx.fillRect(outer, outer, width - outer * 2, 2.3 * u);
    ctx.restore();
    left = outer + 5.4 * u;
    right = width - outer - 5.4 * u;
    top = outer + 6.2 * u;
    bottom = height - outer - 5.2 * u;
  }

  const contentWidth = Math.max(1, right - left);
  const qrSize = Math.min(contentWidth * 0.74, Math.max(contentWidth * 0.46, height * 0.34), bottom - top - 18 * u);
  const safeQr = Math.max(u * 28, qrSize);

  const measure = (scale: number) => {
    const title = fitBlock(ctx, settings.title, contentWidth, 7.7 * u * scale, 700, 1.12, 3);
    const description = fitBlock(ctx, settings.description, contentWidth, 4.15 * u * scale, 500, 1.28, 5);
    const instruction = fitBlock(ctx, settings.instruction, contentWidth, 3.7 * u * scale, 600, 1.2, 2);
    const brand = fitBrand(ctx, settings.brand, contentWidth, 3.35 * u * scale);
    const logoH = logoOk ? 12 * u : 0;
    const gaps =
      (logoOk ? 2.1 * u : 0) +
      (brand.height && (title.height || description.height) ? 1.5 * u : 0) +
      (title.height && description.height ? 1.5 * u : 0) +
      2.2 * u +
      (instruction.height ? 1.8 * u : 0.8 * u);
    return {
      title,
      description,
      instruction,
      brand,
      logoH,
      used: logoH + brand.height + title.height + description.height + instruction.height + safeQr + gaps,
    };
  };

  let low = 0.62;
  let high = 1;
  if (measure(low).used > bottom - top) high = low;
  else {
    for (let step = 0; step < 10; step += 1) {
      const mid = (low + high) / 2;
      if (measure(mid).used <= bottom - top) low = mid;
      else high = mid;
    }
  }
  const fitted = measure(low);
  const align = settings.align;
  const x = anchor(align, left, contentWidth);

  const slots: Slot[] = [];
  if (logoOk) {
    slots.push({
      h: fitted.logoH,
      draw: y => {
        try {
          drawLogo(ctx, logo, left, y, contentWidth, fitted.logoH, settings.logoAlign, theme.logoPlate || settings.layout === 'waves');
        } catch {
          /* Un logotipo ilegible no impide el resto del cartel. */
        }
      },
    });
    slots.push({h: 2.1 * u});
  }
  if (fitted.brand.text) {
    slots.push({
      h: fitted.brand.height,
      draw: y => {
        ctx.font = `600 ${fitted.brand.size}px ${FONT}`;
        drawTracked(ctx, fitted.brand.text, x, y, align, fitted.brand.tracking, theme.accent === theme.ink ? theme.ink : inkFor(settings.layout === 'card' ? theme.card : theme.page, theme.accent));
      },
    });
    if (fitted.title.height || fitted.description.height) slots.push({h: 1.5 * u});
  }
  if (fitted.title.lines.length) {
    slots.push({
      h: fitted.title.height,
      draw: y => {
        ctx.font = `700 ${fitted.title.size}px ${FONT}`;
        drawLines(ctx, fitted.title.lines, x, y, fitted.title.size, 1.12, align, theme.ink);
      },
    });
  }
  if (fitted.title.height && fitted.description.height) slots.push({h: 1.5 * u});
  if (fitted.description.lines.length) {
    slots.push({
      h: fitted.description.height,
      draw: y => {
        ctx.font = `500 ${fitted.description.size}px ${FONT}`;
        drawLines(ctx, fitted.description.lines, x, y, fitted.description.size, 1.28, align, theme.muted);
      },
    });
  }
  slots.push({h: 2.2 * u, grow: 0.72});
  if (fitted.instruction.lines.length) {
    slots.push({
      h: fitted.instruction.height,
      draw: y => {
        ctx.font = `600 ${fitted.instruction.size}px ${FONT}`;
        drawLines(ctx, fitted.instruction.lines, x, y, fitted.instruction.size, 1.2, align, theme.ink);
      },
    });
    slots.push({h: 1.8 * u});
  } else slots.push({h: 0.8 * u});
  slots.push({h: 0, grow: 0.28});
  slots.push({
    h: safeQr,
    draw: y => {
      const qx = left + (contentWidth - safeQr) / 2;
      if (settings.layout === 'waves') {
        ctx.beginPath();
        ctx.fillStyle = css(mix(theme.accent, LIGHT, 0.45), 0.95);
        ctx.arc(qx + safeQr / 2, y + safeQr / 2, safeQr * 0.64, 0, Math.PI * 2);
        ctx.fill();
      }
      drawQr(ctx, link, qx, y, safeQr, Math.min(2.4 * u, safeQr * 0.08), theme.plateStroke);
      if (settings.layout === 'classic') {
        const side = (width - safeQr) / 2;
        if (side > 14 * u) drawSprig(ctx, 3.2 * u, y + safeQr - 12 * u, 11 * u, theme.accent);
      }
    },
  });

  flow(slots, top, bottom);
}

export async function renderPoster(
  canvas: HTMLCanvasElement,
  format: PosterFormat,
  settings: PosterSettings,
  link: string,
  logo: HTMLImageElement | null,
  maxWidth?: number,
): Promise<void> {
  await ensureQuicksand();
  const spec = formats[format];
  const fullWidth = pxAt300(spec.widthMm);
  const fullHeight = pxAt300(spec.heightMm);
  const cap = typeof maxWidth === 'number' && Number.isFinite(maxWidth) && maxWidth > 0 ? maxWidth : 0;
  const width = cap && fullWidth > cap ? Math.max(1, Math.round(cap)) : fullWidth;
  const height = cap && fullWidth > cap ? Math.max(1, Math.round(fullHeight * (width / fullWidth))) : fullHeight;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', {alpha: false});
  if (!ctx) throw new Error('No se ha podido dibujar el cartel.');
  paint(ctx, width, height, settings, link, logo);
}

function clickDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function downloadCanvas(canvas: HTMLCanvasElement, filename: string): Promise<void> {
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('No se ha podido crear el PNG del cartel.');
  clickDownload(blob, filename);
}

export async function downloadPosterPdf(canvas: HTMLCanvasElement, format: PosterFormat, filename: string): Promise<void> {
  const spec = formats[format];
  const pdf = new jsPDF({
    orientation: spec.widthMm > spec.heightMm ? 'landscape' : 'portrait',
    unit: 'mm',
    format: [spec.widthMm, spec.heightMm],
    compress: true,
  });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pageWidth, pageHeight, undefined, 'FAST');
  await pdf.save(filename, {returnPromise: true});
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, body] = dataUrl.split(',');
  const mime = /^data:([^;,]+)/.exec(header)?.[1] ?? 'image/png';
  const binary = atob(body ?? '');
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new Blob([bytes], {type: mime});
}

export async function downloadQr(link: string, extension: 'svg' | 'png', filename: string): Promise<void> {
  const value = link.trim();
  if (!value) throw new Error('No hay un enlace para el QR.');
  if (extension === 'svg') {
    const svg = await toString(value, {
      type: 'svg',
      errorCorrectionLevel: 'M',
      margin: 4,
      color: {dark: '#000000', light: '#ffffff'},
    });
    clickDownload(new Blob([svg], {type: 'image/svg+xml;charset=utf-8'}), filename);
    return;
  }
  const png = await toDataURL(value, {
    errorCorrectionLevel: 'M',
    margin: 4,
    width: 1200,
    color: {dark: '#000000', light: '#ffffff'},
  });
  clickDownload(dataUrlToBlob(png), filename);
}
