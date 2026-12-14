import {useEffect, useRef, useState} from 'react';
import {parseConfig, type Config} from './model';
import {
  downloadCanvas,
  downloadPosterPdf,
  downloadQr,
  formats,
  renderPoster,
  type PosterFormat,
  type PosterSettings,
} from './qr-poster-art';
import './qr-poster.css';

const FORMAT_ORDER: PosterFormat[] = ['a6', 'a5', 'a4', 'ticket', 'pedido', 'story'];
const LAYOUTS: {id: PosterSettings['layout']; label: string}[] = [
  {id: 'classic', label: 'Clásico'},
  {id: 'waves', label: 'Olas'},
  {id: 'card', label: 'Tarjeta'},
];
const ALIGNS: {id: PosterSettings['align']; label: string}[] = [
  {id: 'left', label: 'Izquierda'},
  {id: 'center', label: 'Centro'},
  {id: 'right', label: 'Derecha'},
];
const BERROA_LOGO = '/assets/images/cropped-logo_es2-60cf1e3f.png';
const LIMITS = {title: 80, description: 160, instruction: 72, brand: 40};

type ShareRecord = {id: string; url: string; fingerprint: string};
type ShareStore = {current: ShareRecord | null; previous: ShareRecord | null};
type LinkPhase = 'unpublished' | 'checking' | 'ready' | 'missing' | 'stale' | 'expired' | 'unreachable';

