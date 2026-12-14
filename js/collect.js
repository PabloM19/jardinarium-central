import context from './collect-context.js';
import { careIcons, plantCare } from './collect-care.js';
import { categories, categoryImages, products, accessories } from './collect-data.js';

const catalog = new Map([...products, ...accessories].map(product => [product.id, {
  ...product, ...context[product.id],
}]));
const home = document.getElementById('cc-home');
const shop = document.getElementById('cc-shop');
const cartKey = 'berroa.collect.cart';
const orderKey = 'berroa.collect.order';
const money = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
const escapeChars = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = value => String(value).replace(/[&<>"']/g, character => escapeChars[character]);
const image = file => 'assets/collect/' + file;
const sizeLabel = size => /^\d+$/.test(String(size)) ? 'Ø ' + size + ' cm' : size;
const quantity = value => Math.max(1, Math.min(99, Math.floor(Number(value) || 1)));

function getSaved(storage, key, fallback) {
  try { return JSON.parse(storage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function save(storage, key, value) {
  try { storage.setItem(key, JSON.stringify(value)); }
  catch { /* The current session still works when storage is disabled. */ }
}

const savedCart = getSaved(localStorage, cartKey, []);
let order = getSaved(sessionStorage, orderKey, null);
let cart = (Array.isArray(savedCart) ? savedCart : []).filter(line =>
  line && catalog.get(line.id)?.stock !== false && catalog.has(line.id) &&
  Number.isInteger(line.qty) && line.qty > 0 && line.qty <= 99);
const subtotal = () => cart.reduce((sum, line) => sum + Math.round(catalog.get(line.id).price * 100) * line.qty, 0) / 100;
const cartCount = () => cart.reduce((sum, line) => sum + line.qty, 0);
const productUrl = product => '?cc=producto&producto=' + product.id;
const categoryUrl = category => '?cc=temporada&categoria=' + encodeURIComponent(category);

function currentRoute() {
  return new URLSearchParams(location.search).get('cc');
}

function testsRequested() {
  return new URLSearchParams(location.search).get('tests') === '1';
}

function photo(product, className = '') {
  return `<img class="${className}" src="${image(product.image)}" alt="" loading="lazy">`;
}

function categoryNav(active) {
  return `<nav class="cc-category-nav" aria-label="Categorías de exterior">
    ${categories.map(category => `<a href="${categoryUrl(category)}"${category === active ? ' aria-current="page"' : ''}>${category}</a>`).join('')}
  </nav>`;
}

function breadcrumbs(parts) {
  return `<nav class="cc-breadcrumbs" aria-label="Ruta de navegación">
    <a href="/">Inicio</a>
    ${parts.map(([name, href]) => `<span aria-hidden="true">/</span>${href
      ? `<a href="${href}">${escape(name)}</a>` : `<span aria-current="page">${escape(name)}</span>`}`).join('')}
  </nav>`;
}

function price(product) {
  return `<p class="cc-price">${product.oldPrice ? `<del>${money.format(product.oldPrice)}</del>` : ''}
    <strong>${money.format(product.price)}</strong></p>`;
}

function productCard(product) {
  const unavailable = product.stock === false;
  const hasOptions = product.sizes?.length > 1 || product.colors?.length > 1;
  return `<article class="cc-card cc-product${product.sizes ? ' cc-plant' : ''}">
    <a class="cc-card-link" href="${productUrl(product)}">
      <div class="cc-card-media">${photo(product)}
        ${unavailable ? '<span class="cc-badge">Agotado temporalmente</span>' : ''}
        ${product.oldPrice ? '<span class="cc-badge cc-sale">−30 %</span>' : ''}
      </div>
      <h2>${escape(product.name)}</h2>
    </a>
    <div class="cc-card-actions">
      ${price(product)}
      ${unavailable ? `<a class="cc-button cc-secondary" href="${productUrl(product)}">Ver ficha</a>`
        : hasOptions ? `<a class="cc-button cc-secondary" href="${productUrl(product)}">Elegir opciones</a>`
          : `<button type="button" class="cc-button cc-secondary" data-add="${product.id}">Añadir al carrito</button>`}
    </div>
  </article>`;
}

function quantityControl(id, value, label, lineIndex = '', title = '') {
  const name = title || label;
  const tip = title ? ` title="${escape(title)}"` : '';
  return `<div class="cc-quantity" data-quantity-control${tip}>
    <button type="button" data-quantity-step="-1" aria-label="Reducir ${escape(label)}">−</button>
    <input id="${id}" aria-label="${escape(name)}" type="number" min="1" max="99" value="${value}"${tip} ${lineIndex === '' ? '' : `data-cart-quantity="${lineIndex}"`}>
    <button type="button" data-quantity-step="1" aria-label="Aumentar ${escape(label)}">+</button>
  </div>`;
}

function cartRows({ prefix, editable }) {
  return cart.map((line, index) => {
    const product = catalog.get(line.id);
    const options = [line.size && sizeLabel(line.size), line.color].filter(Boolean).join(' · ');
    const label = 'cantidad de ' + product.name + (options ? ' (' + options + ')' : '');
    return `<article class="cc-cart-row" data-cart-line="${index}">
      ${photo(product)}
      <div><a href="${productUrl(product)}">${escape(product.name)}</a>
        ${options ? `<p>${escape(options)}</p>` : ''}
        <p data-cart-unit>${money.format(product.price)} × ${line.qty}</p>
        ${editable ? `${quantityControl(prefix + index, line.qty, label, index)}
          <button type="button" class="cc-remove" data-remove="${index}">Eliminar</button>` : ''}
      </div>
      <strong data-cart-line-total>${money.format(product.price * line.qty)}</strong>
    </article>`;
  }).join('');
}

function refreshCartCounter() {
  const count = cartCount();
  for (const badge of document.querySelectorAll('.elementor-button-icon-qty')) {
    badge.textContent = count;
    badge.dataset.counter = count;
  }
  for (const toggle of document.querySelectorAll('.elementor-menu-cart__toggle_button')) {
    toggle.setAttribute('aria-label', count + ' Carrito');
  }
  for (const price of document.querySelectorAll('.elementor-menu-cart__toggle .woocommerce-Price-amount')) {
    price.textContent = money.format(subtotal());
  }
}

function refreshCart() {
  refreshCartCounter();
  const editable = currentRoute() !== 'recogida';
  for (const panel of document.querySelectorAll('.widget_shopping_cart_content')) {
    panel.innerHTML = cart.length ? `<div class="cc-cart-panel">
      ${cartRows({ prefix: 'drawer-qty-', editable })}
      <p class="cc-total">Subtotal <strong data-cart-total>${money.format(subtotal())}</strong></p>
      <p>Recogida en tienda gratis</p>
      <div class="cc-drawer-actions"><a class="cc-button cc-secondary" href="?cc=carrito">Ver carrito</a>
      ${editable ? '<a class="cc-button cc-primary" href="?cc=recogida">Continuar con Click &amp; Collect</a>' : ''}</div>
    </div>` : '<p class="woocommerce-mini-cart__empty-message">No hay productos en el carrito.</p>';
  }
}

function saveCart() {
  save(localStorage, cartKey, cart);
  refreshCart();
}

function addCartLine(id, size, color, amount) {
  const key = [id, size, color].join('|');
  const existing = cart.find(line => line.key === key);
  if ((existing?.qty ?? 0) + amount > 99) return false;
  if (existing) existing.qty += amount;
  else cart.push({ id, key, size: size ?? null, color: color ?? null, qty: amount });
  return true;
}

function knownVariant(options, value) {
  const missing = value === undefined || value === null;
  if (!options?.length) return missing ? { value: undefined } : null;
  if (missing) return null;
  if (options.includes(value)) return { value };
  if (typeof value !== 'string') return null;
  const match = options.find(option => String(option) === value);
  return match === undefined ? null : { value: match };
}

function setCartResult(detail, ok, error) {
  if (!detail.result || typeof detail.result !== 'object' || Array.isArray(detail.result)) detail.result = {};
  detail.result.ok = ok;
  if (ok) delete detail.result.error;
  else detail.result.error = error;
}

function addToCart(product) {
  if (product.stock === false) return;
  const purchase = shop.querySelector('.cc-purchase');
  const fromDetail = purchase?.dataset.product === product.id;
  const size = fromDetail ? purchase.querySelector('[data-size][aria-pressed="true"]')?.dataset.size : product.sizes?.[0];
  const color = fromDetail ? purchase.querySelector('[data-color][aria-pressed="true"]')?.dataset.color : product.colors?.[0];
  const amount = fromDetail ? quantity(document.getElementById('cc-qty').value) : 1;
  if (!addCartLine(product.id, size, color, amount)) {
    document.querySelector('.cc-status').textContent = 'Puedes añadir hasta 99 unidades de cada variante.';
    return;
  }
  document.querySelector('.cc-status').textContent = '';
  saveCart();
  const toggle = document.querySelector('.elementor-menu-cart__toggle_button');
  if (toggle.getAttribute('aria-expanded') !== 'true') toggle.click();
}

document.addEventListener('berroa:cart-add', event => {
  const detail = event.detail;
  if (!detail || typeof detail !== 'object') return;
  const product = catalog.get(detail.id);
  if (!product) {
    setCartResult(detail, false, 'Producto no disponible.');
    return;
  }
  if (product.stock === false) {
    setCartResult(detail, false, 'Agotado temporalmente.');
    return;
  }
  if (!Number.isInteger(detail.qty) || detail.qty < 1 || detail.qty > 99) {
    setCartResult(detail, false, 'La cantidad debe ser un entero entre 1 y 99.');
    return;
  }
  const size = knownVariant(product.sizes, detail.size);
  const color = knownVariant(product.colors, detail.color);
  if (!size || !color) {
    setCartResult(detail, false, 'Variante no disponible.');
    return;
  }
  if (!addCartLine(product.id, size.value, color.value, detail.qty)) {
    setCartResult(detail, false, 'Puedes añadir hasta 99 unidades de cada variante.');
    return;
  }
  setCartResult(detail, true);
  saveCart();
});

document.addEventListener('berroa:cart-open', () => {
  const toggle = [...document.querySelectorAll('.elementor-menu-cart__toggle_button')]
    .find(button => button.getClientRects().length);
  if (toggle && toggle.getAttribute('aria-expanded') !== 'true') toggle.click();
});

function gallery(product) {
  const images = product.gallery || [product.image];
  const canBrowse = images.length > 1;
  return `<section class="cc-gallery" aria-label="Fotos del producto">
    <div class="cc-photo-stage">
      <button type="button" class="cc-zoom" data-zoom aria-label="Ampliar foto de ${escape(product.name)}">
        <img id="cc-photo"${product.sizes ? ' class="cc-plant-photo"' : ''} src="${image(images[0])}" alt="${escape(product.name)}" data-index="0">
        <span aria-hidden="true">Ampliar foto</span>
      </button>
      ${canBrowse ? `<button type="button" class="cc-gallery-step cc-prev" data-gallery-step="-1" aria-label="Foto anterior">‹</button>
        <button type="button" class="cc-gallery-step cc-next" data-gallery-step="1" aria-label="Foto siguiente">›</button>` : ''}
    </div>
    ${canBrowse ? `<div class="cc-thumbs">${images.map((file, i) =>
      `<button type="button" data-photo="${i}" aria-pressed="${i === 0}" aria-label="Ver foto ${i + 1}"><img src="${image(file)}" alt=""></button>`).join('')}</div>` : ''}
    ${product.sizes ? '<p class="cc-note">Maceta decorativa no incluida.</p>' : ''}
  </section>`;
}

function productOptions(product) {
  const sizes = product.sizes?.map((size, index) => `<button type="button" data-size="${size}" aria-pressed="${index === 0}">${sizeLabel(size)}</button>`);
  const colors = product.colors?.map((color, index) => `<button type="button" data-color="${color}" aria-pressed="${index === 0}">
    <img src="${image(product.colorImages[index])}" alt=""><span>${escape(color)}</span></button>`);
  return [
    sizes && `<fieldset class="cc-options"><legend>Dimensiones de la maceta</legend><div>${sizes.join('')}</div></fieldset>`,
    colors && `<fieldset class="cc-options cc-colors"><legend>Color</legend><div>${colors.join('')}</div></fieldset>`,
  ].filter(Boolean).join('');
}

function leadTime(days = 1) {
  return `Disponible a partir de ${days} ${days === 1 ? 'día laborable' : 'días laborables'}`;
}

function plantCareHtml(product) {
  const items = plantCare[product.id];
  if (!items?.length) return '';
  return `<ul class="cc-care">${items.map(([label, text], index) => {
    const id = `cc-care-${product.id}-${index}`;
    return `<li><button type="button" class="cc-care-icon" aria-expanded="false" aria-label="${escape(label)}" aria-describedby="${id}"><img src="${image(careIcons[label])}" alt=""></button><span class="cc-care-tip" id="${id}" role="tooltip" hidden><strong>${escape(label)}.</strong> ${escape(text)}</span></li>`;
  }).join('')}</ul>`;
}

function productDetail(product) {
  const isPlant = Boolean(product.sizes);
  const category = product.category || 'De temporada';
  const path = isPlant ? [['Plantas de exterior', '?cc=exterior'], [category, categoryUrl(category)]] : [['Tienda', '?cc=temporada']];
  const description = product.longDescription || product.description;
  const descriptionHtml = description?.split(/\n\s*\n/).map(paragraph => `<p>${escape(paragraph.replace(/\n/g, ' '))}</p>`).join('');
  const related = (product.id === 'nandina' ? [...accessories.slice(4), ...accessories.slice(0, 4)] : accessories)
    .filter(item => item.id !== product.id).slice(0, 4);
  return `${breadcrumbs([...path, [product.name]])}
    <div class="cc-detail">
      <header class="cc-product-title">
        ${product.tag ? `<p class="cc-tag">${escape(product.tag)}</p>` : ''}
        <h1>${escape(product.name)}</h1>
        ${product.reviews ? `<a class="cc-review" href="#opiniones"><span aria-hidden="true">★★★★☆</span> ${product.reviews} opiniones</a>` : ''}
      </header>
      ${gallery(product)}
      <section class="cc-purchase" data-product="${product.id}">
        ${price(product)}
        ${product.oldPrice ? '<span class="cc-badge cc-sale">−30 %</span>' : ''}
        ${product.description ? `<p class="cc-summary">${escape(product.description)}</p>` : ''}
        ${plantCareHtml(product)}
        ${productOptions(product)}
        ${product.stock === false
          ? '<p class="cc-unavailable" role="status">Agotado temporalmente</p>'
          : `<div class="cc-buy">${quantityControl('cc-qty', 1, 'Cantidad', '', 'Unidades para añadir al carrito')}
            <button type="button" class="cc-button cc-primary" data-add="${product.id}">Añadir al carrito</button></div>`}
        <details class="cc-pickup"><summary><span>Click &amp; Collect</span><strong>Recogida en tienda gratis</strong></summary>
          <div><p>${leadTime(product.pickupDays)}.</p><p>Berroa Garden Center · C/ Intxaurdia, 14 · Huarte (Navarra).</p></div>
        </details>
      </section>
    </div>
    ${descriptionHtml ? `<details class="cc-description" open><summary>Descripción</summary>
      <div>${descriptionHtml}</div>
    </details>` : ''}
    <section class="cc-related-section"><h2>Para completar tu selección</h2><div class="cc-related">${related.map(productCard).join('')}</div></section>
    <p class="cc-help">¿Necesitas ayuda? Llámanos al <a href="tel:948357570">948 357 570</a>.</p>
    ${product.reviews ? `<details open id="opiniones" class="cc-description"><summary>Opiniones</summary>
      <div><p>${product.reviews} opiniones indicadas en la maqueta.</p></div></details>` : ''}`;
}

function renderCatalog(route, params) {
  if (route === 'exterior') {
    shop.innerHTML = `${breadcrumbs([['Plantas de exterior']])}<h1>Plantas de exterior</h1>${categoryNav('')}
      <div class="cc-grid cc-category-grid">${categories.map((category, index) =>
        `<a class="cc-card cc-category" href="${categoryUrl(category)}">
          <img src="${image(categoryImages[index])}" alt="" loading="lazy"><h2>${category}</h2></a>`).join('')}</div>`;
    return;
  }
  const category = params.get('categoria') || 'De temporada';
  const list = category === 'De temporada' ? products : products.filter(product => product.category === category);
  shop.innerHTML = `${breadcrumbs([['Plantas de exterior', '?cc=exterior'], [category]])}
    <h1>${escape(category)}</h1>${categoryNav(category)}
    ${list.length ? `<div class="cc-grid">${list.map(productCard).join('')}</div>`
      : '<p>Esta categoría aún no tiene productos de prueba.</p><a href="?cc=temporada">Ver plantas de temporada</a>'}`;
}

function renderBasket() {
  shop.innerHTML = `${breadcrumbs([['Carrito']])}<h1>Carrito</h1>${cart.length
    ? `<div class="cc-basket">${cartRows({ prefix: 'basket-qty-', editable: true })}
      <p class="cc-total">Total <strong data-cart-total>${money.format(subtotal())}</strong></p>
      <p>Click &amp; Collect · Recogida en tienda gratis</p>
      <a href="?cc=recogida" class="cc-button cc-primary">Continuar con la recogida</a></div>`
    : '<p>No hay productos en el carrito.</p>'}
    <p class="cc-back-link"><a href="?cc=temporada">Seguir comprando</a></p>`;
}

function firstPickupDate(lead) {
  const now = new Date();
  for (let day = 0; day < lead; day++) {
    do { now.setDate(now.getDate() + 1); } while ([0, 6].includes(now.getDay()));
  }
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
}

function renderCheckout() {
  const lead = Math.max(...cart.map(line => catalog.get(line.id).pickupDays || 1));
  shop.innerHTML = `${breadcrumbs([['Carrito', '?cc=carrito'], ['Click & Collect']])}<h1>Click &amp; Collect</h1>
    <div class="cc-checkout">
      <form id="cc-reserve" method="post">
        <header class="cc-pickup-location">
          <h2>Recogida gratis en tienda</h2>
          <p><strong>Berroa Garden Center</strong><br>C/ Intxaurdia, 14 · 31620 Huarte (Navarra)</p>
        </header>
        <fieldset class="cc-checkout-fields">
          <legend>Datos de contacto</legend>
          <label class="cc-checkout-name">Nombre y apellidos<input name="name" required autocomplete="name"></label>
          <label>Correo electrónico<input name="email" type="email" required autocomplete="email"></label>
          <label>Teléfono<input name="phone" type="tel" required autocomplete="tel"></label>
        </fieldset>
        <fieldset class="cc-checkout-fields">
          <legend>Cuándo vienes a recogerlo</legend>
          <p id="cc-pickup-help">${leadTime(lead)}. Elige un día de lunes a viernes.</p>
          <label>Fecha de recogida<input name="date" type="date" min="${firstPickupDate(lead)}" aria-describedby="cc-pickup-help" required></label>
          <label>Franja horaria<select name="slot" required><option value="">Selecciona una franja</option>
            <option>09:00–13:00</option><option>16:00–20:00</option></select></label>
        </fieldset>
        <div class="cc-checkout-actions">
          <label class="cc-checkout-consent"><input type="checkbox" required> <span>Entiendo que esta es una reserva de prueba.</span></label>
          <button class="cc-button cc-primary" type="submit">Confirmar reserva de prueba</button>
        </div>
      </form>
      <section class="cc-order-summary"><header><h2>Tu selección</h2><a href="?cc=carrito">Editar carrito</a></header>
        ${cartRows({ prefix: 'order-qty-', editable: false })}
        <p class="cc-pickup-cost">Recogida en tienda <strong>Gratis</strong></p>
        <p class="cc-total">Total <strong>${money.format(subtotal())}</strong></p>
      </section>
    </div>`;
  const form = shop.querySelector('form');
  form.elements.date.addEventListener('input', () => form.elements.date.setCustomValidity(''));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    if ([0, 6].includes(new Date(data.get('date') + 'T12:00:00').getDay())) {
      form.elements.date.setCustomValidity('Selecciona un día laborable, de lunes a viernes.');
      form.elements.date.reportValidity();
      return;
    }
    if ((data.get('phone').match(/\d/g) || []).length < 9) {
      form.elements.phone.setCustomValidity('Introduce al menos 9 dígitos.');
      form.elements.phone.reportValidity();
      return;
    }
    order = { reference: 'BG-DEMO-' + Date.now().toString(36).toUpperCase(), name: data.get('name'),
      date: data.get('date'), slot: data.get('slot'), total: subtotal(), items: cart };
    save(sessionStorage, orderKey, order);
    cart = [];
    saveCart();
    go('?cc=confirmacion');
  });
  form.elements.phone.addEventListener('input', () => form.elements.phone.setCustomValidity(''));
}

function render() {
  shop.dataset.pageUrl = location.pathname + location.search;
  const params = new URLSearchParams(location.search);
  const route = currentRoute();
  const tests = testsRequested();
  document.documentElement.classList.toggle('bg-tests', tests);
  const testsLink = document.querySelector('[data-bg-tests]');
  if (testsLink) {
    if (tests) testsLink.setAttribute('aria-current', 'page');
    else testsLink.removeAttribute('aria-current');
  }
  home.hidden = Boolean(route) || tests;
  shop.hidden = !route || tests;
  document.title = tests ? 'Tests - Berroa Garden' : route ? 'Click & Collect - Berroa Garden' : 'Home - Berroa Garden';
  refreshCart();
  if (tests || !route) return;

  if (route === 'blog') renderBerroaBlog(params.get('articulo'));
  else if (route === 'exterior' || route === 'temporada') renderCatalog(route, params);
  else if (route === 'producto') {
    const product = catalog.get(params.get('producto'));
    shop.innerHTML = product ? productDetail(product) : '<h1>Producto no encontrado</h1><a href="?cc=temporada">Volver al catálogo</a>';
  } else if (route === 'carrito' || (route === 'recogida' && !cart.length)) renderBasket();
  else if (route === 'recogida') renderCheckout();
  else if (route === 'confirmacion') {
    shop.innerHTML = order ? `<section class="cc-success"><h1>¡Tu reserva de prueba está confirmada!</h1>
      <p>Gracias, ${escape(order.name)}.</p><p>Referencia <strong>${escape(order.reference)}</strong></p>
      <p>Berroa Garden Center · ${escape(order.date)} · ${escape(order.slot)}</p>
      <p>Total ${money.format(order.total)} · Recogida gratis</p>
      <p>Reserva de demostración guardada en esta sesión.</p>
      <a href="?cc=temporada">Volver a las plantas de temporada</a></section>`
      : '<h1>No hay una reserva de prueba en esta sesión</h1><a href="?cc=temporada">Volver al catálogo</a>';
  } else {
    shop.innerHTML = `<h1>${escape(params.get('familia') || 'Catálogo')}</h1>
      <p>Las fichas de prueba disponibles pertenecen a Plantas de exterior.</p><a href="?cc=exterior">Ver plantas de exterior</a>`;
  }
}

const blogBody = {
  'tareas-de-septiembre': [
    'Empieza por revisar las macetas que han pasado el verano al sol. Retira hojas secas, comprueba el drenaje y riega según la humedad del sustrato.',
    'En el huerto, retira las plantas que ya han terminado su ciclo. Puedes preparar espacio para cultivos de otoño como las espinacas y los canónigos.'
  ],
  'plantas-interior-para-el-otono': [
    'Con los días más cortos, acerca las plantas que necesitan luz indirecta a una ventana luminosa. Evita las corrientes frías y el aire directo de la calefacción.',
    'Comprueba el sustrato antes de regar. Potos, sansevierias y zamioculcas pueden necesitar menos agua conforme baja la temperatura.'
  ],
  'en-octubre-que-no-falte-el-ciclamen': [
    'Coloca el ciclamen en un lugar fresco y luminoso, protegido del sol fuerte. En interior, aléjalo de radiadores y otras fuentes de calor.',
    'Cuando la superficie del sustrato se seque, riega por la base y deja escurrir la maceta. Retira las flores marchitas para mantener la planta limpia.'
  ]
};

function renderBerroaBlog(slug) {
  const cards = [...home.querySelectorAll('#inspiracion .bg-article')];
  const card = slug && cards.find(entry => new URL(entry.href).searchParams.get('articulo') === slug);
  const title = card ? card.querySelector('h3').textContent : 'Blog de Berroa Garden';
  document.title = card ? title + ' - Berroa Garden' : title;
  const label = card ? 'Blog de Berroa Garden' : 'Inicio';
  const destination = card ? '/?cc=blog' : '/';
  shop.innerHTML = `<section class="bg-berroa-blog">
    <nav aria-label="Migas de pan"><a href="${destination}">${label}</a></nav>
    <h1>${escape(title)}</h1>
    ${card ? '' : '<p>Ideas para cuidar tus plantas y disfrutar del jardín.</p>'}
  </section>`;
  const section = shop.querySelector('.bg-berroa-blog');
  if (!card) {
    const grid = document.createElement('div');
    grid.className = 'bg-articles';
    grid.append(...cards.map(entry => entry.cloneNode(true)));
    section.append(grid);
    return;
  }
  const image = card.querySelector('img').cloneNode(true);
  image.loading = 'eager';
  section.append(image);
  for (const paragraph of blogBody[slug]) {
    const text = document.createElement('p');
    text.textContent = paragraph;
    section.append(text);
  }
}

const status = document.createElement('p');
status.className = 'cc-status';
status.setAttribute('role', 'status');
shop.before(status);

function go(url) {
  const quantityInput = document.activeElement;
  if (quantityInput?.hasAttribute('data-cart-quantity')) {
    updateCartQuantity(Number(quantityInput.dataset.cartQuantity), quantity(quantityInput.value));
  }
  document.querySelector('dialog.wireframe-modal[open]')?.close();
  document.querySelector('.elementor-menu-cart--shown .elementor-menu-cart__close-button')?.click();
  history.pushState({}, '', url);
  render();
  const destination = location.hash && document.getElementById(location.hash.slice(1));
  if (destination) destination.scrollIntoView();
  else window.scrollTo({ top: 0, behavior: 'instant' });
  const heading = testsRequested()
    ? document.querySelector('#bg-herbaquizz h1') || document.querySelector('#bg-herbaquizz [data-hbq-boot]')
    : (currentRoute() ? shop : home).querySelector('h1');
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

function selectPhoto(photo, file, index) {
  photo.src = image(file);
  photo.dataset.index = index;
  for (const thumb of shop.querySelectorAll('[data-photo]')) {
    thumb.setAttribute('aria-pressed', String(Number(thumb.dataset.photo) === index));
  }
}

function zoomPhoto() {
  const photo = document.getElementById('cc-photo');
  const dialog = document.createElement('dialog');
  dialog.className = 'cc-photo-dialog';
  dialog.setAttribute('aria-label', photo.alt);
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'cc-button cc-secondary';
  close.textContent = 'Cerrar foto';
  const enlarged = photo.cloneNode();
  enlarged.removeAttribute('id');
  dialog.append(close, enlarged);
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  document.body.append(dialog);
  dialog.showModal();
}

function updateCartQuantity(index, amount) {
  const line = cart[index];
  if (!line) return;
  line.qty = amount;
  save(localStorage, cartKey, cart);
  refreshCartCounter();
  const { price } = catalog.get(line.id);
  // Keep the controls mounted so a click after editing a field still reaches its target.
  for (const row of document.querySelectorAll(`[data-cart-line="${index}"]`)) {
    const input = row.querySelector('[data-cart-quantity]');
    if (input) input.value = amount;
    row.querySelector('[data-cart-unit]').textContent = `${money.format(price)} × ${amount}`;
    row.querySelector('[data-cart-line-total]').textContent = money.format(price * amount);
  }
  for (const total of document.querySelectorAll('[data-cart-total]')) total.textContent = money.format(subtotal());
}

function removeCartLine(index) {
  if (!cart[index]) return;
  cart.splice(index, 1);
  saveCart();
  if (currentRoute() === 'carrito') render();
  const fallback = document.querySelector('.elementor-menu-cart--shown .elementor-menu-cart__close-button');
  (fallback || shop.querySelector('.cc-remove, .cc-back-link a'))?.focus({ preventScroll: true });
}

function careTip(button) {
  return document.getElementById(button?.getAttribute('aria-describedby') || '');
}

function closeCareTip(button) {
  if (!button) return;
  delete button.dataset.pinned;
  button.setAttribute('aria-expanded', 'false');
  const tip = careTip(button);
  if (!tip) return;
  tip.classList.remove('is-open');
  tip.hidden = true;
  tip.style.left = '';
  tip.style.top = '';
  tip.style.bottom = '';
}

function closeCareTips(except) {
  for (const button of document.querySelectorAll('.cc-care-icon[aria-expanded="true"]')) {
    if (button !== except) closeCareTip(button);
  }
}

function placeCareTip(button, tip) {
  const margin = 12;
  tip.style.top = 'calc(100% + 8px)';
  tip.style.bottom = 'auto';
  tip.style.left = '0px';
  const host = button.parentElement.getBoundingClientRect();
  const tipRect = tip.getBoundingClientRect();
  const minLeft = margin - host.left;
  const maxLeft = document.documentElement.clientWidth - margin - tipRect.width - host.left;
  const centered = (button.offsetWidth - tipRect.width) / 2;
  tip.style.left = `${Math.round(Math.min(Math.max(centered, minLeft), Math.max(minLeft, maxLeft)))}px`;
  const placed = tip.getBoundingClientRect();
  if (placed.bottom > window.innerHeight - margin && host.top > placed.height + margin) {
    tip.style.top = 'auto';
    tip.style.bottom = 'calc(100% + 8px)';
  }
}

function openCareTip(button) {
  const tip = careTip(button);
  if (!tip) return;
  for (const other of document.querySelectorAll('.cc-care-icon[data-pinned]')) {
    if (other !== button) delete other.dataset.pinned;
  }
  closeCareTips(button);
  button.setAttribute('aria-expanded', 'true');
  tip.hidden = false;
  placeCareTip(button, tip);
  tip.classList.add('is-open');
}

let carePointer = 'mouse';
document.addEventListener('pointerdown', event => {
  carePointer = event.pointerType || 'mouse';
  if (!event.target.closest?.('.cc-care-icon')) closeCareTips();
}, true);
document.addEventListener('keydown', event => {
  if (event.key === 'Tab' || event.key === 'Enter' || event.key === ' ') carePointer = 'key';
  if (event.key !== 'Escape') return;
  const open = document.querySelector('.cc-care-icon[aria-expanded="true"]');
  if (!open) return;
  closeCareTip(open);
}, true);
document.addEventListener('pointerover', event => {
  const button = event.target.closest?.('.cc-care-icon');
  if (!button || event.pointerType !== 'mouse' || button.contains(event.relatedTarget)) return;
  openCareTip(button);
});
document.addEventListener('pointerout', event => {
  const button = event.target.closest?.('.cc-care-icon');
  if (!button || event.pointerType !== 'mouse' || button.contains(event.relatedTarget)) return;
  if (button.dataset.pinned === 'true' || button === document.activeElement) return;
  closeCareTip(button);
  const next = event.relatedTarget?.closest?.('.cc-care-icon');
  const focused = document.activeElement;
  if (!next && focused?.classList.contains('cc-care-icon') && focused !== button) openCareTip(focused);
});
document.addEventListener('focusin', event => {
  const button = event.target.closest?.('.cc-care-icon');
  if (!button || carePointer === 'touch' || carePointer === 'pen') return;
  openCareTip(button);
});
document.addEventListener('focusout', event => {
  const button = event.target.closest?.('.cc-care-icon');
  if (!button || button.contains(event.relatedTarget) || button.dataset.pinned === 'true') return;
  if (button.matches(':hover') && carePointer === 'mouse') return;
  closeCareTip(button);
});
window.addEventListener('resize', () => {
  const button = document.querySelector('.cc-care-icon[aria-expanded="true"]');
  const tip = careTip(button);
  if (button && tip && !tip.hidden) placeCareTip(button, tip);
});

document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (link && !event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    const href = link.getAttribute('href');
    const url = new URL(link.href);
    if (href.startsWith('#')) {
      if ((currentRoute() || testsRequested()) && ['#ubicacion', '#consejos', '#newsletter'].includes(href)) {
        event.preventDefault();
        go('/' + href);
      }
      return;
    }
    if (url.origin === location.origin && url.searchParams.has('cc')) {
      event.preventDefault();
      go(url.pathname + url.search + url.hash);
      return;
    }
  }
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  if (button.classList.contains('cc-care-icon')) {
    if (carePointer === 'touch' || carePointer === 'pen') {
      if (button.dataset.pinned === 'true') closeCareTip(button);
      else {
        button.dataset.pinned = 'true';
        openCareTip(button);
      }
    }
    return;
  }
  if (button.dataset.add) addToCart(catalog.get(button.dataset.add));
  if (button.hasAttribute('data-remove')) removeCartLine(Number(button.dataset.remove));
  if (button.hasAttribute('data-quantity-step')) {
    const input = button.closest('[data-quantity-control]').querySelector('input');
    input.value = quantity(Number(input.value) + Number(button.dataset.quantityStep));
    if (input.hasAttribute('data-cart-quantity')) updateCartQuantity(Number(input.dataset.cartQuantity), Number(input.value));
  }
  if (button.matches('[data-size], [data-color]')) {
    for (const option of button.parentElement.querySelectorAll('button')) {
      option.setAttribute('aria-pressed', String(option === button));
    }
    if (button.dataset.color) {
      const product = catalog.get(button.closest('[data-product]').dataset.product);
      const file = product.colorImages[product.colors.indexOf(button.dataset.color)];
      const index = (product.gallery || []).indexOf(file);
      selectPhoto(document.getElementById('cc-photo'), file, index);
    }
  }
  if (button.matches('[data-photo], [data-gallery-step]')) {
    const product = catalog.get(shop.querySelector('[data-product]').dataset.product);
    const images = product.gallery || [product.image];
    const photo = document.getElementById('cc-photo');
    const index = button.hasAttribute('data-photo') ? Number(button.dataset.photo)
      : (Math.max(0, Number(photo.dataset.index)) + Number(button.dataset.galleryStep) + images.length) % images.length;
    selectPhoto(photo, images[index], index);
  }
  if (button.hasAttribute('data-zoom')) zoomPhoto();
});

document.addEventListener('input', event => {
  const input = event.target;
  if (!input.hasAttribute('data-cart-quantity') || !input.validity.valid || input.value === '') return;
  updateCartQuantity(Number(input.dataset.cartQuantity), quantity(input.value));
});

document.addEventListener('change', event => {
  const input = event.target;
  if (input.id === 'cc-qty') input.value = quantity(input.value);
  if (input.hasAttribute('data-cart-quantity')) updateCartQuantity(Number(input.dataset.cartQuantity), quantity(input.value));
});
window.addEventListener('popstate', () => {
  // Fragment navigation within a ficha must preserve the selected variants.
  const nextPage = location.pathname + location.search;
  if (shop.dataset.pageUrl !== nextPage) {
    document.querySelector('.elementor-menu-cart--shown .elementor-menu-cart__close-button')?.click();
    render();
  }
});
render();
