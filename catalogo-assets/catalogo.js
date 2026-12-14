import { editions } from './componentes.js';

const byId = (id) => document.getElementById(id);
const frame = byId('preview');
const notes = byId('preview-note');
const markup = byId('markup');
const editionPicker = byId('edition');
const copy = byId('copy');
const locate = byId('locate');
const initial = new URLSearchParams(location.hash.slice(1));
const requested = initial.get('version');
const assetFilters = ['asset-query', 'asset-scope', 'asset-type'].map(byId);
let editionKey = Object.hasOwn(editions, requested) ? requested : Object.keys(editions)[0];
let index = Math.max(0, Math.min(editions[editionKey].blocks.length - 1, Math.trunc(Number(initial.get('bloque'))) || 0));
let assetRows = [];
let assetLimit = 36;
let navigation = 0;
let currentUrl = '';
let styleFrameWidth = 0;

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function fileLink(path, label = path) {
  const anchor = el('a', label);
  anchor.href = path;
  anchor.target = '_blank';
  anchor.rel = 'noopener';
  return anchor;
}

function replaceLinks(target, paths) {
  target.replaceChildren(...paths.map((path) => {
    const item = el('li');
    item.append(fileLink(path));
    return item;
  }));
}

for (const [key, edition] of Object.entries(editions)) {
  const option = el('option', edition.title);
  option.value = key;
  editionPicker.append(option);
}
editionPicker.value = editionKey;

function listBlocks() {
  byId('blocks').replaceChildren(...editions[editionKey].blocks.map((block, position) => {
    const button = el('button', block.title);
    button.type = 'button';
    if (position === index) button.setAttribute('aria-current', 'true');
    button.addEventListener('click', () => {
      index = position;
      for (const item of button.parentElement.children) item.removeAttribute('aria-current');
      button.setAttribute('aria-current', 'true');
      display();
    });
    return button;
  }));
}

function findBlock(doc, selector) {
  const options = [...doc.querySelectorAll(selector)];
  return options.find((node) => node.getClientRects().length && !node.closest('[hidden]')) || options[0];
}

function sourceUrl(value, base) {
  if (!value || value.startsWith('#')) return null;
  try {
    const url = new URL(value, base);
    if (!['https:', 'http:'].includes(url.protocol)) return null;
    return url.origin === location.origin ? url.pathname + url.search : url.href;
  } catch {
    return null;
  }
}

function resourcePaths(node, base) {
  const paths = new Set();
  for (const child of [node, ...node.querySelectorAll('img, picture source, video, audio, iframe, [style]')]) {
    const sources = [
      child.getAttribute('src'), child.getAttribute('data-src'), child.getAttribute('poster'),
      ...['srcset', 'data-srcset'].flatMap((attr) => (child.getAttribute(attr) || '').split(',').map((part) => part.trim().split(/\s+/)[0])),
      ...Array.from((child.getAttribute('style') || '').matchAll(/url\(['"]?([^)'"]+)['"]?\)/g), (match) => match[1])
    ];
    for (const value of sources) {
      const path = sourceUrl(value, base);
      if (path) paths.add(path);
    }
  }
  return [...paths].sort();
}