function prefsKey(projectId: string) {
  return `herbaquizz.poster.prefs.${projectId}`;
}
function sharesKey(projectId: string) {
  return `herbaquizz.poster.shares.${projectId}`;
}
function sortValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortValue);
  if (value && typeof value === 'object') {
    const source = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(source).sort()) sorted[key] = sortValue(source[key]);
    return sorted;
  }
  return value;
}
function fingerprint(value: unknown): string {
  const json = JSON.stringify(sortValue(value));
  let hash = 2166136261;
  for (let index = 0; index < json.length; index++) {
    hash ^= json.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}
function clip(value: unknown, max: number, fallback: string) {
  const text = typeof value === 'string' ? value : fallback;
  return text.slice(0, max);
}
function hexColor(value: unknown, fallback: string) {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value) ? value.toLowerCase() : fallback;
}
function isFormat(value: unknown): value is PosterFormat {
  return FORMAT_ORDER.includes(value as PosterFormat);
}
function isLayout(value: unknown): value is PosterSettings['layout'] {
  return value === 'classic' || value === 'waves' || value === 'card';
}
function isAlign(value: unknown): value is PosterSettings['align'] {
  return value === 'left' || value === 'center' || value === 'right';
}
function defaultSettings(published: Config | null): PosterSettings {
  return {
    title: clip(published?.title || 'Encuentra tu planta', LIMITS.title, 'Encuentra tu planta'),
    description: clip(published?.description || 'Responde unas preguntas y descubre qué planta encaja contigo.', LIMITS.description, ''),
    instruction: 'Escanea el código y empieza el test.',
    brand: clip(published?.brand || 'Berroa', LIMITS.brand, 'Berroa'),
    layout: 'classic',
    primary: hexColor(published?.theme.primary, '#006341'),
    accent: hexColor(published?.theme.accent, '#c6d400'),
    align: 'center',
    background: true,
    showLogo: true,
    logoAlign: 'center',
  };
}
function readPrefs(projectId: string, published: Config | null): {format: PosterFormat; settings: PosterSettings} | null {
  try {
    const raw = localStorage.getItem(prefsKey(projectId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PosterSettings> & {format?: unknown};
    const base = defaultSettings(published);
    return {
      format: isFormat(parsed.format) ? parsed.format : 'a5',
      settings: {
        title: clip(parsed.title, LIMITS.title, base.title),
        description: clip(parsed.description, LIMITS.description, base.description),
        instruction: clip(parsed.instruction, LIMITS.instruction, base.instruction),
        brand: clip(parsed.brand, LIMITS.brand, base.brand),
        layout: isLayout(parsed.layout) ? parsed.layout : base.layout,
        primary: hexColor(parsed.primary, base.primary),
        accent: hexColor(parsed.accent, base.accent),
        align: isAlign(parsed.align) ? parsed.align : base.align,
        background: typeof parsed.background === 'boolean' ? parsed.background : base.background,
        showLogo: typeof parsed.showLogo === 'boolean' ? parsed.showLogo : base.showLogo,
        logoAlign: isAlign(parsed.logoAlign) ? parsed.logoAlign : base.logoAlign,
      },
    };
  } catch {
    return null;
  }
}
function writePrefs(projectId: string, format: PosterFormat, settings: PosterSettings) {
  try {
    localStorage.setItem(prefsKey(projectId), JSON.stringify({format, ...settings}));
  } catch {
    /* El cartel sigue usable en esta visita. */
  }
}
function emptyShares(): ShareStore {
  return {current: null, previous: null};
}
function isShareRecord(value: unknown): value is ShareRecord {
  if (!value || typeof value !== 'object') return false;
  const record = value as ShareRecord;
  return typeof record.id === 'string' && record.id.length > 0 && typeof record.url === 'string' && record.url.length > 0 && typeof record.fingerprint === 'string';
}
function readShares(projectId: string): ShareStore {
  try {
    const parsed = JSON.parse(localStorage.getItem(sharesKey(projectId)) || 'null') as Partial<ShareStore> | null;
    return {
      current: isShareRecord(parsed?.current) ? parsed.current : null,
      previous: isShareRecord(parsed?.previous) ? parsed.previous : null,
    };
  } catch {
    return emptyShares();
  }
}
function writeShares(projectId: string, store: ShareStore) {
  try {
    localStorage.setItem(sharesKey(projectId), JSON.stringify(store));
  } catch {
    /* Sin almacenamiento local el enlace de esta visita se conserva en memoria. */
  }
}
function idFromShareUrl(url: string): string | null {
  try {
    const base = new URL(url, location.origin);
    const hashParts = base.hash.replace(/^#/, '').split('/').filter(Boolean);
    const hashAt = hashParts.lastIndexOf('shared');
    if (hashAt >= 0 && hashParts[hashAt + 1]) return decodeURIComponent(hashParts[hashAt + 1]);
    const pathParts = base.pathname.split('/').filter(Boolean);
    const pathAt = pathParts.lastIndexOf('shares');
    if (pathAt >= 0 && pathParts[pathAt + 1]) return decodeURIComponent(pathParts[pathAt + 1]);
  } catch {
    return null;
  }
  return null;
}
async function shareMatches(record: ShareRecord, published: Config, signal: AbortSignal): Promise<'match' | 'snapshot' | 'gone' | 'unreachable'> {
  if (idFromShareUrl(record.url) !== record.id) return 'gone';
  try {
    const response = await fetch(`/api/herbaquizz/shares/${encodeURIComponent(record.id)}`, {
      signal,
      headers: {accept: 'application/json'},
    });
    if (!response.ok) return 'gone';
    const body = await response.json() as {config?: unknown};
    let config: Config;
    try {
      config = parseConfig(body?.config);
    } catch {
      return 'gone';
    }
    const current = fingerprint(config);
    if (current === fingerprint(published) && current === record.fingerprint) return 'match';
    if (current === record.fingerprint) return 'snapshot';
    return 'gone';
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    return 'unreachable';
  }
}
function fileSlug(value: string) {
  const clean = value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return clean.slice(0, 42) || 'herbaquizz';
}
function loadImage(src: string, signal: AbortSignal) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    if (!src.startsWith('data:')) image.crossOrigin = 'anonymous';
    const finish = (error?: Error) => {
      image.onload = null;
      image.onerror = null;
      if (error) reject(error);
      else resolve(image);
    };
    signal.addEventListener('abort', () => finish(new DOMException('Aborted', 'AbortError')), {once: true});
    image.onload = () => finish();
    image.onerror = () => finish(new Error('logo'));
    image.src = src;
  });
}
function localAddress(link: string) {
  try {
    return /^(localhost|127\.0\.0\.1|::1)$/i.test(new URL(link).hostname);
  } catch {
    return false;
  }
}
function closeOwnedWindow(owned: Window | null) {
  if (!owned || owned.closed) return;
  try {
    owned.close();
  } catch {
    /* La ventana ya no está disponible. */
  }
}

