/* Comportamientos de la maqueta. No necesita WordPress ni endpoints remotos. */
(() => {
  'use strict';

  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const readSettings = element => {
    try { return JSON.parse(element.dataset.settings || '{}'); }
    catch { return {}; }
  };

  function initCarousels(root = document) {
    $$('[data-widget_type="nested-carousel.default"], [data-widget_type="image-carousel.default"]', root).forEach(widget => {
      const container = widget.querySelector('.swiper, .swiper-container');
      if (!container || container.swiper || !window.Swiper) return;
      const settings = readSettings(widget);
      const number = (key, fallback) => Number(settings[key]) || fallback;
      const desktop = number('slides_to_show', 1);
      const tablet = number('slides_to_show_tablet', desktop);
      const mobile = number('slides_to_show_mobile', 1);
      const group = number('slides_to_scroll', 1);
      const spacing = settings.image_spacing_custom?.size ?? settings.image_spacing?.size ?? 0;
      const previous = widget.querySelector('.elementor-swiper-button-prev');
      const next = widget.querySelector('.elementor-swiper-button-next');
      const pagination = widget.querySelector('.swiper-pagination');
      const swiper = new Swiper(container, {
        slidesPerView: mobile,
        slidesPerGroup: Math.min(group, mobile),
        spaceBetween: Number(spacing) || 0,
        speed: reducedMotion ? 0 : number('speed', 500),
        loop: settings.infinite !== 'no',
        loopedSlides: Math.max(desktop, 4),
        autoHeight: settings.auto_height === 'yes',
        effect: settings.effect || 'slide',
        observer: true,
        observeParents: true,
        watchOverflow: true,
        navigation: { prevEl: previous, nextEl: next },
        pagination: { el: pagination, clickable: true },
        autoplay: settings.autoplay === 'yes' && !reducedMotion ? {
          delay: number('autoplay_speed', 5000),
          disableOnInteraction: settings.pause_on_interaction === 'yes',
          pauseOnMouseEnter: settings.pause_on_hover === 'yes',
        } : false,
        breakpoints: {
          768: { slidesPerView: tablet, slidesPerGroup: Math.min(group, tablet) },
          1026: { slidesPerView: desktop, slidesPerGroup: Math.min(group, desktop) },
        },
        a11y: {
          prevSlideMessage: 'Diapositiva anterior',
          nextSlideMessage: 'Diapositiva siguiente',
          paginationBulletMessage: 'Ir a la diapositiva {{index}}',
        },
      });
      // Los controles originales son divs con role="button".
      [previous, next].filter(Boolean).forEach(button => button.addEventListener('keydown', event => {
        if (!['Enter', ' '].includes(event.key)) return;
        event.preventDefault();
        button === previous ? swiper.slidePrev() : swiper.slideNext();
      }));
    });
  }

  function initVideos() {
    $$('[data-widget_type="video.default"]').forEach(widget => {
      const overlay = widget.querySelector('.elementor-custom-embed-image-overlay');
      if (!overlay) return;
      overlay.setAttribute('role', 'button');
      overlay.setAttribute('aria-label', 'Reproducir vídeo');
      overlay.tabIndex = 0;
      const play = () => {
        const source = readSettings(widget).youtube_url || '';
        const id = new URL(source).searchParams.get('v');
        if (!id) return;
        const frame = document.createElement('iframe');
        frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1`;
        frame.title = 'Vídeo tutorial Jardinarium';
        frame.allow = 'autoplay; encrypted-media; picture-in-picture';
        frame.allowFullscreen = true;
        const wrapper = widget.querySelector('.elementor-wrapper') || widget;
        wrapper.replaceChildren(frame);
      };
      overlay.addEventListener('click', play);
      overlay.addEventListener('keydown', event => {
        if (['Enter', ' '].includes(event.key)) { event.preventDefault(); play(); }
      });
    });
  }

  function initEmbeddedContent() {
    const frame = document.getElementById('jard-embed');
    if (frame) {
      const resize = () => {
        const fragment = frame.contentDocument?.getElementById('jard-frag');
        if (!fragment) return;
        frame.style.height = `${Math.ceil(fragment.getBoundingClientRect().height) + 2}px`;
      };
      frame.addEventListener('load', () => {
        const fragment = frame.contentDocument?.getElementById('jard-frag');
        if (fragment) new ResizeObserver(resize).observe(fragment);
        resize();
      });
      resize();
      window.addEventListener('resize', resize);
    }
    // Los slides originales utilizan fondos definidos en el CSS exportado.
    $$('.e-con').forEach(element => element.classList.add('e-lazyloaded'));
  }

  function trapFocus(container, event) {
    if (event.key !== 'Tab') return;
    const focusable = $$('a[href], button, input, textarea, select, [tabindex="0"]', container)
      .filter(element => !element.disabled && element.getClientRects().length);
    if (!focusable.length) return;
    const first = focusable[0], last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  function initCart() {
    $$('.elementor-widget-woocommerce-menu-cart').forEach(widget => {
      const toggle = widget.querySelector('.elementor-menu-cart__toggle_button');
      const backdrop = widget.querySelector('.elementor-menu-cart__container');
      const panel = widget.querySelector('.elementor-menu-cart__main');
      const close = widget.querySelector('.elementor-menu-cart__close-button');
      if (!toggle || !panel || !backdrop || !close) return;
      toggle.setAttribute('aria-label', '0 Carrito');
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-modal', 'true');
      panel.setAttribute('aria-label', 'Carrito');
      close.setAttribute('role', 'button');
      close.setAttribute('aria-label', 'Cerrar carrito');
      close.tabIndex = -1;
      let lastFocus;
      const setOpen = open => {
        widget.classList.toggle('elementor-menu-cart--shown', open);
        toggle.setAttribute('aria-expanded', String(open));
        [backdrop, panel].forEach(element => element.setAttribute('aria-hidden', String(!open)));
        panel.inert = !open;
        close.tabIndex = open ? 0 : -1;
        document.body.style.overflow = open ? 'hidden' : '';
        if (open) { lastFocus = document.activeElement; close.focus({ preventScroll: true }); }
        else lastFocus?.focus();
      };
      panel.inert = true;
      toggle.addEventListener('click', event => { event.preventDefault(); setOpen(!widget.classList.contains('elementor-menu-cart--shown')); });
      toggle.addEventListener('keydown', event => {
        if (toggle.tagName === 'A' && event.key === ' ') { event.preventDefault(); toggle.click(); }
      });
      close.addEventListener('click', () => setOpen(false));
      close.addEventListener('keydown', event => {
        if (['Enter', ' '].includes(event.key)) { event.preventDefault(); setOpen(false); }
      });
      backdrop.addEventListener('click', event => { if (event.target === backdrop) setOpen(false); });
      panel.addEventListener('keydown', event => trapFocus(panel, event));
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && widget.classList.contains('elementor-menu-cart--shown')) setOpen(false);
      });
    });
  }

  function initNavigation() {
    $$('.elementor-widget-nav-menu').forEach(widget => {
      const toggle = widget.querySelector('.elementor-menu-toggle');
      const dropdown = widget.querySelector('nav.elementor-nav-menu--dropdown');
      if (toggle && dropdown) {
        widget.classList.add('elementor-nav-menu--toggle');
        const sizeDropdown = () => {
          if (readSettings(widget).full_width !== 'stretch') return;
          dropdown.style.top = `${toggle.offsetTop + toggle.offsetHeight}px`;
          dropdown.style.width = `${innerWidth}px`;
          dropdown.style.left = `${-widget.getBoundingClientRect().left}px`;
          dropdown.style.setProperty('--menu-height', '1000vmax');
        };
        const setOpen = open => {
          if (open) sizeDropdown();
          toggle.classList.toggle('elementor-active', open);
          toggle.setAttribute('aria-expanded', String(open));
          dropdown.setAttribute('aria-hidden', String(!open));
          $$('a', dropdown).forEach(link => link.tabIndex = open ? 0 : -1);
        };
        setOpen(false);
        sizeDropdown();
        window.addEventListener('resize', sizeDropdown);
        toggle.addEventListener('click', () => setOpen(!toggle.classList.contains('elementor-active')));
        toggle.addEventListener('keydown', event => {
          if (['Enter', ' '].includes(event.key)) { event.preventDefault(); toggle.click(); }
        });
        widget.addEventListener('keydown', event => { if (event.key === 'Escape') { setOpen(false); toggle.focus(); } });
      }
      $$('li.menu-item-has-children', widget).forEach(item => {
        const anchor = item.querySelector(':scope > a');
        const submenu = item.querySelector(':scope > ul');
        if (!anchor || !submenu) return;
        anchor.classList.add('has-submenu');
        anchor.setAttribute('aria-haspopup', 'true');
        anchor.setAttribute('aria-expanded', 'false');
        if (!anchor.querySelector('.sub-arrow')) {
          const arrow = document.createElement('span');
          arrow.className = 'sub-arrow';
          arrow.innerHTML = '<svg aria-hidden="true" viewBox="0 0 320 512"><path d="M31.3 192h257.3c17.8 0 26.7 21.5 14.1 34.1L174.1 354.8c-7.8 7.8-20.5 7.8-28.3 0L17.2 226.1C4.6 213.5 13.5 192 31.3 192z"/></svg>';
          anchor.append(arrow);
        }
        const setOpen = open => {
          item.classList.toggle('wireframe-submenu-open', open);
          anchor.setAttribute('aria-expanded', String(open));
          submenu.setAttribute('aria-hidden', String(!open));
        };
        item.addEventListener('mouseenter', () => { if (innerWidth > 1025 && matchMedia('(hover:hover)').matches) setOpen(true); });
        item.addEventListener('mouseleave', () => setOpen(false));
        anchor.addEventListener('click', event => {
          event.preventDefault();
          const desktopPointer = innerWidth > 1025 && matchMedia('(hover:hover)').matches && event.detail > 0;
          setOpen(desktopPointer || !item.classList.contains('wireframe-submenu-open'));
        });
        item.addEventListener('keydown', event => {
          if (event.key === 'Escape') { setOpen(false); anchor.focus(); }
          if (event.key === 'ArrowDown' && event.target === anchor) { event.preventDefault(); setOpen(true); submenu.querySelector('a')?.focus(); }
        });
      });
    });
    document.addEventListener('click', event => {
      $$('.wireframe-submenu-open').forEach(item => {
        if (!item.contains(event.target)) {
          item.classList.remove('wireframe-submenu-open');
          item.querySelector(':scope > a')?.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  function createDialog(title) {
    const dialog = document.createElement('dialog');
    dialog.className = 'wireframe-modal';
    dialog.setAttribute('aria-label', title);
    const close = document.createElement('button');
    close.className = 'wireframe-modal-close';
    close.type = 'button';
    close.textContent = '×';
    close.setAttribute('aria-label', 'Cerrar ventana');
    close.addEventListener('click', () => dialog.close());
    dialog.append(close);
    dialog.addEventListener('click', event => { if (event.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    } });
    document.body.append(dialog);
    dialog.addEventListener('close', () => dialog.remove());
    return dialog;
  }

  function initPopups() {
    $$('a[href*="elementor-action"]').forEach(anchor => anchor.addEventListener('click', event => {
      event.preventDefault();
      try {
        const action = decodeURIComponent(anchor.hash.slice(1));
        const encoded = action.split('settings=')[1];
        const { id } = JSON.parse(atob(encoded));
        const original = document.querySelector(`[data-elementor-type="popup"][data-elementor-id="${id}"]`);
        if (!original) return;
        const dialog = createDialog(anchor.textContent.trim() || 'Información');
        dialog.classList.add('wireframe-popup-host');
        const marker = document.createComment('Posición original del popup');
        original.before(marker);
        dialog.append(original);
        dialog.addEventListener('close', () => marker.replaceWith(original), { once: true });
        dialog.showModal();
      } catch (error) { console.warn('No se pudo abrir el popup local.', error); }
    }));
  }

  function initForms() {
    $$('form:not(.e-search-form)').forEach(form => {
      form.noValidate = false;
      form.addEventListener('submit', event => {
        event.preventDefault();
        if (!form.reportValidity()) return;
        let feedback = form.querySelector('.wireframe-form-feedback');
        if (!feedback) {
          feedback = document.createElement('p');
          feedback.className = 'wireframe-form-feedback';
          feedback.setAttribute('role', 'status');
          form.append(feedback);
        }
        feedback.textContent = form.matches('.bg-newsletter-form')
          ? 'Suscripción de prueba completada.'
          : 'Formulario validado en la maqueta local.';
      });
    });
    $$('.e-search-form').forEach(form => form.addEventListener('submit', async event => {
      event.preventDefault();
      const term = form.querySelector('input[type="search"]').value.trim();
      if (!term) return;
      const dialog = createDialog('Resultados de búsqueda');
      const title = document.createElement('h2');
      title.textContent = `Resultados para «${term}»`;
      dialog.append(title);
      const normalized = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      const matches = new Map();
      // Search the home and the local catalog even when the user is on another route.
      const { products, accessories } = await import('./collect-data.js');
      for (const product of [...products, ...accessories]) {
        if (normalized(product.name).includes(normalized(term))) {
          matches.set(`?cc=producto&producto=${product.id}`, product.name);
        }
      }
      $$('#cc-home a[href]').forEach(anchor => {
        const label = (anchor.querySelector('h3') || anchor).textContent.trim();
        if (label && normalized(label).includes(normalized(term))) matches.set(anchor.href, label);
      });
      const list = document.createElement('ul');
      for (const [href, label] of matches) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = href; link.textContent = label;
        item.append(link); list.append(item);
      }
      if (matches.size) dialog.append(list);
      else {
        const message = document.createElement('p');
        message.textContent = 'No se han encontrado coincidencias en la home ni en el catálogo.';
        dialog.append(message);
      }
      const official = document.createElement('a');
      official.href = `https://berroagarden.com/?s=${encodeURIComponent(term)}`;
      official.textContent = 'Buscar en la web de Berroa Garden';
      dialog.append(official);
      dialog.showModal();
    }));
  }

  function initCookies() {
    const banner = document.createElement('section');
    banner.className = 'wireframe-cookie-banner';
    banner.setAttribute('aria-label', 'Preferencias de privacidad');
    banner.innerHTML = `
      <h2>Valoramos tu privacidad</h2>
      <p>Usamos cookies para mejorar su experiencia de navegación, mostrar anuncios o contenidos personalizados y analizar nuestro tráfico. Al hacer clic en "Aceptar todo", usted da su consentimiento a nuestro uso de las cookies.</p>
      <div class="wireframe-cookie-actions">
        <button type="button" data-cookie="customize">Personalizar</button>
        <button type="button" data-cookie="reject">Rechazar todo</button>
        <button type="button" data-cookie="accept">Aceptar todo</button>
      </div>
      <div class="wireframe-cookie-preferences" hidden>
        <label><input type="checkbox" checked disabled> Necesarias</label>
        <label><input type="checkbox" name="analytics"> Analíticas</label>
        <label><input type="checkbox" name="advertising"> Publicidad</label>
        <button type="button" data-cookie="save">Guardar preferencias</button>
      </div>
      <div class="wireframe-cookie-brand">Powered by <strong>CookieYes</strong></div>`;
    const revisit = document.createElement('button');
    revisit.type = 'button';
    revisit.className = 'wireframe-cookie-revisit';
    revisit.setAttribute('aria-label', 'Preferencias de cookies');
    revisit.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 3a5 5 0 0 0 4 7 10 10 0 1 1-9-9 4 4 0 0 0 5 2Z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8" cy="9" r="1.4" fill="currentColor"/><circle cx="8" cy="16" r="1.4" fill="currentColor"/><circle cx="15" cy="15" r="1.4" fill="currentColor"/></svg>';
    const readChoice = () => { try { return localStorage.getItem('berroa.cookies'); } catch { return null; } };
    banner.hidden = Boolean(readChoice());
    revisit.hidden = !banner.hidden;
    banner.addEventListener('click', event => {
      const action = event.target.closest('[data-cookie]')?.dataset.cookie;
      if (!action) return;
      if (action === 'customize') { banner.querySelector('.wireframe-cookie-preferences').hidden = false; return; }
      try { localStorage.setItem('berroa.cookies', JSON.stringify({ choice: action, analytics: action === 'accept' || (action === 'save' && banner.querySelector('[name="analytics"]').checked), advertising: action === 'accept' || (action === 'save' && banner.querySelector('[name="advertising"]').checked) })); } catch { /* file:// puede restringir storage */ }
      banner.hidden = true; revisit.hidden = false;
    });
    revisit.addEventListener('click', () => { banner.hidden = false; revisit.hidden = true; });
    document.body.append(banner, revisit);
  }

  function initChat() {
    const mount = document.getElementById('jardinarium-chatbot');
    const fab = document.querySelector('.jardinarium-fab');
    if (!mount || !fab) return;
    mount.innerHTML = `<div class="jardinarium-box" role="dialog" aria-modal="true" aria-label="Chatbot Jardinarium">
      <button type="button" class="jr-close" aria-label="Cerrar chat">×</button>
      <div class="jardinarium-log" id="jr-log" aria-live="polite">
        <div class="msg msg-bot jr-guide"><div class="jr-guide-text">💌 ¿Quieres la <strong>Guía del arte de cuidar tus plantas: trucos y consejos. (PDF)</strong>? Déjanos tu email y te la enviamos.</div>
        <form class="jr-guide-form"><input type="email" placeholder="tu@email.com" aria-label="Correo electrónico para la guía" required><label class="jr-guide-consent"><input type="checkbox" required> Acepto recibir la guía y suscribirme al boletín de Jardinarium.</label><button type="submit">¡Quiero recibir la guía!</button></form></div>
      </div>
      <form class="jardinarium-form" id="jr-form"><label for="jr-input" class="sr-only">Escribe tu mensaje</label><textarea id="jr-input" rows="1" placeholder="Escribe y pulsa Enter" required></textarea><button type="submit">Enviar</button></form>
      <div class="jr-legal">Es posible que la respuesta cometa errores. El uso significa que aceptas los <a href="https://avainza.com/terminos-chatbot/" target="_blank" rel="noopener noreferrer">Términos de uso</a> y nuestra <a href="https://berroagarden.com/politica-de-privacidad/">Declaración de privacidad</a>.</div>
    </div>`;
    const setOpen = open => {
      mount.classList.toggle('is-open', open);
      mount.setAttribute('aria-hidden', String(!open));
      fab.setAttribute('aria-expanded', String(open));
      if (open) mount.querySelector('.jr-close').focus();
      else fab.focus();
    };
    fab.addEventListener('click', () => setOpen(!mount.classList.contains('is-open')));
    mount.querySelector('.jr-close').addEventListener('click', () => setOpen(false));
    mount.addEventListener('keydown', event => {
      trapFocus(mount, event);
      if (event.key === 'Escape') setOpen(false);
    });
    const form = mount.querySelector('#jr-form');
    const input = mount.querySelector('#jr-input');
    form.addEventListener('submit', event => {
      event.preventDefault(); event.stopImmediatePropagation();
      if (!input.value.trim()) return;
      const user = document.createElement('div'); user.className = 'msg msg-user'; user.textContent = input.value;
      const bot = document.createElement('div'); bot.className = 'msg msg-bot'; bot.textContent = 'Este chat es una demostración local. Para consultar con Berroa Garden, llama al 948 357 570 o escribe a info@berroagarden.com.';
      mount.querySelector('#jr-log').append(user, bot);
      input.value = '';
    });
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); form.requestSubmit(); }
    });
  }

  initCarousels();
  initVideos();
  initEmbeddedContent();
  if (document.body.dataset.page !== 'home') return;
  initNavigation();
  initCart();
  initPopups();
  initChat();
  initForms();
  initCookies();
  $$('.gtranslate_wrapper a').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    if (link.lang === 'en') window.open('https://berroagarden-com.translate.goog/?_x_tr_sl=es&_x_tr_tl=en&_x_tr_hl=en', '_blank', 'noopener,noreferrer');
  }));
})();
