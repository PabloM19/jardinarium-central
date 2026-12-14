const compactMenu = matchMedia('(max-width: 700px)');
const hoverMenu = matchMedia('(hover: hover) and (pointer: fine)');
const nav = document.querySelector('.bg-nav');
const mobileToggle = nav.querySelector('.bg-mobile-toggle');
const menu = nav.querySelector('.bg-menu');
const triggers = [...nav.querySelectorAll('.bg-menu-trigger')];
const exteriorItem = nav.querySelector('.bg-exterior-item');
const exteriorToggle = exteriorItem.querySelector('button');
const exteriorMenu = nav.querySelector('#bg-exterior-menu');
let activeTrigger = null;
let pinned = false;

function showDropdown(trigger, keepOpen = false) {
  activeTrigger = trigger;
  pinned = keepOpen;
  for (const control of triggers) {
    const panel = document.getElementById(control.getAttribute('aria-controls'));
    const open = control === trigger;
    control.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (!open && panel.contains(exteriorToggle)) exteriorToggle.setAttribute('aria-expanded', 'false');
    if (open) {
      const room = window.innerHeight - control.getBoundingClientRect().bottom - 12;
      panel.style.setProperty('--dropdown-room', `${Math.max(130, room)}px`);
    }
  }
}

exteriorToggle.addEventListener('click', () => {
  exteriorToggle.setAttribute('aria-expanded', String(exteriorToggle.getAttribute('aria-expanded') !== 'true'));
});
exteriorItem.addEventListener('keydown', event => {
  if (event.key !== 'ArrowRight' || compactMenu.matches || !hoverMenu.matches) return;
  event.preventDefault();
  exteriorMenu.querySelector('a').focus();
});

function showMobileMenu(open) {
  mobileToggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('bg-open', open);
  if (!open) showDropdown(null);
}

mobileToggle.addEventListener('click', () => showMobileMenu(!menu.classList.contains('bg-open')));
compactMenu.addEventListener('change', () => showMobileMenu(false));

for (const trigger of triggers) {
  const item = trigger.closest('li');
  const panel = document.getElementById(trigger.getAttribute('aria-controls'));
  item.addEventListener('pointerenter', () => {
    if (hoverMenu.matches && !compactMenu.matches) showDropdown(trigger);
  });
  item.addEventListener('pointerleave', () => {
    if (activeTrigger === trigger && !pinned && !panel.contains(document.activeElement)) showDropdown(null);
  });
  trigger.addEventListener('click', () => {
    const close = activeTrigger === trigger && (pinned || compactMenu.matches);
    showDropdown(close ? null : trigger, !close);
  });
  trigger.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    showDropdown(trigger, true);
    panel.querySelector('a')?.focus();
  });
}
for (const item of menu.querySelectorAll(':scope > li:not(.bg-menu-parent)')) {
  item.addEventListener('pointerenter', () => {
    if (hoverMenu.matches && !compactMenu.matches) showDropdown(null);
  });
}
nav.addEventListener('focusout', event => {
  if (!nav.contains(event.relatedTarget)) showMobileMenu(false);
});
document.addEventListener('click', event => {
  if (!nav.contains(event.target) || event.target.closest('.bg-nav a')) showMobileMenu(false);
}, true);
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (activeTrigger) {
    const trigger = activeTrigger;
    showDropdown(null);
    trigger.focus();
  } else if (menu.classList.contains('bg-open')) {
    showMobileMenu(false);
    mobileToggle.focus();
  }
});

const banner = document.querySelector('[data-banner]');
const slides = [...banner.querySelectorAll('.bg-slide')];
const count = banner.querySelector('[data-banner-count]');
const play = banner.querySelector('[data-banner-toggle]');
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let bannerVisible = false;
let bannerIndex = 0;
function changeBanner(step) {
  slides[bannerIndex].hidden = true;
  bannerIndex = (bannerIndex + step + slides.length) % slides.length;
  slides[bannerIndex].hidden = false;
  count.textContent = `${bannerIndex + 1} / ${slides.length}`;
}
for (const control of banner.querySelectorAll('[data-banner-step]')) {
  control.addEventListener('click', () => changeBanner(Number(control.dataset.bannerStep)));
}
function updatePlayButton() {
  play.textContent = playing ? 'Ⅱ' : '▶';
  play.setAttribute('aria-label', playing ? 'Pausar campañas' : 'Reproducir campañas');
}
play.addEventListener('click', () => {
  playing = !playing;
  updatePlayButton();
});
new IntersectionObserver(([entry]) => { bannerVisible = entry.isIntersecting; }).observe(banner);
window.setInterval(() => {
  if (playing && bannerVisible && !document.hidden && !banner.matches(':hover, :focus-within')) changeBanner(1);
}, 5500);
updatePlayButton();