function readTokens(doc, view) {
  const kit = doc.querySelector('[class*="elementor-kit-"]');
  const context = view.getComputedStyle(kit || doc.documentElement);
  const root = view.getComputedStyle(doc.documentElement);
  const cssVars = new Set([
    '--bg-green', '--bg-dark', '--bg-lime', '--bg-ink', '--bg-soft', '--bg-line',
    '--green', '--green-dark', '--lime', '--ink', '--soft', '--line',
    '--bg-width', '--bg-gutter', '--bg-radius', '--bg-font', '--wrap', '--gutter', '--radius', '--font', '--shadow'
  ]);
  const fonts = new Set();
  function walk(rules) {
    for (const rule of rules || []) {
      if (rule.type === 5) {
        const rebased = rule.cssText.replace(/url\((["']?)([^)"']+)\1\)/g, (text, quote, path) => {
          const resolved = sourceUrl(path, rule.parentStyleSheet?.href || doc.baseURI);
          return resolved ? 'url("' + resolved + '")' : text;
        });
        fonts.add(rebased);
      }
      if (rule.style) {
        for (const prop of rule.style) {
          if (prop.startsWith('--e-global-color-') || prop.startsWith('--e-global-typography-')) cssVars.add(prop);
        }
      }
      if (rule.cssRules) walk(rule.cssRules);
      if (rule.type === 3 && rule.styleSheet) visit(rule.styleSheet);
    }
  }
  function visit(sheet) {
    try { walk(sheet.cssRules); } catch { /* The stylesheet belongs to another origin. */ }
  }
  for (const sheet of doc.styleSheets) visit(sheet);
  byId('type-fonts')?.remove();
  const styles = el('style', [...fonts].join('\n'));
  styles.id = 'type-fonts';
  document.head.append(styles);
  const entries = [...cssVars].map((key) => [key, (context.getPropertyValue(key) || root.getPropertyValue(key)).trim()]).filter(([, val]) => val);
  const palette = entries.filter(([, value]) => /^#[\da-f]{3,8}$/i.test(value));
  byId('swatches').replaceChildren(...palette.map(([key, value]) => {
    const swatch = el('div', undefined, 'swatch');
    const color = el('span');
    color.style.backgroundColor = value;
    swatch.append(color, el('code', key + ' · ' + value));
    return swatch;
  }));
  byId('layout-tokens').replaceChildren(...entries.filter((entry) => !palette.includes(entry)).map(([key, value]) => {
    const row = el('div');
    row.append(el('dt', key), el('dd', value));
    return row;
  }));
  const roles = [
    ['Título principal', 'main h1, main .elementor-heading-title'],
    ['Título de sección', 'main h2'],
    ['Texto de lectura', 'main p'],
    ['Navegación', '.bg-nav a, .elementor-nav-menu--main a'],
    ['Botón', '.bg-button, .elementor-button']
  ];
  byId('typography').replaceChildren(...roles.flatMap(([label, selector]) => {
    const node = findBlock(doc, selector);
    if (!node) return [];
    const sample = el('div', undefined, 'type-sample');
    const style = view.getComputedStyle(node);
    const example = el('p', label);
    Object.assign(example.style, {
      fontFamily: style.fontFamily, fontWeight: style.fontWeight,
      fontSize: style.fontSize, lineHeight: style.lineHeight, letterSpacing: style.letterSpacing
    });
    sample.append(el('code', [style.fontFamily, style.fontSize, style.lineHeight, style.fontWeight].join(' · ')), example);
    return [sample];
  }));
  styleFrameWidth = view.innerWidth;
  byId('style-note').textContent = 'Muestras leídas de ' + editions[editionKey].title + ' a ' + styleFrameWidth + ' px de ancho.';
}

function inspect(token, scroll = true) {
  if (token !== navigation) return;
  const edition = editions[editionKey];
  const block = edition.blocks[index];
  const doc = frame.contentDocument;
  const view = frame.contentWindow;
  if (!doc?.body || !view || doc.location.pathname !== new URL(block.url, location.origin).pathname) return;
  if (edition.external) {
    const official = doc.getElementById('original-official');
    if (official?.href) byId('open-page').href = official.href;
    notes.textContent = 'Referencia servida por el sitio oficial. Su HTML y sus estilos no están guardados como archivos locales.';
    return;
  }
  const node = findBlock(doc, block.selector);
  if (!node) return;
  const clone = node.cloneNode(true);
  clone.querySelectorAll('script, input[type="hidden"][name*="nonce" i], input[type="password"]').forEach((field) => field.remove());
  markup.value = clone.outerHTML;
  copy.disabled = false;
  locate.disabled = false;
  replaceLinks(byId('preview-assets'), resourcePaths(node, doc.baseURI));
  byId('preview-assets-note').textContent = 'Archivos referenciados en el bloque · ' + byId('preview-assets').children.length;
  const visible = Boolean(node.getClientRects().length);
  if (!visible) {
    notes.textContent = 'Este bloque está guardado en el archivo original y su diseño lo mantiene oculto en este ancho. Puedes consultar su HTML debajo.';
  } else if (block.url.endsWith('cc=recogida') && !node.querySelector('form')) {
    notes.textContent = 'Añade una planta de prueba al carrito de Berroa y vuelve a esta vista para ver el formulario de recogida.';
  } else {
    notes.textContent = 'Vista en vivo en su página original. Puedes probar los controles dentro del visor.';
  }
  if (scroll && visible) {
    const top = node.getBoundingClientRect().top + view.scrollY;
    view.scrollTo({ top, behavior: 'instant' });
  }
  if (styleFrameWidth !== view.innerWidth) readTokens(doc, view);
}

function display() {
  const token = ++navigation;
  const edition = editions[editionKey];
  const block = edition.blocks[index];
  const state = new URLSearchParams({ version: editionKey, bloque: index });
  history.replaceState(null, '', '#' + state);
  byId('block-title').textContent = block.title;
  byId('open-page').href = block.url;
  byId('source-location').textContent = block.source + (block.selector ? ' · ' + block.selector : '');
  replaceLinks(byId('dependencies'), [...new Set([...edition.deps, ...block.extra])]);
  replaceLinks(byId('preview-assets'), []);
  byId('preview-assets-note').textContent = '';
  markup.value = '';
  copy.disabled = true;
  locate.disabled = true;
  notes.textContent = 'Cargando la vista…';
  if (edition.external) {
    byId('swatches').replaceChildren();
    byId('typography').replaceChildren();
    byId('layout-tokens').replaceChildren();
    byId('style-note').textContent = 'Los estilos del original enlazado se consultan en su página oficial.';
  }
  function ready(remaining) {
    if (token !== navigation) return;
    inspect(token);
    if (remaining && (edition.external || copy.disabled)) {
      setTimeout(() => ready(remaining - 1), 160);
    } else if (!edition.external && copy.disabled) {
      notes.textContent = 'El bloque no está disponible en esta vista. Abre la página para revisarlo en contexto.';
    }
  }
  frame.onload = () => ready(24);
  if (block.url !== currentUrl || frame.contentDocument?.location.href !== new URL(block.url, location.origin).href) {
    currentUrl = block.url;
    frame.src = block.url;
  } else {
    ready(24);
  }
}

editionPicker.addEventListener('change', () => {
  editionKey = editionPicker.value;
  index = 0;
  styleFrameWidth = 0;
  listBlocks();
  display();
});
locate.addEventListener('click', () => {
  const block = editions[editionKey].blocks[index];
  if (frame.contentDocument?.location.href !== new URL(block.url, location.origin).href) display();
  else inspect(navigation);
});
byId('preview-width').addEventListener('click', (event) => {
  const mobile = frame.classList.toggle('mobile');
  event.currentTarget.setAttribute('aria-pressed', String(mobile));
  requestAnimationFrame(() => inspect(navigation));
});
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(markup.value);
    notes.textContent = 'HTML copiado. Las dependencias del bloque están debajo del visor.';
  } catch {
    byId('implementation').open = true;
    markup.select();
    notes.textContent = 'HTML seleccionado. Puedes copiarlo con el teclado.';
  }
});