export function QrPoster({projectId, published}: {projectId: string; published: Config | null}) {
  const publishedKey = published ? fingerprint(published) : '';
  const [format, setFormat] = useState<PosterFormat>('a5');
  const [settings, setSettings] = useState<PosterSettings>(() => defaultSettings(published));
  const [prefsReady, setPrefsReady] = useState(false);
  const [link, setLink] = useState('');
  const [phase, setPhase] = useState<LinkPhase>(published ? 'checking' : 'unpublished');
  const [sameVersionPrevious, setSameVersionPrevious] = useState<ShareRecord | null>(null);
  const [olderVersion, setOlderVersion] = useState<ShareRecord | null>(null);
  const [olderStillOpens, setOlderStillOpens] = useState(false);
  const [logo, setLogo] = useState<HTMLImageElement | null>(null);
  const [logoNote, setLogoNote] = useState('');
  const [frameWidth, setFrameWidth] = useState(420);
  const [previewing, setPreviewing] = useState(false);
  const [previewError, setPreviewError] = useState('');
  const [action, setAction] = useState<'link' | 'png' | 'pdf' | 'print' | 'svg' | 'qr' | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const aliveRef = useRef(true);
  const printWindowRef = useRef<Window | null>(null);
  const paintGen = useRef(0);
  const createAbort = useRef<AbortController | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      createAbort.current?.abort();
      closeOwnedWindow(printWindowRef.current);
      printWindowRef.current = null;
    };
  }, []);

  useEffect(() => {
    const stored = readPrefs(projectId, published);
    if (stored) {
      setFormat(stored.format);
      setSettings(stored.settings);
    } else {
      setFormat('a5');
      setSettings(defaultSettings(published));
    }
    setPrefsReady(true);
  }, [projectId, publishedKey]);

  useEffect(() => {
    if (!prefsReady) return;
    writePrefs(projectId, format, settings);
  }, [prefsReady, projectId, format, settings]);

  useEffect(() => {
    const node = frameRef.current;
    if (!node) return;
    const measure = () => setFrameWidth(Math.max(240, Math.floor(node.clientWidth)));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const logoSource = published?.logo.trim() ? published.logo : BERROA_LOGO;
    setLogo(null);
    setLogoNote('');
    loadImage(logoSource, controller.signal)
      .then(image => {
        if (!aliveRef.current) return;
        setLogo(image);
      })
      .catch((reason: unknown) => {
        if (!aliveRef.current || (reason instanceof DOMException && reason.name === 'AbortError')) return;
        if (logoSource !== BERROA_LOGO) {
          loadImage(BERROA_LOGO, controller.signal)
            .then(image => {
              if (!aliveRef.current) return;
              setLogo(image);
              setLogoNote('No se ha podido usar el logotipo publicado. Se muestra el de Berroa.');
            })
            .catch((fallback: unknown) => {
              if (!aliveRef.current || (fallback instanceof DOMException && fallback.name === 'AbortError')) return;
              setLogo(null);
              setLogoNote('No hay un logotipo disponible para el cartel.');
            });
          return;
        }
        setLogo(null);
        setLogoNote('No hay un logotipo local de Berroa disponible.');
      });
    return () => controller.abort();
  }, [published?.logo]);

  useEffect(() => {
    const controller = new AbortController();
    setMessage('');
    setError('');
    setSameVersionPrevious(null);
    setOlderVersion(null);
    setOlderStillOpens(false);
    if (!published) {
      setLink('');
      setPhase('unpublished');
      return () => controller.abort();
    }
    const store = readShares(projectId);
    const records = [store.current, store.previous].filter((item): item is ShareRecord => Boolean(item));
    const match = records.find(item => item.fingerprint === publishedKey) ?? null;
    const older = records.find(item => item.fingerprint !== publishedKey) ?? null;
    setOlderVersion(older);
    if (!match) {
      setLink('');
      setPhase(older ? 'stale' : 'missing');
      if (older) {
        shareMatches(older, published, controller.signal).then(result => {
          if (!aliveRef.current) return;
          setOlderStillOpens(result === 'snapshot');
        }).catch(() => undefined);
      }
      return () => controller.abort();
    }
    const sibling = records.find(item => item !== match && item.fingerprint === publishedKey) ?? null;
    setPhase('checking');
    shareMatches(match, published, controller.signal)
      .then(result => {
        if (!aliveRef.current) return;
        if (result === 'match') {
          setLink(match.url);
          setSameVersionPrevious(sibling);
          setPhase('ready');
          return;
        }
        setLink('');
        setPhase(result === 'unreachable' ? 'unreachable' : 'expired');
      })
      .catch((reason: unknown) => {
        if (!aliveRef.current || (reason instanceof DOMException && reason.name === 'AbortError')) return;
        setLink('');
        setPhase('unreachable');
      });
    return () => controller.abort();
  }, [projectId, publishedKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!published || !canvas) {
      setPreviewing(false);
      return;
    }
    const generation = ++paintGen.current;
    const timer = window.setTimeout(() => {
      const offscreen = document.createElement('canvas');
      const posterLogo = settings.showLogo ? logo : null;
      const maxWidth = frameWidth * Math.min(window.devicePixelRatio || 1, 2);
      setPreviewing(true);
      renderPoster(offscreen, format, settings, link, posterLogo, maxWidth)
        .then(() => {
          if (!aliveRef.current || generation !== paintGen.current) return;
          const target = canvasRef.current;
          const context = target?.getContext('2d');
          if (!target || !context) return;
          target.width = offscreen.width;
          target.height = offscreen.height;
          context.drawImage(offscreen, 0, 0);
          setPreviewError('');
          setPreviewing(false);
        })
        .catch(() => {
          if (!aliveRef.current || generation !== paintGen.current) return;
          setPreviewError('No se ha podido actualizar la vista previa.');
          setPreviewing(false);
        });
    }, 220);
    return () => window.clearTimeout(timer);
  }, [published, link, format, settings, logo, frameWidth]);

  function patch(partial: Partial<PosterSettings>) {
    setSettings(current => ({...current, ...partial}));
  }
  function resetPrefs() {
    setFormat('a5');
    setSettings(defaultSettings(published));
    setMessage('Textos y estilo restablecidos para este test.');
    setError('');
  }
  async function createLink() {
    if (!published || action) return;
    createAbort.current?.abort();
    const controller = new AbortController();
    createAbort.current = controller;
    setAction('link');
    setError('');
    setMessage('');
    try {
      const response = await fetch('/api/herbaquizz/shares', {
        method: 'POST',
        headers: {'content-type': 'application/json', accept: 'application/json'},
        body: JSON.stringify({projectId, config: published}),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error('No se ha podido crear el enlace.');
      const body = await response.json() as {id?: unknown; url?: unknown};
      if (typeof body.id !== 'string' || typeof body.url !== 'string') throw new Error('La respuesta no incluye el enlace.');
      const record: ShareRecord = {id: body.id, url: body.url, fingerprint: fingerprint(published)};
      const check = await shareMatches(record, published, controller.signal);
      if (check !== 'match') throw new Error('El enlace creado no abre esta versión publicada.');
      if (!aliveRef.current) return;
      const store = readShares(projectId);
      const previous = store.current && store.current.url !== record.url ? store.current : store.previous;
      writeShares(projectId, {current: record, previous: previous ?? null});
      setLink(record.url);
      setPhase('ready');
      const older = previous && previous.fingerprint !== record.fingerprint ? previous : null;
      setSameVersionPrevious(previous && previous.fingerprint === record.fingerprint ? previous : null);
      setOlderVersion(older);
      setOlderStillOpens(false);
      setMessage('Enlace creado para la versión publicada.');
      if (older) {
        shareMatches(older, published, controller.signal).then(result => {
          if (aliveRef.current) setOlderStillOpens(result === 'snapshot');
        }).catch(() => undefined);
      }
    } catch (reason) {
      if (!aliveRef.current || (reason instanceof DOMException && reason.name === 'AbortError')) return;
      setError(reason instanceof Error ? reason.message : 'No se ha podido crear el enlace.');
    } finally {
      if (aliveRef.current) setAction(null);
    }
  }
  async function copyLink(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      if (aliveRef.current) setMessage('Enlace copiado.');
    } catch {
      const field = document.createElement('textarea');
      field.value = url;
      field.setAttribute('readonly', '');
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand('copy');
      field.remove();
      if (aliveRef.current) setMessage(copied ? 'Enlace copiado.' : 'Selecciona el enlace y cópialo manualmente.');
    }
  }
  async function shareLink() {
    if (!link) return;
    if (navigator.share) {
      try {
        await navigator.share({title: settings.title, text: settings.instruction, url: link});
        return;
      } catch (reason) {
        if (reason instanceof DOMException && reason.name === 'AbortError') return;
      }
    }
    await copyLink(link);
  }
  function discardPrintWindow(owned: Window | null) {
    if (printWindowRef.current === owned) printWindowRef.current = null;
    closeOwnedWindow(owned);
  }
  async function withExport(kind: 'png' | 'pdf' | 'print', task: (canvas: HTMLCanvasElement) => Promise<void>, onFail?: () => void) {
    if (!published || !link || action) {
      onFail?.();
      return;
    }
    setAction(kind);
    setError('');
    try {
      const offscreen = document.createElement('canvas');
      const posterLogo = settings.showLogo ? logo : null;
      await renderPoster(offscreen, format, settings, link, posterLogo);
      if (!aliveRef.current) {
        onFail?.();
        return;
      }
      await task(offscreen);
    } catch {
      onFail?.();
      if (aliveRef.current) setError('No se ha podido preparar el archivo del cartel.');
    } finally {
      if (aliveRef.current) setAction(null);
    }
  }
  async function printCanvas(canvas: HTMLCanvasElement, printWindow: Window | null) {
    const pdfName = `${fileSlug(settings.title)}-cartel.pdf`;
    const savePdf = (blocked: boolean) => downloadPosterPdf(canvas, format, pdfName).then(() => {
      if (!aliveRef.current) return;
      setMessage(blocked
        ? 'El navegador ha bloqueado la ventana de impresión. Se ha descargado el PDF.'
        : 'No se ha podido abrir la impresión. Se ha descargado el PDF.');
    });
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!aliveRef.current) {
      discardPrintWindow(printWindow);
      return;
    }
    if (!blob || !printWindow || printWindow.closed) {
      discardPrintWindow(printWindow);
      await savePdf(Boolean(blob) && !printWindow);
      return;
    }
    const objectUrl = URL.createObjectURL(blob);
    let settled = false;
    const failImage = () => {
      if (settled) return;
      settled = true;
      URL.revokeObjectURL(objectUrl);
      discardPrintWindow(printWindow);
      if (!aliveRef.current) return;
      void savePdf(false).catch(() => {
        if (aliveRef.current) setError('No se ha podido preparar el archivo del cartel.');
      });
    };
    try {
      const page = formats[format];
      const width = `${page.widthMm}mm`;
      const height = `${page.heightMm}mm`;
      printWindow.document.write(`<!DOCTYPE html><title>Cartel</title><style>@page{size:${width} ${height};margin:0}html,body{margin:0;width:${width};height:${height}}img{display:block;width:${width};height:${height}}</style><img alt="">`);
      printWindow.document.close();
      const image = printWindow.document.querySelector('img');
      if (!image) {
        URL.revokeObjectURL(objectUrl);
        discardPrintWindow(printWindow);
        await savePdf(false);
        return;
      }
      image.addEventListener('error', failImage, {once: true});
      image.addEventListener('load', () => {
        if (settled) return;
        if (!aliveRef.current || printWindow.closed) {
          settled = true;
          URL.revokeObjectURL(objectUrl);
          discardPrintWindow(printWindow);
          return;
        }
        try {
          printWindow.focus();
          printWindow.print();
          settled = true;
          if (printWindowRef.current === printWindow) printWindowRef.current = null;
          URL.revokeObjectURL(objectUrl);
        } catch {
          failImage();
        }
      }, {once: true});
      image.src = objectUrl;
    } catch {
      if (settled) return;
      settled = true;
      URL.revokeObjectURL(objectUrl);
      discardPrintWindow(printWindow);
      await savePdf(false);
    }
  }

  const canDownload = Boolean(published && link && phase === 'ready' && !action);
  const posterName = fileSlug(settings.title);
  const status = !published
    ? 'Publica el test para crear el QR. El cartel no usa el borrador.'
    : phase === 'checking'
      ? 'Comprobando si el enlace guardado sigue abriendo esta versión.'
      : phase === 'ready'
        ? 'El QR corresponde a la versión publicada.'
        : phase === 'stale'
          ? 'El enlace guardado es de una versión anterior. Crea uno nuevo para la versión publicada.'
          : phase === 'expired'
            ? 'El enlace de esta versión ya no está disponible. Crea uno nuevo.'
            : phase === 'unreachable'
              ? 'No se ha podido comprobar el enlace guardado.'
              : 'Todavía no hay QR. Créalo cuando quieras compartir esta versión.';

  return (
    <div className="hbq-poster">
      <p className="hbq-poster-status" role="status" aria-live="polite">{message || status}</p>
      {error ? <p className="hbq-poster-error" role="alert">{error}</p> : null}
      {olderVersion ? (
        <p className="hbq-poster-note">
          {olderStillOpens
            ? 'Hay un enlace anterior que todavía abre la versión publicada en aquel momento, no esta.'
            : 'El enlace guardado antes pertenece a otra versión del test.'}
          {' '}<a href={olderVersion.url}>Abrir enlace anterior</a>
        </p>
      ) : null}
      {sameVersionPrevious ? (
        <p className="hbq-poster-note">También se conserva el enlace anterior de esta misma versión. <a href={sameVersionPrevious.url}>Abrirlo</a></p>
      ) : null}

      <button type="button" className="hbq-poster-button primary" onClick={createLink} disabled={!published || action !== null}>
        {action === 'link' ? 'Creando enlace…' : 'Crear enlace y QR'}
      </button>

      <div className="hbq-poster-layout">
        <form className="hbq-poster-editor" onSubmit={event => event.preventDefault()}>
          <label className="hbq-poster-field">
            <span>Título</span>
            <input value={settings.title} maxLength={LIMITS.title} onChange={event => patch({title: event.target.value})} />
          </label>
          <label className="hbq-poster-field">
            <span>Texto de apoyo</span>
            <textarea value={settings.description} maxLength={LIMITS.description} rows={3} onChange={event => patch({description: event.target.value})} />
          </label>
          <label className="hbq-poster-field">
            <span>Llamada a escanear</span>
            <input value={settings.instruction} maxLength={LIMITS.instruction} onChange={event => patch({instruction: event.target.value})} />
          </label>
          <label className="hbq-poster-field">
            <span>Marca</span>
            <input value={settings.brand} maxLength={LIMITS.brand} onChange={event => patch({brand: event.target.value})} />
          </label>

          <label className="hbq-poster-field">
            <span>Formato</span>
            <select value={format} onChange={event => setFormat(event.target.value as PosterFormat)}>
              {FORMAT_ORDER.map(key => {
                const item = formats[key];
                const size = key === 'story' ? '1080 × 1920 px' : `${item.widthMm}×${item.heightMm} mm`;
                return <option key={key} value={key}>{item.label} · {size}</option>;
              })}
            </select>
          </label>

          <fieldset className="hbq-poster-choice">
            <legend>Composición</legend>
            {LAYOUTS.map(item => (
              <label key={item.id}>
                <input type="radio" name="poster-layout" checked={settings.layout === item.id} onChange={() => patch({layout: item.id})} />
                {item.label}
              </label>
            ))}
          </fieldset>

          <div className="hbq-poster-colors">
            <label>
              <span>Color principal</span>
              <input type="color" value={settings.primary} onChange={event => patch({primary: event.target.value})} />
            </label>
            <label>
              <span>Color de acento</span>
              <input type="color" value={settings.accent} onChange={event => patch({accent: event.target.value})} />
            </label>
          </div>

          <fieldset className="hbq-poster-choice">
            <legend>Alineación del texto</legend>
            {ALIGNS.map(item => (
              <label key={item.id}>
                <input type="radio" name="poster-align" checked={settings.align === item.id} onChange={() => patch({align: item.id})} />
                {item.label}
              </label>
            ))}
          </fieldset>

          <label className="hbq-poster-check">
            <input type="checkbox" checked={settings.background} onChange={event => patch({background: event.target.checked})} />
            Fondo de color
          </label>
          <label className="hbq-poster-check">
            <input type="checkbox" checked={settings.showLogo} disabled={!logo} onChange={event => patch({showLogo: event.target.checked})} />
            Mostrar logotipo
          </label>
          {logoNote ? <p className="hbq-poster-note">{logoNote}</p> : null}
          <fieldset className="hbq-poster-choice" disabled={!settings.showLogo || !logo}>
            <legend>Alineación del logotipo</legend>
            {ALIGNS.map(item => (
              <label key={item.id}>
                <input type="radio" name="poster-logo-align" checked={settings.logoAlign === item.id} onChange={() => patch({logoAlign: item.id})} />
                {item.label}
              </label>
            ))}
          </fieldset>
          <button type="button" className="hbq-poster-button" onClick={resetPrefs}>Restablecer textos y estilo</button>
        </form>

        <div className="hbq-poster-preview" ref={frameRef}>
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={link ? `Vista previa del cartel ${formats[format].label}` : 'Vista previa del cartel sin código QR'}
            aria-busy={previewing}
          />
          {published ? (
            <p>{link
              ? 'El código QR de la vista previa usa el enlace válido de esta versión.'
              : 'Marcador de QR: el enlace todavía no es válido. La exportación sigue desactivada.'}
            </p>
          ) : null}
          {previewing ? <p role="status">Actualizando la vista previa…</p> : null}
          {previewError ? <p className="hbq-poster-error" role="alert">{previewError}</p> : null}
        </div>
      </div>

      <div className="hbq-poster-actions">
        <button type="button" className="hbq-poster-button" disabled={!canDownload} onClick={() => copyLink(link)}>Copiar enlace</button>
        <button type="button" className="hbq-poster-button" disabled={!canDownload} onClick={() => window.open(link, '_blank', 'noopener')}>Abrir</button>
        <button type="button" className="hbq-poster-button" disabled={!canDownload} onClick={shareLink}>Compartir</button>
        <button type="button" className="hbq-poster-button" disabled={!canDownload} onClick={async () => {
          setAction('svg');
          setError('');
          try {
            await downloadQr(link, 'svg', `${posterName}-qr.svg`);
          } catch {
            if (aliveRef.current) setError('No se ha podido descargar el QR en SVG.');
          } finally {
            if (aliveRef.current) setAction(null);
          }
        }}>{action === 'svg' ? 'Descargando SVG…' : 'Descargar QR SVG'}</button>
        <button type="button" className="hbq-poster-button" disabled={!canDownload} onClick={async () => {
          setAction('qr');
          setError('');
          try {
            await downloadQr(link, 'png', `${posterName}-qr.png`);
          } catch {
            if (aliveRef.current) setError('No se ha podido descargar el QR en PNG.');
          } finally {
            if (aliveRef.current) setAction(null);
          }
        }}>{action === 'qr' ? 'Descargando PNG…' : 'Descargar QR PNG'}</button>
        <button type="button" className="hbq-poster-button" disabled={!canDownload} onClick={() => withExport('png', canvas => downloadCanvas(canvas, `${posterName}-cartel.png`))}>
          {action === 'png' ? 'Preparando PNG…' : 'Descargar cartel PNG'}
        </button>
        <button type="button" className="hbq-poster-button" disabled={!canDownload} onClick={() => withExport('pdf', canvas => downloadPosterPdf(canvas, format, `${posterName}-cartel.pdf`))}>
          {action === 'pdf' ? 'Preparando PDF…' : 'Descargar cartel PDF'}
        </button>
        <button type="button" className="hbq-poster-button" disabled={!canDownload} onClick={() => {
          if (!canDownload) return;
          let printWindow: Window | null = null;
          try {
            printWindow = window.open('', '_blank');
          } catch {
            printWindow = null;
          }
          printWindowRef.current = printWindow;
          void withExport('print', canvas => printCanvas(canvas, printWindow), () => discardPrintWindow(printWindow));
        }}>
          {action === 'print' ? 'Preparando impresión…' : 'Imprimir'}
        </button>
      </div>
      {link ? <label className="hbq-poster-field"><span>Enlace del QR</span><input readOnly value={link} onFocus={event => event.currentTarget.select()} /></label> : null}
      {link && localAddress(link) ? <p className="hbq-poster-note">En este ordenador, un QR con localhost solo se abre aquí. Para un móvil en la misma red, el enlace tiene que usar la dirección local del equipo.</p> : null}
    </div>
  );
}