const featured = document.querySelector('[data-scroll-carousel]');
const track = featured.querySelector('.bg-featured-track');
const previous = featured.querySelector('[data-scroll-step="-1"]');
const next = featured.querySelector('[data-scroll-step="1"]');
function syncFeaturedButtons() {
  previous.disabled = track.scrollLeft <= 2;
  next.disabled = Math.ceil(track.scrollLeft + track.clientWidth) >= track.scrollWidth - 2;
}
for (const control of [previous, next]) {
  control.addEventListener('click', () => {
    track.scrollBy({ left: Number(control.dataset.scrollStep) * track.clientWidth, behavior: 'auto' });
  });
}
track.addEventListener('scroll', syncFeaturedButtons, { passive: true });
new ResizeObserver(syncFeaturedButtons).observe(track);
syncFeaturedButtons();

const tutorial = document.querySelector('[data-video]');
const categoryToggle = document.querySelector('[data-category-toggle]');
const categoryMore = document.getElementById('categorias-resto');
function setCategoriesExpanded(expanded) {
  const opening = expanded && categoryMore.hidden;
  if (!expanded && document.activeElement !== categoryToggle) categoryToggle.focus({ preventScroll: true });
  categoryMore.hidden = !expanded;
  categoryToggle.setAttribute('aria-expanded', String(expanded));
  categoryToggle.textContent = expanded ? 'Ver menos' : 'Ver todas las categorías';
  if (opening) {
    const first = categoryMore.querySelector('a');
    first?.focus({ preventScroll: true });
    first?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  } else if (!expanded) {
    categoryToggle.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
}
categoryToggle.addEventListener('click', () => {
  setCategoriesExpanded(categoryToggle.getAttribute('aria-expanded') !== 'true');
});

const testsRoot = document.getElementById('bg-herbaquizz');

function showTestsFailure() {
  const boot = testsRoot?.querySelector('[data-hbq-boot]');
  if (!boot || boot.classList.contains('is-error')) return;
  boot.hidden = false;
  boot.classList.add('is-error');
  boot.innerHTML = `<p role="alert">No se han podido cargar los tests.</p>
    <p><a class="hbq-button" href="/?tests=1">Reintentar</a> <a href="/">Volver a la home</a></p>`;
}

function testsMounted(boot) {
  if (!boot?.isConnected) return true;
  if (boot.classList.contains('is-error')) return false;
  if ([...testsRoot.children].some(node => node !== boot)) return true;
  return !boot.querySelector('[data-hbq-status]');
}

function loadTestsApp() {
  if (!testsRoot || new URLSearchParams(location.search).get('tests') !== '1' || testsRoot.dataset.hbqLoaded) return;
  testsRoot.dataset.hbqLoaded = '1';
  const boot = testsRoot.querySelector('[data-hbq-boot]');
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/herbaquizz/build/app.css';
  const theme = document.createElement('link');
  theme.rel = 'stylesheet';
  theme.href = '/css/herbaquizz.css';
  document.head.append(css, theme);
  const script = document.createElement('script');
  script.src = '/herbaquizz/build/app.js';
  script.type = 'module';
  script.onerror = () => showTestsFailure();
  document.body.append(script);
  if (!boot) return;
  const observer = new MutationObserver(() => {
    if (testsMounted(boot)) boot.hidden = true;
  });
  observer.observe(testsRoot, { childList: true, subtree: true });
  window.setTimeout(() => {
    if (!testsMounted(boot)) showTestsFailure();
  }, 8000);
}

loadTestsApp();
window.addEventListener('popstate', loadTestsApp);

tutorial.addEventListener('click', () => {
  const video = document.createElement('iframe');
  video.src = `https://www.youtube-nocookie.com/embed/${tutorial.dataset.video}?autoplay=1`;
  video.title = 'Vídeo tutorial de Jardinarium';
  video.allow = 'autoplay; encrypted-media; picture-in-picture';
  video.allowFullscreen = true;
  tutorial.replaceWith(video);
  video.focus();
});