function renderAssets() {
  const [query, scope, type] = assetFilters.map((filter) => filter.value.trim().toLowerCase());
  const results = assetRows.filter((row) => (!query || row.path.toLowerCase().includes(query)) &&
    (!scope || row.scope === scope) && (!type || row.type === type));
  byId('asset-count').textContent = results.length + ' archivos';
  byId('asset-more').hidden = results.length <= assetLimit;
  byId('asset-grid').replaceChildren(...results.slice(0, assetLimit).map((asset) => {
    const card = el('article', undefined, 'asset');
    const url = '/' + asset.path.split('/').map(encodeURIComponent).join('/');
    if (['photo', 'icon'].includes(asset.type) && !asset.path.endsWith('.jp2')) {
      const image = el('img');
      image.src = url;
      image.loading = 'lazy';
      image.alt = '';
      card.append(image);
    }
    const link = fileLink(url, asset.path.split('/').at(-1));
    link.title = asset.path;
    card.append(link);
    return card;
  }));
}

for (const filter of assetFilters) filter.addEventListener('input', () => {
  assetLimit = 36;
  renderAssets();
});
byId('asset-more').addEventListener('click', () => {
  assetLimit += 36;
  renderAssets();
});
fetch('./recursos.json').then((response) => {
  if (!response.ok) throw new Error('resource-index');
  return response.json();
}).then((rows) => {
  assetRows = rows;
  renderAssets();
}).catch(() => {
  byId('asset-count').textContent = 'El índice necesita el servidor local del proyecto.';
});

listBlocks();
display();
