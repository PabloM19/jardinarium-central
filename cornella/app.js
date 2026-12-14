(function () {
  "use strict";

  var RESERVED = [
    "inicio",
    "ver-ideas",
    "como-elegir",
    "preguntas-frecuentes",
    "contacto",
    "mapa-del-sitio"
  ];

  var KIND_LABELS = {
    category: "Categorías",
    product: "Productos",
    service: "Servicios",
    activity: "Actividades",
    blog: "Blog",
    idea: "Ideas",
    institutional: "Institucional",
    legal: "Información legal",
    utility: "Utilidades",
    other: "Otras páginas"
  };

  var CATALOG_ORDER = [
    "plantas-de-exterior",
    "plantas-de-interior",
    "sustratos-y-fertilizantes",
    "riego",
    "herramientas-y-maquinaria",
    "muebles-de-jardin",
    "decoracion-de-exterior",
    "decoracion-de-interior",
    "barbacoas"
  ];

  var IDEA_CATEGORY_SLUGS = [
    "plantas-de-interior",
    "plantas-de-exterior",
    "decoracion-de-interior",
    "decoracion-de-exterior",
    "muebles-de-jardin"
  ];

  var FEATURED_PRODUCTS = [
    "producto/macetas-y-jardineras-de-gran-formato-coleccion-milleniu",
    "producto/abono-jardinarium-flor-terrazas-y-patios-1-l",
    "producto/flower-substrato-geranios-y-plantas-en-flor-con-fertilizante-20l"
  ];

  var BLOG_TOPICS = [
    { id: "cuidado", label: "Cuidado de plantas" },
    { id: "jardin", label: "Jardín y huerto" },
    { id: "hogar", label: "Hogar y terraza" },
    { id: "grupo", label: "Grupo Jardinarium" }
  ];

  var BLOG_PAGE_SIZE = 6;

  var MENU_ICONS = {
    "plantas-de-exterior": "icono-menu-plantas-exterior-positivo.svg",
    "plantas-de-interior": "icono-menu-plantas-interior-positivo.svg",
    "sustratos-y-fertilizantes": "icono-menu-sustratos-fertilizantes-positivo.svg",
    "riego": "icono-menu-riego-positivo.svg",
    "herramientas-y-maquinaria": "icono-menu-herramientas-maquinaria-positivo.svg",
    "muebles-de-jardin": "icono-menu-muebles-jardin-positivo.svg",
    "decoracion-de-exterior": "icono-menu-decoracion-exterior-positivo.svg",
    "decoracion-de-interior": "icono-menu-decoracion-interior-positivo.svg",
    "barbacoas": "icono-menu-barbacoas-positivo.svg",
    "construccion-y-mantenimiento-de-jardines": "icono-menu-construccion-jardines-positivo.svg",
    "instalacion-de-cesped": "icono-menu-instalacion-cesped-positivo.svg",
    "diagnostico-de-plagas-y-enfermedades": "icono-menu-diagnostico-plantas-positivo.svg",
    "transporte-a-domicilio": "icono-transporte-plantas-positivo.svg",
    "envolvemos-para-regalo-gratis": "icono-menu-envolvemos-regalo-positivo.svg",
    "plantacion-y-transplante": "icono-plantacion-trasplante-positivo.svg",
    "alquiler-de-plantas-para-eventos": "icono-menu-alquiler-plantas-positivo.svg",
    "asesoramiento-personalizado": "icono-menu-asesoramiento-personalizado-positivo.svg"
  };

  var GROUP_TUTORIAL = "QcYM2MWE27c";
  var SERVICE_ORDER = [
    "construccion-y-mantenimiento-de-jardines",
    "instalacion-de-cesped",
    "diagnostico-de-plagas-y-enfermedades",
    "transporte-a-domicilio",
    "envolvemos-para-regalo-gratis",
    "plantacion-y-transplante",
    "alquiler-de-plantas-para-eventos",
    "asesoramiento-personalizado"
  ];
  var CENTRE_LINKS = [
    "como-hacer-un-pedido",
    "envios-y-entregas",
    "formas-de-pago",
    "garantia-compra-segura",
    "devoluciones-y-reembolso",
    "politica-de-privacidad",
    "politica-de-redes-sociales",
    "politica-de-cookies",
    "aviso-legal"
  ];
  var GROUP_LINKS = [
    "quienes-somos",
    "ventajas-de-ser-del-grupo-jardinarium",
    "nuestros-centros-de-jardineria",
    "unete-a-nuestro-grupo",
    "politica-de-privacidad",
    "politica-de-redes-sociales",
    "politica-de-cookies"
  ];

  var FAQ_TOPICS = [
    {
      id: "central",
      label: "La central",
      intro: "Conoce el papel de Grupo Jardinarium como central de compras y cómo trabaja con los centros de jardinería."
    },
    {
      id: "centros",
      label: "Centros y productos",
      intro: "Descubre dónde encontrar productos Jardinarium y cómo puede un centro de jardinería incorporarse al grupo."
    },
    {
      id: "contacto",
      label: "Contacto",
      intro: "Localiza la oficina y consulta cómo ponerte en contacto con el equipo de la central."
    }
  ];

  var FAQ_TOPIC_BY_QUESTION = {
    "¿Jardinarium vende al público?": "central",
    "¿Desde cuándo existe la central?": "central",
    "¿Dónde compro la marca Jardinarium?": "centros",
    "¿Un centro puede unirse?": "centros",
    "¿Esta propuesta cobra pedidos?": "centros",
    "¿Dónde está la oficina?": "contacto",
    "¿Cómo se contacta con la central?": "contacto"
  };

  var GROUP_CONTACT_TOPICS = [
    { value: "centros", label: "Centros asociados" },
    { value: "proveedores", label: "Proveedores" },
    { value: "catalogo", label: "Catálogo" },
    { value: "otra", label: "Otra consulta" }
  ];

  var proposal = document.getElementById("proposal");
  var original = document.getElementById("original");
  var viewProposal = document.getElementById("view-proposal");
  var viewOriginal = document.getElementById("view-original");
  var publicLink = document.getElementById("public-link");
  var brand = document.getElementById("site-brand");
  var siteSearch = document.getElementById("site-search");
  var headActions = document.getElementById("head-actions");
  var headContact = document.getElementById("head-contact");
  var headMeta = document.getElementById("head-meta");
  var mobileToggle = document.querySelector(".bg-mobile-toggle");
  var siteMenu = document.getElementById("bg-menu");
  var siteNav = document.querySelector(".bg-nav");
  var main = document.getElementById("main-content");
  var homeRoot = document.getElementById("cc-home");
  var pageRoot = document.getElementById("page-root");
  var footer = document.getElementById("site-footer");
  var originalPage = document.getElementById("original-page");
  var originalOfficial = document.getElementById("original-official");
  var originalNote = document.getElementById("original-note");
  var originalFrame = document.getElementById("original-frame");

  var model = null;
  var centreModel = null;
  var proposalModel = null;
  var knownSlugs = new Set(RESERVED);
  var menuReady = false;

  function el(tag, options, children) {
    var node = document.createElement(tag);
    var opts = options || {};
    Object.keys(opts).forEach(function (key) {
      var value = opts[key];
      if (value == null || value === false) return;
      if (key === "class") node.className = String(value);
      else if (key === "text") node.textContent = String(value);
      else if (key === "hidden") node.hidden = true;
      else node.setAttribute(key, value === true ? "" : String(value));
    });
    (children || []).forEach(function (child) {
      if (child == null || child === false) return;
      node.append(child.nodeType ? child : document.createTextNode(String(child)));
    });
    return node;
  }

  function clear(node) {
    if (node) node.replaceChildren();
  }

  function showHome(content) {
    if (pageRoot) {
      pageRoot.hidden = true;
      clear(pageRoot);
    }
    if (homeRoot) {
      homeRoot.hidden = false;
      clear(homeRoot);
      homeRoot.append(content);
      return;
    }
    clear(main);
    main.append(content);
  }

  function showPage(content) {
    if (homeRoot) homeRoot.hidden = true;
    if (pageRoot) {
      pageRoot.hidden = false;
      clear(pageRoot);
      pageRoot.append(content);
      return;
    }
    clear(main);
    main.append(content);
  }

  function normalize(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function safeSlug(value) {
    if (typeof value !== "string") return "";
    var slug = value.trim().toLowerCase();
    if (slug === "home") return "inicio";
    var segments = slug.split("/");
    if (!segments.length) return "";
    var segmentOk = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/;
    for (var i = 0; i < segments.length; i++) {
      var segment = segments[i];
      if (!segment || segment === "." || segment === "..") return "";
      if (!segmentOk.test(segment)) return "";
    }
    return segments.join("/");
  }

  function allowedPublicHost(hostname) {
    var host = String(hostname || "").toLowerCase().replace(/\.+$/, "");
    if (!host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".intranet")) return false;
    if (host.indexOf(":") !== -1 || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) return false;
    if (host === "jardinarium.com" || host === "jardinariumgarden.com") return true;
    return host.endsWith(".jardinarium.com") || host.endsWith(".jardinariumgarden.com");
  }

  function safeHttpUrl(value) {
    if (typeof value !== "string") return "";
    var trimmed = value.trim();
    if (!/^https?:\/\//i.test(trimmed)) return "";
    try {
      var url = new URL(trimmed);
      if (url.protocol !== "http:" && url.protocol !== "https:") return "";
      if (url.username || url.password) return "";
      if (!allowedPublicHost(url.hostname)) return "";
      return url.href;
    } catch (error) {
      return "";
    }
  }

  function safeAssetUrl(value) {
    if (typeof value !== "string") return "";
    var trimmed = value.trim();
    if (!trimmed || /[\u0000-\u001f\\]/.test(trimmed) || trimmed.indexOf("..") !== -1) return "";
    if (/^(javascript|data|vbscript|file):/i.test(trimmed) || trimmed.indexOf("//") === 0) return "";
    if (/^https?:\/\//i.test(trimmed)) return safeHttpUrl(trimmed);
    var path = trimmed.replace(/^\.\//, "").replace(/^\/cornella\//, "").replace(/^\//, "");
    if (!/^[a-zA-Z0-9._~/-]+$/.test(path)) return "";
    return path;
  }

  function safeTel(value) {
    var raw = String(value || "").trim();
    var compact = raw.replace(/[^\d+]/g, "");
    if (!/^\+?\d{6,15}$/.test(compact)) return "";
    return "tel:" + compact;
  }

  function safeMail(value) {
    var email = String(value || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "";
    return "mailto:" + email;
  }

  function textList(value) {
    if (Array.isArray(value)) {
      return value.filter(function (item) {
        return typeof item === "string" && item.trim();
      }).map(function (item) {
        return item.trim();
      });
    }
    if (typeof value === "string" && value.trim()) return [value.trim()];
    return [];
  }

  function humanize(slug) {
    var text = String(slug || "").replace(/-/g, " ");
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : "";
  }

  function kindFromGroup(group) {
    var g = normalize(group);
    if (!g) return "other";
    if (/^categor/.test(g)) return "category";
    if (/servic/.test(g)) return "service";
    if (/activ|taller/.test(g)) return "activity";
    if (/blog|articul|noticia/.test(g)) return "blog";
    if (/idea/.test(g)) return "idea";
    if (/legal|privacid|cookie|aviso/.test(g)) return "legal";
    if (/^informac/.test(g) || /instituc|nosotr|empresa|quienes/.test(g)) return "institutional";
    if (/utilidad|utilidades|ayuda/.test(g)) return "utility";
    if (/product|ficha/.test(g)) return "product";
    return "other";
  }

  function slugSet(vista) {
    var chosen = vista === "original" ? centreModel : proposalModel;
    if (chosen && chosen.knownSlugs) return chosen.knownSlugs;
    return knownSlugs;
  }

  function routeHref(slug, vista) {
    var safe = slugSet(vista).has(slug) ? slug : "inicio";
    var params = new URLSearchParams();
    if (vista === "original") params.set("vista", "original");
    params.set("pagina", safe);
    return "?" + params.toString();
  }

  function readRoute() {
    var params = new URLSearchParams(window.location.search);
    var vista = params.get("vista") === "original" ? "original" : "proposal";
    var raw = params.get("pagina") || "inicio";
    try {
      raw = decodeURIComponent(raw.replace(/\+/g, " "));
    } catch (error) {
      raw = "inicio";
    }
    return { vista: vista, slug: safeSlug(raw), requested: raw };
  }

  function itemsOf(kind) {
    if (!model) return [];
    return model.items.filter(function (item) {
      return item.kind === kind;
    });
  }

  function findItem(slug) {
    return model && model.bySlug.get(slug) || null;
  }

  function originalHomeFrame(url) {
    var parsed;
    try {
      parsed = new URL(url);
    } catch (error) {
      return "";
    }
    var host = parsed.hostname.replace(/^www\./, "");
    if (host !== "jardinariumgarden.com") return "";
    if (parsed.pathname !== "/" && parsed.pathname !== "") return "";
    return new URL("./original/inicio.html", window.location.href).href;
  }

  function officialUrlFor(slug) {
    if (!model) return "";
    if (slug === "inicio") {
      return safeHttpUrl(model.site.source) || safeHttpUrl(findItem("inicio") && findItem("inicio").source);
    }
    var item = findItem(slug);
    return item ? safeHttpUrl(item.source) : "";
  }

  function officialSlugFor(slug) {
    if (officialUrlFor(slug)) return slug;
    if (officialUrlFor("inicio")) return "inicio";
    var found = model.items.find(function (item) {
      return safeHttpUrl(item.source);
    });
    return found ? found.slug : "";
  }

  function isBrokenArticle(slug) {
    var item = findItem(slug);
    if (!item) return false;
    if (normalize(item.group) !== "blog" && item.kind !== "blog") return false;
    return /^(como-librarse|cesteria-y|como-lograr)/.test(item.slug);
  }

  function isNewSection(slug) {
    if (RESERVED.indexOf(slug) !== -1 && slug !== "inicio") return true;
    var item = findItem(slug);
    return !!(item && (item.reserved || normalize(item.group) === "nuevas"));
  }

  function blogIndexUrl() {
    var blog = findItem("blog");
    return (blog && safeHttpUrl(blog.source)) || safeHttpUrl("https://jardinariumgarden.com/blog/");
  }

  function isBlogHub(item) {
    return !!(item && (item.slug === "blog" || item.slug.indexOf("category/") === 0));
  }

  function blogPosts() {
    return itemsOf("blog").filter(function (item) {
      return !isBlogHub(item);
    });
  }

  function blogTopicById(id) {
    for (var i = 0; i < BLOG_TOPICS.length; i++) {
      if (BLOG_TOPICS[i].id === id) return BLOG_TOPICS[i];
    }
    return null;
  }

  function blogTopicId(item) {
    var id = item && item.topic ? item.topic : "";
    return blogTopicById(id) ? id : "";
  }

  function blogExcerpt(item) {
    var value = String(item && item.summary || "").trim().replace(/^nota adaptada\s*:\s*/i, "");
    if (!value && item && item.body && item.body.length) value = item.body[0];
    return value.charAt(0).toLocaleUpperCase("es") + value.slice(1);
  }

  function readBlogQuery() {
    var params = new URLSearchParams(window.location.search);
    var tema = safeSlug(String(params.get("tema") || ""));
    var page = parseInt(params.get("p") || "1", 10);
    if (!isFinite(page) || page < 1) page = 1;
    return { tema: blogTopicById(tema) ? tema : "", page: page };
  }

  function blogListHref(tema, page) {
    var params = new URLSearchParams();
    params.set("pagina", "blog");
    if (tema) params.set("tema", tema);
    if (page > 1) params.set("p", String(page));
    return "?" + params.toString();
  }

  function productoItems() {
    return model.items.filter(function (item) {
      return item.slug.indexOf("producto/") === 0;
    });
  }

  function menuCategories() {
    var seen = {};
    var list = [];
    CATALOG_ORDER.forEach(function (slug) {
      var item = findItem(slug);
      if (!item || seen[slug]) return;
      seen[slug] = true;
      list.push(item);
    });
    itemsOf("category").forEach(function (item) {
      if (seen[item.slug]) return;
      seen[item.slug] = true;
      list.push(item);
    });
    return list;
  }

  function menuServices() {
    var used = {};
    menuCategories().forEach(function (item) { used[item.slug] = true; });
    return itemsOf("service").filter(function (item) {
      return !used[item.slug];
    });
  }

  function ideaCategories() {
    return IDEA_CATEGORY_SLUGS.map(findItem).filter(Boolean);
  }

  function iconEl(slug) {
    var file = MENU_ICONS[slug];
    if (!file) return null;
    return el("img", {
      src: "assets/icons/" + file,
      alt: "",
      width: "20",
      height: "20",
      decoding: "async"
    });
  }

  function pageTitle(item, fallback) {
    if (item && item.title) return item.title;
    return fallback || "";
  }

  function buildModel(data) {
    var siteIn = data && typeof data.site === "object" && data.site ? data.site : {};
    var site = {
      name: typeof siteIn.name === "string" && siteIn.name.trim() ? siteIn.name.trim() : "Jardinarium Garden Cornellà",
      address: typeof siteIn.address === "string" ? siteIn.address.trim() : "",
      phone: typeof siteIn.phone === "string" ? siteIn.phone.trim() : "",
      email: typeof siteIn.email === "string" ? siteIn.email.trim() : "",
      logo: safeAssetUrl(siteIn.logo),
      hours: siteIn.hours,
      source: safeHttpUrl(siteIn.source),
      profile: siteIn.profile === "grupo" ? "grupo" : ""
    };

    var hero = (Array.isArray(data.hero) ? data.hero : []).reduce(function (list, entry) {
      if (!entry || typeof entry !== "object") return list;
      var title = typeof entry.title === "string" ? entry.title.trim() : "";
      var text = typeof entry.text === "string" ? entry.text.trim() : "";
      if (!title && !text) return list;
      list.push({
        title: title,
        text: text,
        image: safeAssetUrl(entry.image),
        slug: safeSlug(typeof entry.slug === "string" ? entry.slug : "")
      });
      return list;
    }, []);

    var seen = new Set(RESERVED);
    seen.delete("inicio");
    var items = [];
    (Array.isArray(data.items) ? data.items : []).forEach(function (entry) {
      if (!entry || typeof entry !== "object") return;
      var slug = safeSlug(typeof entry.slug === "string" ? entry.slug : "");
      if (!slug || seen.has(slug)) return;
      seen.add(slug);
      var parentHint = safeSlug(String(entry.category || entry.parent || entry.categoria || ""));
      var kind = kindFromGroup(entry.group);
      if (slug === "talleres-y-actividades" || slug === "videos-tutoriales") kind = "activity";
      items.push({
        slug: slug,
        title: typeof entry.title === "string" && entry.title.trim() ? entry.title.trim() : humanize(slug),
        group: typeof entry.group === "string" ? entry.group.trim() : "",
        summary: typeof entry.summary === "string" ? entry.summary.trim() : "",
        body: textList(entry.body),
        image: safeAssetUrl(entry.image),
        source: safeHttpUrl(entry.source),
        kind: kind,
        parentSlug: parentHint,
        topic: typeof entry.topic === "string" ? safeSlug(entry.topic) : "",
        reserved: false
      });
    });

    var categoryKeys = new Map();
    items.forEach(function (item) {
      if (item.kind !== "category") return;
      categoryKeys.set(item.slug, item.slug);
      categoryKeys.set(normalize(item.title), item.slug);
    });
    items.forEach(function (item) {
      if (item.kind === "category") return;
      var hinted = item.parentSlug && categoryKeys.get(item.parentSlug);
      var byGroup = categoryKeys.get(normalize(item.group)) || categoryKeys.get(safeSlug(item.group));
      var parent = hinted || byGroup || "";
      if (item.slug === "talleres-y-actividades" || item.slug === "videos-tutoriales") {
        item.kind = "activity";
        if (!hinted) item.parentSlug = "";
        return;
      }
      if (parent && parent !== item.slug) {
        item.kind = "product";
        item.parentSlug = parent;
      } else if (!hinted) {
        item.parentSlug = "";
      }
    });

    RESERVED.forEach(function (slug) {
      if (slug === "inicio") return;
      var fromData = (Array.isArray(data.items) ? data.items : []).find(function (entry) {
        return entry && safeSlug(entry.slug || "") === slug;
      });
      items.push({
        slug: slug,
        title: fromData && typeof fromData.title === "string" && fromData.title.trim()
          ? fromData.title.trim()
          : reservedTitle(slug),
        group: fromData && typeof fromData.group === "string" ? fromData.group.trim() : "",
        summary: fromData && typeof fromData.summary === "string" ? fromData.summary.trim() : "",
        body: fromData ? textList(fromData.body) : [],
        image: fromData ? safeAssetUrl(fromData.image) : "",
        source: fromData ? safeHttpUrl(fromData.source) : "",
        kind: "reserved",
        parentSlug: "",
        reserved: true
      });
    });

    var bySlug = new Map();
    items.forEach(function (item) {
      bySlug.set(item.slug, item);
    });
    var slugs = new Set(RESERVED);
    items.forEach(function (item) {
      slugs.add(item.slug);
    });

    var faq = (Array.isArray(data.faq) ? data.faq : []).reduce(function (list, entry) {
      if (!entry || typeof entry !== "object") return list;
      var question = typeof entry.question === "string" ? entry.question.trim() : "";
      var answer = typeof entry.answer === "string" ? entry.answer.trim() : "";
      if (!question || !answer) return list;
      list.push({ question: question, answer: answer });
      return list;
    }, []);

    return { site: site, hero: hero, items: items, bySlug: bySlug, faq: faq, knownSlugs: slugs };
  }

  function isGroupProfile() {
    return !!(model && model.site && model.site.profile === "grupo");
  }

  function useModel(next) {
    model = next;
    knownSlugs = next.knownSlugs;
  }

  function reservedTitle(slug) {
    var titles = {
      "ver-ideas": "Ver ideas",
      "como-elegir": "Cómo elegir",
      "preguntas-frecuentes": "Preguntas frecuentes",
      contacto: "Contacto",
      "mapa-del-sitio": "Mapa del sitio"
    };
    return titles[slug] || humanize(slug);
  }

  function showView(vista) {
    var isOriginal = vista === "original";
    proposal.hidden = isOriginal;
    original.hidden = !isOriginal;
    if (isOriginal) viewProposal.removeAttribute("aria-current");
    else viewProposal.setAttribute("aria-current", "page");
    if (isOriginal) viewOriginal.setAttribute("aria-current", "page");
    else viewOriginal.removeAttribute("aria-current");
    if (!isOriginal && originalFrame.hasAttribute("src")) originalFrame.removeAttribute("src");
  }

  function updateViewLinks(slug) {
    var localSlug = knownSlugs.has(slug) ? slug : "inicio";
    var publicUrl = isBrokenArticle(localSlug)
      ? blogIndexUrl()
      : (officialUrlFor(localSlug) || officialUrlFor("inicio"));
    viewProposal.href = routeHref(localSlug, "proposal");
    viewOriginal.href = routeHref(localSlug, "original");
    if (publicLink) setOfficialLink(publicLink, publicUrl, "Web oficial");
  }

  function setOfficialLink(anchor, url, label) {
    anchor.textContent = label;
    if (url) {
      anchor.href = url;
      anchor.removeAttribute("aria-disabled");
      anchor.removeAttribute("tabindex");
    } else {
      anchor.removeAttribute("href");
      anchor.setAttribute("aria-disabled", "true");
      anchor.tabIndex = -1;
    }
  }

  function imageEl(url, className, alt) {
    if (!url) return null;
    var image = el("img", { class: className, alt: alt || "", src: url });
    image.addEventListener("error", function () {
      image.hidden = true;
    });
    return image;
  }

  function linkTo(slug, className, text) {
    if (!knownSlugs.has(slug)) return el("span", { text: text });
    return el("a", { href: routeHref(slug, "proposal"), class: className || null, text: text });
  }

  function card(item) {
    var media = imageEl(item.image, "card-image", item.title);
    var body = el("div", { class: "card-body" }, [
      el("h3", {}, [iconEl(item.slug), linkTo(item.slug, null, item.title)]),
      item.summary ? el("p", { text: item.summary }) : null
    ]);
    return el("article", { class: "card" }, [media, body]);
  }

  function cardGrid(items) {
    return el("div", { class: "card-grid" }, items.map(card));
  }

  function sectionHeading(title, text) {
    return el("div", { class: "section-heading" }, [
      el("h2", { text: title }),
      text ? el("p", { text: text }) : null
    ]);
  }

  function breadcrumbs(crumbs) {
    var nav = el("nav", { class: "breadcrumbs", "aria-label": "Migas de pan" });
    crumbs.forEach(function (crumb, index) {
      if (index > 0) nav.append(document.createTextNode(" / "));
      if (crumb.slug && index < crumbs.length - 1) nav.append(linkTo(crumb.slug, null, crumb.label));
      else nav.append(el("span", { text: crumb.label }));
    });
    return nav;
  }

  function crumbsFor(item) {
    var crumbs = [{ slug: "inicio", label: "Inicio" }];
    if (item && item.parentSlug && findItem(item.parentSlug)) {
      var parent = findItem(item.parentSlug);
      crumbs.push({ slug: parent.slug, label: parent.title });
    } else if (item && item.kind === "blog" && item.slug !== "blog" && isGroupProfile()) {
      crumbs.push({ slug: "blog", label: "Blog" });
    } else if (item && item.kind && KIND_LABELS[item.kind] && item.kind !== "other" && item.kind !== "reserved") {
      crumbs.push({ label: KIND_LABELS[item.kind] });
    }
    if (item) crumbs.push({ label: item.title });
    return crumbs;
  }

  function paragraphs(lines) {
    return lines.map(function (line) {
      return el("p", { text: line });
    });
  }

  function relatedItems(item, limit) {
    var pool = [];
    if (!item) return pool;
    if (item.slug === "blog" || item.slug === "tienda" || item.slug === "productos-destacados") return pool;
    if (item.kind === "category") {
      pool = model.items.filter(function (entry) {
        return entry.parentSlug === item.slug;
      });
      if (!pool.length) {
        pool = itemsOf("category").filter(function (entry) {
          return entry.slug !== item.slug;
        });
      }
    } else if (item.parentSlug) {
      pool = model.items.filter(function (entry) {
        return entry.parentSlug === item.parentSlug && entry.slug !== item.slug;
      });
    }
    if (!pool.length && item.kind && item.kind !== "reserved") {
      pool = model.items.filter(function (entry) {
        return entry.kind === item.kind && entry.slug !== item.slug && !entry.reserved;
      });
    }
    pool = pool.filter(function (entry) {
      return !isBlogHub(entry);
    });
    return pool.slice(0, limit || 4);
  }

  function renderDetail(item, options) {
    var opts = options || {};
    var related = relatedItems(item, 4);
    var relatedTitle = item.kind === "category" && related.some(function (entry) { return entry.parentSlug === item.slug; })
      ? "En esta categoría"
      : "También te puede interesar";
    var copy = el("div", { class: "detail-copy" }, [
      item.summary ? el("p", { text: item.summary }) : null
    ].concat(paragraphs(item.body)));
    if (item.source && !isBrokenArticle(item.slug)) {
      copy.append(el("p", {}, [
        el("a", {
          class: "button button-secondary",
          href: item.source,
          target: "_blank",
          rel: "noopener noreferrer",
          text: "Ver en la web oficial"
        })
      ]));
    }
    if (isGroupProfile() && item.slug.indexOf("producto/") === 0 && findItem("nuestros-centros-de-jardineria")) {
      copy.append(el("p", {}, [
        document.createTextNode("La central no vende al público. "),
        linkTo("nuestros-centros-de-jardineria", null, "Encuentra un centro asociado"),
        document.createTextNode(" para comprarlo.")
      ]));
    }
    var media = el("div", { class: "detail-media" }, [imageEl(item.image, null, item.title)]);
    var layout = el("article", { class: "detail-layout" }, [copy, item.image ? media : null]);
    var blocks = [
      breadcrumbs(opts.crumbs || crumbsFor(item)),
      el("h1", { class: "page-heading", text: item.title })
    ];
    if (opts.intro) blocks.push(el("p", { text: opts.intro }));
    blocks.push(layout);
    if (opts.extra) blocks.push(opts.extra);
    if (related.length) {
      blocks.push(el("section", { class: "section" }, [
        sectionHeading(relatedTitle, ""),
        cardGrid(related)
      ]));
    }
    return el("div", { class: "wrap" }, blocks);
  }

  function readQuery() {
    var params = new URLSearchParams(window.location.search);
    var query = String(params.get("q") || "").replace(/\s+/g, " ").trim();
    return query.length > 80 ? query.slice(0, 80) : query;
  }

  function phoneList() {
    var list = [];
    function add(value) {
      var raw = String(value || "").trim();
      var href = safeTel(raw);
      if (!href) return;
      var key = href.replace(/[^\d]/g, "");
      if (list.some(function (item) { return item.key === key; })) return;
      list.push({ key: key, text: raw, href: href });
    }
    if (model && model.site) add(model.site.phone);
    var contact = findItem("contacto");
    var blob = contact ? [contact.summary].concat(contact.body).join(" ") : "";
    var matches = blob.match(/\d{3}\s\d{2,3}\s\d{2,3}\s\d{2,3}|\d{3}\s\d{3}\s\d{3}/g) || [];
    matches.forEach(add);
    return list;
  }

  function addressLines() {
    var address = model && model.site ? model.site.address : "";
    var parts = address.split(",").map(function (part) { return part.trim(); }).filter(Boolean);
    if (parts.length >= 3) return [parts[0] + ", " + parts[1], parts.slice(2).join(", ")];
    return address ? [address] : [];
  }

  function socialLinks() {
    var contact = findItem("contacto");
    var text = contact ? contact.body.join(" ") : "";
    return [
      { re: /instagram\.com\/[A-Za-z0-9._]+/i, label: "Instagram", host: "instagram.com" },
      { re: /facebook\.com\/[A-Za-z0-9.]+/i, label: "Facebook", host: "facebook.com" }
    ].reduce(function (list, spec) {
      var match = text.match(spec.re);
      if (!match) return list;
      try {
        var url = new URL("https://" + match[0]);
        if (url.protocol === "https:" && url.hostname === spec.host) list.push({ href: url.href, label: spec.label });
      } catch (error) {
        return list;
      }
      return list;
    }, []);
  }

  function publishedPrice(item) {
    var match = String(item && item.summary || "").match(/Precio publicado(?: en Cornellà)?:\s*(\d+,\d+\s*€)/i);
    return match ? match[1].replace(/\s+/g, " ") : "";
  }

  function orderedServices() {
    var ordered = SERVICE_ORDER.map(findItem).filter(Boolean);
    var seen = {};
    ordered.forEach(function (item) { seen[item.slug] = true; });
    itemsOf("service").forEach(function (item) {
      if (seen[item.slug]) return;
      seen[item.slug] = true;
      ordered.push(item);
    });
    return ordered;
  }

  function fallbackImage() {
    return isGroupProfile() ? "assets/cat-exterior.webp" : "assets/default-cornella.webp";
  }

  function featuredProducts() {
    var seen = {};
    var list = [];
    FEATURED_PRODUCTS.concat(productoItems().map(function (item) { return item.slug; })).forEach(function (slug) {
      if (seen[slug]) return;
      var item = findItem(slug);
      if (!item) return;
      seen[slug] = true;
      list.push(item);
    });
    return list;
  }

  function homeHref(hash) {
    return routeHref("inicio", "proposal") + (hash ? "#" + hash : "");
  }

  function articleCardSummary(text) {
    var value = String(text || "").trim().replace(
      /^Propuesta editorial(?:,\s*no el art[ií]culo original)?\s*[:.]\s*/i,
      ""
    ).replace(/^nota adaptada\s*:\s*/i, "").trim();
    if (!value) return "";
    value = value.charAt(0).toUpperCase() + value.slice(1);
    return "Nota adaptada: " + value;
  }

  function searchIcon() {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 35.07 35.07");
    svg.setAttribute("aria-hidden", "true");
    [
      "M14.49,28.99C6.5,28.99,0,22.48,0,14.49S6.5,0,14.49,0s14.49,6.5,14.49,14.49-6.5,14.49-14.49,14.49ZM14.49,1.55C7.36,1.55,1.55,7.36,1.55,14.49s5.81,12.94,12.94,12.94,12.94-5.81,12.94-12.94S21.63,1.55,14.49,1.55Z",
      "M34.3,35.07c-.2,0-.4-.08-.55-.23l-10.11-10.11c-.3-.3-.3-.79,0-1.1s.79-.3,1.1,0l10.11,10.11c.3.3.3.79,0,1.1-.15.15-.35.23-.55.23Z"
    ].forEach(function (d) {
      var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", d);
      path.setAttribute("fill", "#1f140f");
      svg.append(path);
    });
    return svg;
  }

  function cartIcon() {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("fill", "none");
    [
      ["M6.2 6.5h14.3l-1.45 8.15H7.45L6.2 6.5z", "round", ""],
      ["M6.2 6.5 5.05 3.4H2.15", "", "round"]
    ].forEach(function (spec) {
      var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", spec[0]);
      path.setAttribute("stroke", "currentColor");
      path.setAttribute("stroke-width", "1.6");
      if (spec[1]) path.setAttribute("stroke-linejoin", spec[1]);
      if (spec[2]) path.setAttribute("stroke-linecap", spec[2]);
      svg.append(path);
    });
    [[9, 19.7], [17.3, 19.7]].forEach(function (point) {
      var wheel = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      wheel.setAttribute("cx", String(point[0]));
      wheel.setAttribute("cy", String(point[1]));
      wheel.setAttribute("r", "1.35");
      wheel.setAttribute("stroke", "currentColor");
      wheel.setAttribute("stroke-width", "1.6");
      svg.append(wheel);
    });
    return svg;
  }

  function revealHash() {
    var id = String(location.hash || "").replace(/^#/, "");
    if (!/^[A-Za-z0-9_-]+$/.test(id)) return;
    var node = document.getElementById(id);
    if (!node || node.closest("[hidden]")) return;
    window.requestAnimationFrame(function () { node.scrollIntoView(); });
  }

  function renderHome() {
    var posts = blogPosts().slice(0, 3);
    var families = menuCategories();
    var services = orderedServices();
    var products = featuredProducts();
    var intro = findItem("inicio");
    var videos = findItem("videos-tutoriales");
    var fragment = document.createDocumentFragment();
    var slides = (model.hero || []).filter(function (slide) { return slide.image; });

    if (slides.length) fragment.append(renderHero(slides));
    fragment.append(renderIntro(intro));
    if (families.length || services.length) fragment.append(renderCatalog(families, services));
    if (posts.length) fragment.append(renderArticles(posts));
    if (products.length) fragment.append(renderFeatured(products));
    fragment.append(renderTips(videos));
    if (isGroupProfile()) {
      var homeFaq = renderHomeFaq();
      if (homeFaq) fragment.append(homeFaq);
    }
    fragment.append(renderNewsletter());
    fragment.append(renderLocation());

    showHome(fragment);
    bindHome();
    document.title = model.site.name;
    revealHash();
  }

  function faqTopicId(entry) {
    return FAQ_TOPIC_BY_QUESTION[entry && entry.question] || "";
  }

  function renderFaqItem(entry) {
    return el("details", {
      class: "cg-faq-item",
      "data-faq-topic": faqTopicId(entry),
      "data-faq-text": normalize(entry.question + " " + entry.answer)
    }, [
      el("summary", {}, [
        el("span", { class: "cg-faq-q", text: entry.question }),
        el("span", { class: "cg-faq-mark", "aria-hidden": "true" })
      ]),
      el("div", { class: "cg-faq-a" }, [
        el("p", { text: entry.answer })
      ])
    ]);
  }

  function renderHomeFaq() {
    if (!isGroupProfile() || !model.faq.length) return null;
    var page = findItem("preguntas-frecuentes");
    var list = el("div", { class: "cg-faq-list" });
    model.faq.slice(0, 4).forEach(function (entry) {
      list.append(renderFaqItem(entry));
    });
    return el("section", {
      class: "bg-section cg-home-faq",
      id: "preguntas-inicio",
      "aria-labelledby": "cg-home-faq-title"
    }, [
      el("div", { class: "bg-wrap cg-home-faq-layout" }, [
        el("div", { class: "cg-home-faq-copy" }, [
          el("h2", { id: "cg-home-faq-title", text: page && page.title ? page.title : "Preguntas frecuentes" }),
          page && page.summary ? el("p", { text: page.summary }) : null,
          linkTo("preguntas-frecuentes", null, "Ver todas")
        ]),
        list
      ])
    ]);
  }

  function renderHero(slides) {
    var section = el("section", {
      class: "bg-hero",
      "aria-label": isGroupProfile() ? "Campañas del grupo" : "Campañas del centro",
      "data-banner": ""
    });
    slides.forEach(function (slide, index) {
      var image = el("img", {
        alt: slide.title || model.site.name,
        decoding: index === 0 ? "auto" : "async",
        loading: index === 0 ? "eager" : "lazy",
        src: slide.image
      });
      if (index === 0) image.setAttribute("fetchpriority", "high");
      var frame = el("div", { class: "bg-slide", hidden: index > 0 }, [image]);
      section.append(frame);
    });
    var count = el("span", { "data-banner-count": "", text: "1 / " + slides.length });
    section.append(el("div", { class: "bg-hero-controls" }, [
      el("button", { type: "button", class: "bg-icon-button", "aria-label": "Campaña anterior", "data-banner-step": "-1", text: "‹" }),
      count,
      el("button", { type: "button", class: "bg-icon-button", "aria-label": "Campaña siguiente", "data-banner-step": "1", text: "›" }),
      el("button", { type: "button", class: "bg-icon-button bg-banner-play", "aria-label": "Pausar campañas", "data-banner-toggle": "", text: "Ⅱ" })
    ]));
    return section;
  }

  function renderIntro(intro) {
    var headline = isGroupProfile() && intro && intro.title
      ? intro.title
      : "Jardinarium Garden Cornellà: jardinería y paisajismo";
    var copy = el("div", {}, [
      el("h1", { text: headline })
    ]);
    (intro && intro.body.length ? intro.body : [intro && intro.summary || ""]).forEach(function (line) {
      if (line) copy.append(el("p", { text: line }));
    });
    if (isGroupProfile() && findItem("jardinarium")) {
      copy.append(linkTo("jardinarium", "bg-button", "Conocer la central"));
    } else {
      copy.append(linkTo("plantas-de-exterior", "bg-button", "Explorar plantas de exterior"));
    }
    var photo = intro && intro.image ? intro.image : (isGroupProfile() ? "assets/cat-exterior.webp" : "assets/hero-centro.webp");
    return el("section", { class: "bg-section bg-wrap bg-split", "data-section": "presentacion" }, [
      copy,
      el("img", {
        class: "bg-cover",
        alt: isGroupProfile() ? model.site.name : "Jardinarium Garden Cornellà",
        decoding: "async",
        loading: "lazy",
        src: photo
      })
    ]);
  }

  function categoryCard(item) {
    var image = el("img", { alt: "", decoding: "async", loading: "lazy", src: item.image || fallbackImage() });
    var anchor = linkTo(item.slug, "bg-category", "");
    anchor.append(image, el("span", { text: item.title }));
    return anchor;
  }

  function serviceCard(item) {
    var anchor = linkTo(item.slug, "bg-service", "");
    var icon = iconEl(item.slug);
    if (icon) anchor.append(icon);
    anchor.append(el("span", { text: item.title }));
    return anchor;
  }

  function homeOutlineIcon(name) {
    var glyphs = {
      "central-de-compras": [
        "M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z",
        "M3.27 6.96 12 12.01l8.73-5.05",
        "M12 22.08V12"
      ],
      "marca-propia": [
        "M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z",
        "M7 7h.01"
      ],
      "marketing-y-comunicacion": [
        "M4 10h4l8-4v12l-8-4H4z",
        "M16 9.2a3.4 3.4 0 0 1 0 5.6"
      ],
      "surtido-y-proveedores": [
        "M12 3 3 7.5 12 12l9-4.5L12 3z",
        "M3 12l9 4.5L21 12",
        "M3 16.5 12 21l9-4.5"
      ],
      "formacion-de-equipos": [
        "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
        "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
        "M22 21v-2a4 4 0 0 0-3-3.87",
        "M16 3.13a4 4 0 0 1 0 7.75"
      ],
      "gestion-para-centros": [
        "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2",
        "M9 2h6a1 1 0 0 1 1 1v2H8V3a1 1 0 0 1 1-1z",
        "M9 12h6",
        "M9 16h4"
      ],
      arrow: ["M5 12h14", "M13 6l6 6-6 6"]
    };
    var lines = glyphs[name] || glyphs.arrow;
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("fill", "none");
    lines.forEach(function (d) {
      var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", d);
      path.setAttribute("stroke", "currentColor");
      path.setAttribute("stroke-width", "1.6");
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
      svg.append(path);
    });
    return svg;
  }

  function centreServiceCard(item) {
    var anchor = linkTo(item.slug, "cg-service-card", "");
    var copy = el("span", { class: "cg-service-copy" }, [
      el("span", { class: "cg-service-title", text: item.title })
    ]);
    if (item.summary) copy.append(el("span", { class: "cg-service-summary", text: item.summary }));
    anchor.append(
      el("span", { class: "cg-service-icon" }, [homeOutlineIcon(item.slug)]),
      copy,
      el("span", { class: "cg-service-arrow", "aria-hidden": "true" }, [homeOutlineIcon("arrow")])
    );
    return anchor;
  }

  function centreServicesSection(services) {
    return el("section", {
      class: "bg-section cg-centre-services",
      id: "servicios-central",
      "aria-labelledby": "cg-centre-services-title"
    }, [
      el("div", { class: "bg-wrap" }, [
        el("div", { class: "bg-section-head" }, [
          el("h2", { id: "cg-centre-services-title", text: "Servicios de la central" })
        ]),
        el("div", { class: "cg-service-grid" }, services.map(centreServiceCard))
      ])
    ]);
  }

  function renderCatalog(families, services) {
    var primary = families.slice(0, 4);
    var rest = families.slice(4);
    var head = el("div", { class: "bg-section-head" }, [
      el("h2", { text: "Todo lo que necesitas" }),
      isGroupProfile()
        ? linkTo(findItem("tienda") ? "tienda" : "plantas-de-exterior", null, "Ver el catálogo")
        : linkTo("plantas-de-exterior", null, "Ver catálogo de exterior")
    ]);
    var grid = el("div", { class: "bg-category-grid" }, primary.map(categoryCard));
    if (rest.length) {
      grid.append(el("div", { class: "bg-category-more", id: "categorias-resto", hidden: true }, rest.map(categoryCard)));
    }
    var wrap = el("div", { class: "bg-wrap" }, [head, grid]);
    if (rest.length) {
      wrap.append(el("button", {
        type: "button",
        class: "bg-category-toggle",
        "data-category-toggle": "",
        "aria-expanded": "false",
        "aria-controls": "categorias-resto",
        text: "Ver todas las categorías"
      }));
    }
    if (services.length && !isGroupProfile()) {
      wrap.append(
        el("h3", { class: "bg-subtitle", text: "Servicios para tu jardín" }),
        el("div", { class: "bg-service-grid" }, services.map(serviceCard))
      );
    }
    var section = el("section", { class: "bg-section bg-soft", id: "productos-servicios" }, [wrap]);
    if (!isGroupProfile() || !services.length) return section;
    var bundle = document.createDocumentFragment();
    bundle.append(section, centreServicesSection(services.slice(0, 6)));
    return bundle;
  }

  function renderArticles(posts) {
    return el("section", { class: "bg-wrap bg-section", id: "inspiracion" }, [
      el("div", { class: "bg-section-head" }, [
        el("h2", { text: "Tu espacio de naturaleza e inspiración" }),
        linkTo("blog", null, "Ver el blog")
      ]),
      el("div", { class: "bg-articles" }, posts.map(function (item) {
        var anchor = linkTo(item.slug, "bg-article", "");
        var summary = articleCardSummary(item.summary);
        anchor.append(
          el("img", { alt: "", decoding: "async", loading: "lazy", src: item.image || fallbackImage() }),
          el("div", {}, [
            el("h3", { text: item.title }),
            summary ? el("p", { text: summary }) : null
          ])
        );
        return anchor;
      }))
    ]);
  }

  function renderFeatured(products) {
    return el("section", { class: "bg-section bg-soft", id: "destacados" }, [
      el("div", { class: "bg-wrap", "data-scroll-carousel": "" }, [
        el("div", { class: "bg-section-head" }, [
          el("h2", { text: "Productos destacados" }),
          el("div", { class: "bg-carousel-buttons" }, [
            el("button", { type: "button", class: "bg-icon-button", "aria-label": "Productos anteriores", "data-scroll-step": "-1", text: "‹" }),
            el("button", { type: "button", class: "bg-icon-button", "aria-label": "Productos siguientes", "data-scroll-step": "1", text: "›" })
          ])
        ]),
        el("div", { class: "bg-featured-track", tabindex: "0", "aria-label": "Productos destacados" }, products.map(function (item) {
          var price = publishedPrice(item);
          var note = price || (isGroupProfile() ? "En los centros asociados" : "");
          var card = linkTo(item.slug, "bg-featured-card", "");
          card.append(
            el("img", { alt: item.title, decoding: "async", loading: "lazy", src: item.image || fallbackImage() }),
            el("h3", { text: item.title }),
            note ? el("p", { text: note }) : null
          );
          return card;
        }))
      ])
    ]);
  }

  function renderTips(videos) {
    var copy = el("div", {}, [el("h2", { text: "¡Ideas, trucos y consejos!" })]);
    if (videos && videos.summary) copy.append(el("p", { text: videos.summary }));
    if (videos && videos.body[0]) copy.append(el("p", { text: videos.body[0] }));
    copy.append(linkTo("videos-tutoriales", "bg-button", "Ver vídeos tutoriales"));
    var poster = videos && videos.image ? videos.image : "assets/hero-macetas.webp";
    var button = el("button", {
      type: "button",
      class: "bg-video-button",
      "aria-label": "Reproducir vídeo de jardinería",
      "data-video": GROUP_TUTORIAL
    }, [
      el("img", { alt: "", decoding: "async", loading: "lazy", src: poster }),
      el("span", { "aria-hidden": "true", text: "▶" })
    ]);
    return el("section", { class: "bg-wrap bg-section bg-split", id: "consejos" }, [
      copy,
      el("div", { class: "bg-video" }, [button])
    ]);
  }

  function renderNewsletter() {
    var privacy = linkTo("politica-de-privacidad", null, "política de privacidad");
    var consent = el("label", { class: "bg-consent" }, [
      el("input", { name: "privacy", required: true, type: "checkbox" }),
      el("span", { text: "Acepto la " })
    ]);
    consent.lastChild.append(privacy, document.createTextNode("."));
    var form = el("form", { class: "bg-newsletter-form", method: "post" }, [
      el("label", { for: "bg-email", text: "Correo electrónico" }),
      el("div", { class: "bg-newsletter-input" }, [
        el("input", { autocomplete: "email", id: "bg-email", name: "email", required: true, type: "email" }),
        el("button", { class: "bg-button", type: "submit", text: "Suscribirme" })
      ]),
      consent
    ]);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      var note = form.querySelector(".cg-form-note");
      if (!note) {
        note = el("p", { class: "cg-form-note", role: "status" });
        form.append(note);
      }
      note.textContent = "Suscripción de prueba completada.";
    });
    return el("section", { class: "bg-section bg-newsletter", id: "newsletter" }, [
      el("div", { class: "bg-wrap bg-split" }, [
        el("div", {}, [
          el("h2", { text: "Suscríbete a nuestro newsletter" }),
          el("p", { text: isGroupProfile()
            ? "Recibe novedades del grupo, campañas comunes y el catálogo de temporada."
            : "Recibe novedades, trucos prácticos y tendencias en jardinería y decoración." })
        ]),
        form
      ])
    ]);
  }

  function renderLocation() {
    var phones = phoneList();
    var mail = safeMail(model.site.email);
    var name = el("p");
    name.append(el("strong", { text: model.site.name }));
    addressLines().forEach(function (line) {
      name.append(el("br"), document.createTextNode(line));
    });
    var contact = el("p");
    phones.forEach(function (phone, index) {
      if (index) contact.append(el("br"));
      contact.append(el("a", { class: "cg-quiet-link", href: phone.href, text: phone.text }));
    });
    if (mail) {
      if (phones.length) contact.append(el("br"));
      contact.append(el("a", { class: "cg-quiet-link", href: mail, text: model.site.email }));
    }
    var social = el("div", { class: "bg-social" }, socialLinks().map(function (item) {
      return el("a", { href: item.href, target: "_blank", rel: "noopener noreferrer", text: item.label });
    }));
    var query = model.site.address || model.site.name;
    var direction = el("a", {
      class: "bg-button",
      href: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query),
      target: "_blank",
      rel: "noopener noreferrer",
      text: "Cómo llegar"
    });
    if (isGroupProfile() && findItem("contacto")) {
      direction = linkTo("contacto", "bg-button", "Contacta con nosotros");
    }
    return el("section", { class: "bg-section bg-wrap bg-split bg-location", id: "ubicacion" }, [
      el("div", {}, [
        el("h2", { text: "Dónde estamos" }),
        name,
        contact,
        direction,
        social
      ]),
      el("iframe", {
        class: "bg-map",
        loading: "lazy",
        src: "https://maps.google.com/maps?q=" + encodeURIComponent(query) + "&t=m&z=14&output=embed&iwloc=near",
        title: "Mapa de " + (model.site.name || "Jardinarium")
      })
    ]);
  }

  function bindHome() {
    var banner = homeRoot.querySelector("[data-banner]");
    if (banner && !banner.dataset.bound) {
      banner.dataset.bound = "1";
      var slides = Array.prototype.slice.call(banner.querySelectorAll(".bg-slide"));
      var count = banner.querySelector("[data-banner-count]");
      var play = banner.querySelector("[data-banner-toggle]");
      var playing = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      var bannerVisible = false;
      var bannerIndex = 0;
      function changeBanner(step) {
        if (!slides.length) return;
        slides[bannerIndex].hidden = true;
        bannerIndex = (bannerIndex + step + slides.length) % slides.length;
        slides[bannerIndex].hidden = false;
        count.textContent = (bannerIndex + 1) + " / " + slides.length;
      }
      Array.prototype.forEach.call(banner.querySelectorAll("[data-banner-step]"), function (control) {
        control.addEventListener("click", function () { changeBanner(Number(control.getAttribute("data-banner-step"))); });
      });
      function updatePlayButton() {
        play.textContent = playing ? "Ⅱ" : "▶";
        play.setAttribute("aria-label", playing ? "Pausar campañas" : "Reproducir campañas");
      }
      if (play) {
        play.addEventListener("click", function () {
          playing = !playing;
          updatePlayButton();
        });
        updatePlayButton();
      }
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          bannerVisible = entries[0].isIntersecting;
        }).observe(banner);
      } else {
        bannerVisible = true;
      }
      window.setInterval(function () {
        if (playing && bannerVisible && !document.hidden && !banner.matches(":hover, :focus-within")) changeBanner(1);
      }, 5500);
    }

    var featured = homeRoot.querySelector("[data-scroll-carousel]");
    if (featured && !featured.dataset.bound) {
      featured.dataset.bound = "1";
      var track = featured.querySelector(".bg-featured-track");
      var previous = featured.querySelector('[data-scroll-step="-1"]');
      var next = featured.querySelector('[data-scroll-step="1"]');
      function syncFeaturedButtons() {
        previous.disabled = track.scrollLeft <= 2;
        next.disabled = Math.ceil(track.scrollLeft + track.clientWidth) >= track.scrollWidth - 2;
      }
      [previous, next].forEach(function (control) {
        control.addEventListener("click", function () {
          track.scrollBy({ left: Number(control.getAttribute("data-scroll-step")) * track.clientWidth, behavior: "auto" });
        });
      });
      track.addEventListener("scroll", syncFeaturedButtons, { passive: true });
      if ("ResizeObserver" in window) new ResizeObserver(syncFeaturedButtons).observe(track);
      syncFeaturedButtons();
    }

    var tutorial = homeRoot.querySelector("[data-video]");
    if (tutorial && !tutorial.dataset.bound) {
      tutorial.dataset.bound = "1";
      tutorial.addEventListener("click", function () {
        var id = tutorial.getAttribute("data-video") || "";
        if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;
        var video = document.createElement("iframe");
        video.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1";
        video.title = "Vídeo tutorial de Jardinarium";
        video.allow = "autoplay; encrypted-media; picture-in-picture";
        video.allowFullscreen = true;
        tutorial.replaceWith(video);
        video.focus();
      });
    }

    var categoryToggle = homeRoot.querySelector("[data-category-toggle]");
    var categoryMore = document.getElementById("categorias-resto");
    if (categoryToggle && categoryMore && !categoryToggle.dataset.bound) {
      categoryToggle.dataset.bound = "1";
      categoryToggle.addEventListener("click", function () {
        var expanded = categoryToggle.getAttribute("aria-expanded") !== "true";
        var opening = expanded && categoryMore.hidden;
        if (!expanded && document.activeElement !== categoryToggle) categoryToggle.focus({ preventScroll: true });
        categoryMore.hidden = !expanded;
        categoryToggle.setAttribute("aria-expanded", String(expanded));
        categoryToggle.textContent = expanded ? "Ver menos" : "Ver todas las categorías";
        var target = opening ? categoryMore.querySelector("a") : categoryToggle;
        if (target) {
          if (opening) target.focus({ preventScroll: true });
          target.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
      });
    }
  }

  function renderSearch(term) {
    var q = normalize(term);
    var hits = model.items.filter(function (item) {
      if (!item || item.slug === "inicio") return false;
      if (item.reserved && (!isGroupProfile() || item.slug === "mapa-del-sitio")) return false;
      var blob = normalize([item.title, item.summary].concat(item.body).join(" "));
      return blob.indexOf(q) !== -1;
    }).slice(0, 24);
    showPage(el("div", { class: "wrap" }, [
      breadcrumbs([{ slug: "inicio", label: "Inicio" }, { label: "Búsqueda" }]),
      el("h1", { class: "page-heading", text: "Resultados para «" + term + "»" }),
      hits.length
        ? cardGrid(hits)
        : el("p", { text: isGroupProfile()
          ? "No hay coincidencias en las páginas de esta propuesta."
          : "No hay coincidencias en las páginas locales del centro." })
    ]));
    document.title = "Búsqueda · " + model.site.name;
  }


  function contactFacts() {
    var hours = textList(model.site.hours);
    var phoneHref = safeTel(model.site.phone);
    var mailHref = safeMail(model.site.email);
    var box = el("div", {}, [
      model.site.address ? el("p", { text: model.site.address }) : null,
      model.site.phone ? el("p", {}, [
        phoneHref
          ? el("a", { class: "cg-quiet-link", href: phoneHref, text: model.site.phone })
          : document.createTextNode(model.site.phone)
      ]) : null,
      model.site.email ? el("p", {}, [
        mailHref
          ? el("a", { class: "cg-quiet-link", href: mailHref, text: model.site.email })
          : document.createTextNode(model.site.email)
      ]) : null
    ]);
    if (hours.length) {
      var list = el("ul");
      hours.forEach(function (line) { list.append(el("li", { text: line })); });
      box.append(el("p", { text: "Horario" }), list);
    }
    return box;
  }

  function renderIdeas() {
    var page = findItem("ver-ideas");
    var ideas = itemsOf("idea");
    var activities = itemsOf("activity");
    var categories = ideaCategories();
    var extra = document.createDocumentFragment();
    if (categories.length) {
      extra.append(el("section", { class: "section" }, [
        sectionHeading("Categorías para inspirarte", ""),
        cardGrid(categories)
      ]));
    }
    if (ideas.length) {
      extra.append(el("section", { class: "section" }, [
        sectionHeading("Ideas", ""),
        cardGrid(ideas)
      ]));
    }
    if (activities.length) {
      extra.append(el("section", { class: "section section-soft" }, [
        sectionHeading("Actividades", ""),
        cardGrid(activities)
      ]));
    }
    if (!ideas.length && !activities.length && !categories.length && !page.body.length) {
      extra.append(el("p", { text: "Todavía no hay ideas publicadas en los datos locales." }));
    }
    showPage(renderDetail(page, {
      crumbs: [{ slug: "inicio", label: "Inicio" }, { label: page.title }],
      intro: page.summary ? "" : "Una selección local de ideas y actividades del centro.",
      extra: extra
    }));
    document.title = page.title + " · " + model.site.name;
  }

  function renderChoose() {
    var page = findItem("como-elegir");
    var categories = itemsOf("category");
    var extra = categories.length
      ? el("section", { class: "section" }, [
          sectionHeading("Empieza por una categoría", isGroupProfile()
            ? "La central define el surtido. En el centro asociado contrastas luz, riego y espacio."
            : "Compara luz, riego y espacio antes de elegir la planta o el mueble."),
          cardGrid(categories)
        ])
      : el("p", { text: "Cuando haya categorías en los datos, aparecerán aquí como guía." });
    if (!page.body.length) {
      page = Object.assign({}, page, {
        body: [
          "Mira primero dónde vivirá la planta: interior, terraza, jardín o un rincón con poca luz.",
          "Después cruza el tiempo de cuidado que puedes dedicar con el tipo de riego y el tamaño que acepta el espacio.",
          "Si buscas un regalo o un mueble, revisa medidas, material y si el centro ofrece transporte o instalación."
        ]
      });
    }
    showPage(renderDetail(page, {
      crumbs: [{ slug: "inicio", label: "Inicio" }, { label: page.title }],
      extra: extra
    }));
    document.title = page.title + " · " + model.site.name;
  }

  function faqCountText(count, topicLabel) {
    if (!count) return "Ninguna pregunta coincide.";
    var text = count === 1 ? "1 pregunta" : count + " preguntas";
    return topicLabel ? text + " en " + topicLabel : text;
  }

  function bindFaqExplorer(root) {
    var form = root.querySelector(".cg-faq-search");
    var input = root.querySelector("[data-faq-search]");
    var buttons = root.querySelectorAll("[data-faq-filter]");
    var items = root.querySelectorAll(".cg-faq-item");
    var groups = root.querySelectorAll("[data-faq-group]");
    var count = root.querySelector("[data-faq-count]");
    var empty = root.querySelector("[data-faq-empty]");
    var reset = root.querySelector("[data-faq-reset]");
    var topic = "todas";

    function topicLabel() {
      if (topic === "todas") return "";
      var current = root.querySelector('[data-faq-filter="' + topic + '"]');
      return current ? current.textContent.trim() : "";
    }

    function apply() {
      var query = normalize(input.value);
      var visible = 0;
      Array.prototype.forEach.call(items, function (item) {
        var topicOk = topic === "todas" || item.getAttribute("data-faq-topic") === topic;
        var text = item.getAttribute("data-faq-text") || "";
        var show = topicOk && (!query || text.indexOf(query) !== -1);
        item.hidden = !show;
        if (show) visible += 1;
      });
      Array.prototype.forEach.call(groups, function (group) {
        group.hidden = !group.querySelector(".cg-faq-item:not([hidden])");
      });
      count.textContent = faqCountText(visible, topicLabel());
      empty.hidden = visible !== 0;
    }

    input.addEventListener("input", apply);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      apply();
    });
    Array.prototype.forEach.call(buttons, function (button) {
      button.addEventListener("click", function () {
        topic = button.getAttribute("data-faq-filter") || "todas";
        Array.prototype.forEach.call(buttons, function (other) {
          other.setAttribute("aria-pressed", other === button ? "true" : "false");
        });
        apply();
      });
    });
    reset.addEventListener("click", function () {
      input.value = "";
      topic = "todas";
      Array.prototype.forEach.call(buttons, function (button) {
        button.setAttribute("aria-pressed", button.getAttribute("data-faq-filter") === "todas" ? "true" : "false");
      });
      apply();
      input.focus();
    });
    apply();
  }

  function renderFaqGroups(entries) {
    var buckets = FAQ_TOPICS.map(function (topic) {
      return { topic: topic, entries: [] };
    });
    var extra = [];
    entries.forEach(function (entry) {
      var id = faqTopicId(entry);
      var bucket = null;
      buckets.some(function (item) {
        if (item.topic.id !== id) return false;
        bucket = item;
        return true;
      });
      if (bucket) bucket.entries.push(entry);
      else extra.push(entry);
    });
    if (extra.length) {
      buckets.push({ topic: { id: "otras", label: "Otras preguntas" }, entries: extra });
    }
    var wrap = el("div", { id: "cg-faq-groups", class: "cg-faq-groups" });
    buckets.forEach(function (bucket) {
      if (!bucket.entries.length) return;
      wrap.append(el("section", {
        class: "cg-faq-group",
        "data-faq-group": bucket.topic.id,
        "aria-labelledby": "cg-faq-topic-" + bucket.topic.id
      }, [
        el("header", { class: "cg-faq-group-intro" }, [
          el("h2", { id: "cg-faq-topic-" + bucket.topic.id, text: bucket.topic.label }),
          bucket.topic.intro ? el("p", { text: bucket.topic.intro }) : null
        ]),
        el("div", { class: "cg-faq-list" }, bucket.entries.map(renderFaqItem))
      ]));
    });
    return wrap;
  }

  function renderFaqExplorer() {
    if (!model.faq.length) {
      return el("div", { class: "bg-wrap cg-faq-explorer" }, [
        el("p", { text: "No hay preguntas en los datos locales." })
      ]);
    }
    var topics = el("div", { class: "cg-faq-topics", role: "group", "aria-label": "Temas" }, [
      el("button", { type: "button", "data-faq-filter": "todas", "aria-pressed": "true", text: "Todas" })
    ].concat(FAQ_TOPICS.map(function (topic) {
      return el("button", {
        type: "button",
        "data-faq-filter": topic.id,
        "aria-pressed": "false",
        text: topic.label
      });
    })));
    var explorer = el("section", { id: "cg-faq-explorer", class: "cg-faq-explorer" }, [
      el("div", { class: "bg-wrap" }, [
        el("div", { class: "cg-faq-tools" }, [
          el("form", { class: "cg-faq-search", role: "search" }, [
            el("label", { for: "cg-faq-search", text: "Buscar en las preguntas" }),
            el("input", {
              id: "cg-faq-search",
              type: "search",
              "data-faq-search": "",
              "aria-controls": "cg-faq-groups",
              "aria-describedby": "cg-faq-count",
              autocomplete: "off"
            })
          ]),
          topics
        ]),
        el("p", {
          id: "cg-faq-count",
          class: "cg-faq-count",
          role: "status",
          "aria-live": "polite",
          "aria-atomic": "true",
          "data-faq-count": ""
        }),
        renderFaqGroups(model.faq),
        el("div", { class: "cg-faq-empty", "data-faq-empty": "", hidden: true }, [
          el("p", { text: "Ninguna pregunta coincide. Prueba con otras palabras o restablece los filtros." }),
          el("button", { type: "button", "data-faq-reset": "", text: "Restablecer" })
        ])
      ])
    ]);
    bindFaqExplorer(explorer);
    return explorer;
  }

  function renderFaq() {
    var page = findItem("preguntas-frecuentes");
    var contact = findItem("contacto");
    var copy = el("div", { class: "cg-faq-intro-copy" }, [
      el("h1", { id: "cg-faq-title", text: page.title }),
      page.summary ? el("p", { class: "cg-faq-lead", text: page.summary }) : null
    ]);
    paragraphs((page.body || []).filter(function (line) {
      return normalize(line).indexOf("esta misma pagina") === -1;
    })).forEach(function (paragraph) {
      copy.append(paragraph);
    });
    var actions = el("div", { class: "cg-faq-intro-actions" });
    if (model.faq.length) {
      actions.append(el("a", { class: "bg-button", href: "#cg-faq-search", text: "Ver las preguntas" }));
    }
    if (contact) actions.append(linkTo("contacto", "cg-faq-text-button", "Contacto"));
    var cta = contact ? el("section", { class: "cg-faq-cta", "aria-labelledby": "cg-faq-cta-title" }, [
      el("div", { class: "bg-wrap cg-faq-cta-inner" }, [
        el("div", {}, [
          el("h2", { id: "cg-faq-cta-title", text: contact.title }),
          contact.summary ? el("p", { text: contact.summary }) : null
        ]),
        linkTo("contacto", "bg-button", "Ir a contacto")
      ])
    ]) : null;
    showPage(el("div", { class: "cg-faq-page" }, [
      el("div", { class: "bg-wrap cg-faq-crumb" }, [
        breadcrumbs([{ slug: "inicio", label: "Inicio" }, { label: page.title }])
      ]),
      el("section", { class: "cg-faq-intro", "aria-labelledby": "cg-faq-title" }, [
        el("div", { class: "bg-wrap cg-faq-intro-grid" }, [
          copy,
          actions
        ])
      ]),
      renderFaqExplorer(),
      cta
    ]));
    document.title = page.title + " · " + model.site.name;
  }

  function contactBodyLine(page, needle) {
    var found = "";
    (page && page.body || []).some(function (line) {
      if (normalize(line).indexOf(needle) === -1) return false;
      found = line;
      return true;
    });
    return found;
  }

  function quietAnchor(href, text, extra) {
    var options = extra || {};
    options.class = options.class ? options.class + " cg-quiet-link" : "cg-quiet-link";
    options.href = href;
    options.text = text;
    return el("a", options);
  }

  function renderGroupContact(page) {
    var guidance = contactBodyLine(page, "centros asociados");
    var note = contactBodyLine(page, "formulario")
      || "Esta comprobación se queda en la página. No envía el mensaje.";
    var opening = el("div", { class: "cg-contact-opening-copy" }, [
      el("p", { text: page.summary || "Cuéntanos tu consulta y la preparamos en tres pasos." })
    ]);
    if (guidance && guidance !== page.summary) opening.append(el("p", { text: guidance }));
    opening.append(el("div", { class: "cg-contact-opening-links" }, [
      el("a", { class: "bg-button", href: "#cg-escribenos", text: "Escríbenos" }),
      el("a", { class: "cg-contact-ghost", href: "#cg-ubicacion", text: "Ver ubicación" })
    ]));
    return el("div", { class: "cg-contact-page" }, [
      el("section", { class: "cg-contact-mast", "aria-labelledby": "cg-contact-title" }, [
        el("div", { class: "bg-wrap" }, [
          el("div", { class: "cg-contact-crumb" }, [
            breadcrumbs([{ slug: "inicio", label: "Inicio" }, { label: page.title }])
          ]),
          el("div", { class: "cg-contact-opening" }, [
            el("h1", { id: "cg-contact-title", text: "Hablemos de tu consulta" }),
            opening
          ])
        ])
      ]),
      el("section", { class: "cg-contact-band" }, [
        el("div", { class: "bg-wrap cg-contact-layout", id: "cg-escribenos" }, [
          buildGroupContactWizard(note),
          renderGroupContactAside()
        ])
      ]),
      renderGroupContactLocation()
    ]);
  }

  function renderGroupContactAside() {
    var phoneHref = safeTel(model.site.phone);
    var mailHref = safeMail(model.site.email);
    var links = el("div", { class: "cg-contact-actions" });
    if (model.site.phone) {
      links.append(phoneHref
        ? quietAnchor(phoneHref, model.site.phone)
        : el("p", { text: model.site.phone }));
    }
    if (model.site.email) {
      links.append(mailHref
        ? quietAnchor(mailHref, model.site.email)
        : el("p", { text: model.site.email }));
    }
    links.append(el("a", { class: "cg-quiet-link", href: "#cg-ubicacion", text: "Ver ubicación" }));
    var address = el("address");
    addressLines().forEach(function (line, index) {
      if (index) address.append(el("br"));
      address.append(document.createTextNode(line));
    });
    var hours = textList(model.site.hours);
    var hourList = hours.length ? el("ul", { class: "cg-contact-hours" }) : null;
    hours.forEach(function (line) {
      hourList.append(el("li", { text: line }));
    });
    var usefulSpecs = [
      ["nuestros-centros-de-jardineria", "Centros asociados"],
      ["unete-a-nuestro-grupo", "Únete al grupo"],
      ["tienda", "Catálogo"],
      ["preguntas-frecuentes", "Preguntas frecuentes"]
    ];
    var usefulLinks = el("div", { class: "cg-contact-actions" });
    usefulSpecs.forEach(function (spec) {
      if (!findItem(spec[0])) return;
      usefulLinks.append(linkTo(spec[0], "cg-quiet-link", spec[1]));
    });
    var useful = usefulLinks.childNodes.length
      ? el("nav", { class: "cg-contact-useful", "aria-label": "Enlaces útiles" }, [
          el("h3", { text: "Enlaces útiles" }),
          usefulLinks
        ])
      : null;
    return el("aside", { class: "cg-contact-side", "aria-label": "Datos de contacto" }, [
      el("h2", { text: model.site.name || "Grupo Jardinarium" }),
      address.childNodes.length ? address : null,
      hours.length ? el("p", { class: "cg-contact-hours-label", text: "Horario" }) : null,
      hourList,
      links,
      useful
    ]);
  }

  function renderGroupContactLocation() {
    var query = model.site.address || model.site.name || "Grupo Jardinarium";
    var maps = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query);
    return el("section", {
      class: "cg-contact-location",
      id: "cg-ubicacion",
      "aria-labelledby": "cg-contact-location-title"
    }, [
      el("div", { class: "bg-wrap" }, [
        el("div", { class: "cg-contact-location-head" }, [
          el("div", {}, [
            el("h2", { id: "cg-contact-location-title", text: "Dónde está la central" }),
            model.site.address ? el("p", { text: model.site.address }) : null
          ]),
          el("a", {
            class: "bg-button",
            href: maps,
            target: "_blank",
            rel: "noopener noreferrer",
            text: "Cómo llegar"
          })
        ]),
        el("div", { class: "cg-contact-map" }, [
          el("iframe", {
            loading: "lazy",
            src: "https://maps.google.com/maps?q=" + encodeURIComponent(query) + "&t=m&z=14&output=embed&iwloc=near",
            title: "Mapa de " + (model.site.name || "Grupo Jardinarium")
          })
        ])
      ])
    ]);
  }

  function groupContactStepErrors(values, step) {
    var result = validateContact({
      nombre: values.nombre,
      email: values.email,
      telefono: values.telefono,
      mensaje: values.mensaje,
      privacidad: values.privacidad
    });
    var errors = result.errors;
    if (!values.tema) errors.tema = "Elige el tema de la consulta.";
    var keep = step === 0
      ? ["tema", "mensaje"]
      : step === 1
        ? ["nombre", "email", "telefono", "privacidad"]
        : ["tema", "mensaje", "nombre", "email", "telefono", "privacidad"];
    var scoped = {};
    keep.forEach(function (key) {
      if (errors[key]) scoped[key] = errors[key];
    });
    return scoped;
  }

  function buildGroupContactWizard(note) {
    var stepNames = ["Tu consulta", "Tus datos", "Revisar"];
    var progressText = el("p", { id: "cg-contact-progress", class: "cg-sr", "aria-live": "polite" });
    var indicators = stepNames.map(function (label, index) {
      return el("li", {}, [
        el("span", { "aria-hidden": "true", text: String(index + 1) }),
        document.createTextNode(label)
      ]);
    });
    var topicInputs = [];
    var topicGrid = el("div", { class: "cg-contact-topics" });
    GROUP_CONTACT_TOPICS.forEach(function (topic, index) {
      var input = el("input", {
        type: "radio",
        name: "tema",
        value: topic.value,
        required: index === 0
      });
      topicInputs.push(input);
      topicGrid.append(el("label", {}, [input, el("span", { text: topic.label })]));
    });
    var topicError = fieldError("cg-error-tema");
    var topicLegend = el("legend", { id: "cg-contact-legend", tabindex: "-1", text: "¿Sobre qué es tu consulta?" });
    var topicSet = el("fieldset", { class: "cg-contact-topic-set" }, [topicLegend, topicGrid, topicError]);
    var mensaje = el("textarea", {
      id: "cg-contact-mensaje",
      name: "mensaje",
      required: true,
      rows: "5",
      maxlength: "2000"
    });
    var mensajeError = fieldError("cg-error-mensaje");
    var nombre = el("input", { id: "cg-contact-nombre", name: "nombre", autocomplete: "name", required: true, maxlength: "120" });
    var email = el("input", { id: "cg-contact-email", name: "email", type: "email", autocomplete: "email", required: true, maxlength: "160" });
    var telefono = el("input", { id: "cg-contact-telefono", name: "telefono", type: "tel", autocomplete: "tel", maxlength: "20" });
    var privacidad = el("input", { id: "cg-contact-privacidad", name: "privacidad", type: "checkbox", required: true });
    var nombreError = fieldError("cg-error-nombre");
    var emailError = fieldError("cg-error-email");
    var telefonoError = fieldError("cg-error-telefono");
    var privacidadError = fieldError("cg-error-privacidad");
    var privacyPage = findItem("politica-de-privacidad");
    var privacyLabel = el("label", { for: "cg-contact-privacidad" }, [
      document.createTextNode("He leído la ")
    ]);
    privacyLabel.append(privacyPage
      ? linkTo(privacyPage.slug, null, "política de privacidad")
      : document.createTextNode("política de privacidad"));
    privacyLabel.append(document.createTextNode(" y acepto usarla solo en esta comprobación local."));
    var dataTitle = el("h3", { id: "cg-contact-data-title", tabindex: "-1", text: "Tus datos" });
    var reviewTitle = el("h3", { id: "cg-contact-review-title", tabindex: "-1", text: "Revisa tu consulta" });
    var reviewTopic = el("dd");
    var reviewMessage = el("p", { class: "cg-contact-review-message" });
    var reviewName = el("dd");
    var reviewEmail = el("dd");
    var reviewPhone = el("dd");
    var review = el("div", { class: "cg-contact-review" }, [
      el("dl", {}, [
        el("div", {}, [el("dt", { text: "Tema" }), reviewTopic]),
        el("div", {}, [el("dt", { text: "Nombre" }), reviewName]),
        el("div", {}, [el("dt", { text: "Correo" }), reviewEmail]),
        el("div", {}, [el("dt", { text: "Teléfono" }), reviewPhone])
      ]),
      reviewMessage
    ]);
    var stepPanels = [
      el("div", { "data-contact-step": "0" }, [
        topicSet,
        el("div", { class: "cg-contact-field" }, [
          el("label", { for: "cg-contact-mensaje", text: "Mensaje" }),
          mensaje,
          mensajeError
        ])
      ]),
      el("div", { "data-contact-step": "1", hidden: true }, [
        dataTitle,
        el("div", { class: "cg-contact-fields" }, [
          el("div", { class: "cg-contact-field" }, [
            el("label", { for: "cg-contact-nombre", text: "Nombre" }),
            nombre,
            nombreError
          ]),
          el("div", { class: "cg-contact-field" }, [
            el("label", { for: "cg-contact-email", text: "Correo electrónico" }),
            email,
            emailError
          ])
        ]),
        el("div", { class: "cg-contact-field" }, [
          el("label", { for: "cg-contact-telefono" }, [
            document.createTextNode("Teléfono "),
            el("small", { text: "(opcional)" })
          ]),
          telefono,
          telefonoError
        ]),
        el("div", { class: "cg-contact-consent" }, [privacidad, privacyLabel]),
        privacidadError
      ]),
      el("div", { "data-contact-step": "2", hidden: true }, [
        reviewTitle,
        review,
        el("p", { class: "cg-contact-review-note", text: "Al comprobar, el mensaje se queda en esta página. No se envía a ningún servidor ni se abre el correo." })
      ])
    ];
    var back = el("button", { class: "cg-contact-back", type: "button", text: "Atrás", hidden: true });
    var next = el("button", { class: "bg-button", type: "submit", text: "Continuar" });
    var form = el("form", {
      class: "cg-contact-wizard",
      method: "post",
      action: "",
      novalidate: true,
      "aria-labelledby": "cg-contact-write"
    }, [
      progressText,
      el("ol", { class: "cg-contact-steps", "aria-label": "Pasos de la consulta" }, indicators),
      stepPanels[0],
      stepPanels[1],
      stepPanels[2],
      el("div", { class: "cg-contact-actions-row" }, [back, next])
    ]);
    var doneTitle = el("h3", { tabindex: "-1", text: "Comprobación local completada" });
    var done = el("div", { class: "cg-contact-done", tabindex: "-1", hidden: true }, [
      doneTitle,
      el("p", { text: "Los datos son válidos. El mensaje se queda en esta página: no se envía a ningún servidor y no se abre el correo." }),
      el("button", { type: "button", class: "cg-contact-back", text: "Volver a la revisión" })
    ]);
    var controls = {
      tema: { error: topicError, radios: topicInputs, group: topicSet },
      mensaje: { error: mensajeError, control: mensaje },
      nombre: { error: nombreError, control: nombre },
      email: { error: emailError, control: email },
      telefono: { error: telefonoError, control: telefono },
      privacidad: { error: privacidadError, control: privacidad }
    };
    var step = 0;

    function selectedTopicLabel() {
      var chosen = topicInputs.filter(function (input) { return input.checked; })[0];
      if (!chosen) return "";
      var label = chosen.closest("label");
      return label ? label.textContent.replace(/\s+/g, " ").trim() : chosen.value;
    }

    function snapshot() {
      var chosen = topicInputs.filter(function (input) { return input.checked; })[0];
      return {
        tema: chosen ? chosen.value : "",
        nombre: nombre.value,
        email: email.value,
        telefono: telefono.value,
        mensaje: mensaje.value,
        privacidad: privacidad.checked
      };
    }

    function paintErrors(errors) {
      var first = null;
      Object.keys(controls).forEach(function (key) {
        var spec = controls[key];
        var message = errors[key] || "";
        spec.error.textContent = message;
        if (spec.radios) {
          spec.radios.forEach(function (radio) {
            radio.setAttribute("aria-invalid", message ? "true" : "false");
            if (message) radio.setAttribute("aria-describedby", spec.error.id);
            else radio.removeAttribute("aria-describedby");
          });
          if (message && !first) first = spec.radios[0];
          return;
        }
        spec.control.setAttribute("aria-invalid", message ? "true" : "false");
        if (message) spec.control.setAttribute("aria-describedby", spec.error.id);
        else spec.control.removeAttribute("aria-describedby");
        if (message && !first) first = spec.control;
      });
      return first;
    }

    function fillReview() {
      reviewTopic.textContent = selectedTopicLabel();
      reviewName.textContent = nombre.value.trim();
      reviewEmail.textContent = email.value.trim();
      reviewPhone.textContent = telefono.value.trim() || "No indicado";
      reviewMessage.textContent = mensaje.value.trim();
    }

    function showStep(index, moveFocus) {
      step = index;
      paintErrors({});
      stepPanels.forEach(function (panel, panelIndex) {
        panel.hidden = panelIndex !== step;
      });
      indicators.forEach(function (indicator, indicatorIndex) {
        indicator.classList.toggle("is-done", indicatorIndex < step);
        if (indicatorIndex === step) indicator.setAttribute("aria-current", "step");
        else indicator.removeAttribute("aria-current");
      });
      back.hidden = step === 0;
      next.textContent = ["Continuar", "Revisar", "Comprobar mensaje"][step];
      if (step === 2) fillReview();
      if (!moveFocus) return;
      progressText.textContent = "Paso " + (step + 1) + " de 3: " + stepNames[step];
      var heading = stepPanels[step].querySelector("[tabindex='-1']");
      if (heading) heading.focus();
    }

    function fail(errors) {
      var earliest = errors.tema || errors.mensaje ? 0 : 1;
      if (step !== earliest && step === 2) showStep(earliest, false);
      var field = paintErrors(errors);
      progressText.textContent = "Revisa los campos marcados. No se ha enviado nada.";
      if (field) field.focus();
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var errors = groupContactStepErrors(snapshot(), step);
      if (Object.keys(errors).length) {
        fail(errors);
        return;
      }
      if (step < 2) {
        showStep(step + 1, true);
        return;
      }
      form.hidden = true;
      done.hidden = false;
      doneTitle.focus();
    });
    back.addEventListener("click", function () {
      if (step > 0) showStep(step - 1, true);
    });
    done.querySelector("button").addEventListener("click", function () {
      done.hidden = true;
      form.hidden = false;
      showStep(2, true);
    });
    showStep(0, false);
    return el("div", { class: "cg-contact-panel" }, [
      el("h2", { id: "cg-contact-write", text: "Envíanos tu consulta" }),
      el("p", { class: "cg-contact-lead", text: note }),
      form,
      done
    ]);
  }

  function renderContact() {
    var page = findItem("contacto");
    if (isGroupProfile()) {
      showPage(renderGroupContact(page));
      document.title = page.title + " · " + model.site.name;
      return;
    }
    var form = buildContactForm();
    showPage(el("div", { class: "wrap" }, [
      breadcrumbs([{ slug: "inicio", label: "Inicio" }, { label: page.title }]),
      el("h1", { class: "page-heading", text: page.title }),
      page.summary ? el("p", { text: page.summary }) : null
    ].concat(paragraphs(page.body)).concat([
      el("div", { class: "contact-layout" }, [
        contactFacts(),
        form
      ])
    ])));
    document.title = page.title + " · " + model.site.name;
  }

  function fieldError(id) {
    return el("p", { id: id, class: "field-error", role: "alert" });
  }

  function buildContactForm() {
    var status = el("p", { id: "contact-status", role: "status" });
    var nombre = el("input", { id: "contact-nombre", name: "nombre", autocomplete: "name", required: true });
    var email = el("input", { id: "contact-email", name: "email", type: "email", autocomplete: "email", required: true });
    var telefono = el("input", { id: "contact-telefono", name: "telefono", type: "tel", autocomplete: "tel" });
    var mensaje = el("textarea", { id: "contact-mensaje", name: "mensaje", required: true, rows: "6" });
    var privacidad = el("input", { id: "contact-privacidad", name: "privacidad", type: "checkbox", required: true });
    var errors = {
      nombre: fieldError("error-nombre"),
      email: fieldError("error-email"),
      telefono: fieldError("error-telefono"),
      mensaje: fieldError("error-mensaje"),
      privacidad: fieldError("error-privacidad")
    };
    var legal = findItemByKind("legal");
    var privacyLabel = el("label", {}, [
      privacidad,
      document.createTextNode(" He revisado la información de privacidad y acepto usarla solo en este formulario local.")
    ]);
    if (legal) privacyLabel.append(document.createTextNode(" "), linkTo(legal.slug, null, legal.title));

    var form = el("form", { class: "contact-form", novalidate: true }, [
      status,
      el("label", { for: "contact-nombre", text: "Nombre" }),
      nombre,
      errors.nombre,
      el("label", { for: "contact-email", text: "Correo electrónico" }),
      email,
      errors.email,
      el("label", { for: "contact-telefono", text: "Teléfono (opcional)" }),
      telefono,
      errors.telefono,
      el("label", { for: "contact-mensaje", text: "Mensaje" }),
      mensaje,
      errors.mensaje,
      privacyLabel,
      errors.privacidad,
      el("button", { class: "button", type: "submit", text: "Comprobar mensaje" })
    ]);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var result = validateContact({
        nombre: nombre.value,
        email: email.value,
        telefono: telefono.value,
        mensaje: mensaje.value,
        privacidad: privacidad.checked
      });
      Object.keys(errors).forEach(function (key) {
        errors[key].textContent = result.errors[key] || "";
      });
      nombre.setAttribute("aria-invalid", result.errors.nombre ? "true" : "false");
      email.setAttribute("aria-invalid", result.errors.email ? "true" : "false");
      telefono.setAttribute("aria-invalid", result.errors.telefono ? "true" : "false");
      mensaje.setAttribute("aria-invalid", result.errors.mensaje ? "true" : "false");
      privacidad.setAttribute("aria-invalid", result.errors.privacidad ? "true" : "false");
      if (!result.ok) {
        status.textContent = "Revisa los campos marcados. No se ha enviado nada.";
        var first = form.querySelector("[aria-invalid='true']");
        if (first) first.focus();
        return;
      }
      status.textContent = "Los datos son válidos. El mensaje se queda en esta página y no se envía a ningún servidor.";
    });
    return form;
  }

  function validateContact(values) {
    var errors = {};
    var nombre = values.nombre.trim();
    var email = values.email.trim();
    var telefono = values.telefono.trim();
    var mensaje = values.mensaje.trim();
    if (nombre.length < 2 || /[\u0000-\u001f]/.test(nombre)) errors.nombre = "Escribe un nombre de al menos 2 caracteres.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Escribe un correo electrónico válido.";
    var digits = telefono.replace(/\D/g, "");
    if (telefono && (!/^[+0-9()\s.-]{6,20}$/.test(telefono) || digits.length < 9)) {
      errors.telefono = "Si indicas un teléfono, usa al menos 9 dígitos.";
    }
    if (mensaje.length < 10) errors.mensaje = "El mensaje necesita al menos 10 caracteres.";
    if (mensaje.length > 2000) errors.mensaje = "El mensaje supera los 2000 caracteres.";
    if (!values.privacidad) errors.privacidad = "Marca la casilla para completar la comprobación local.";
    return { ok: Object.keys(errors).length === 0, errors: errors };
  }

  function findItemByKind(kind) {
    return itemsOf(kind)[0] || null;
  }

  function renderMap() {
    var page = findItem("mapa-del-sitio");
    var groups = [
      {
        title: "Páginas de la propuesta",
        items: [{ slug: "inicio", title: "Inicio" }].concat(RESERVED.filter(function (slug) {
          return slug !== "inicio";
        }).map(function (slug) {
          return findItem(slug) || { slug: slug, title: reservedTitle(slug) };
        }))
      }
    ];
    ["category", "product", "service", "activity", "blog", "idea", "institutional", "legal", "utility", "other"].forEach(function (kind) {
      var entries = itemsOf(kind).filter(function (item) { return item.slug !== "inicio"; });
      if (!entries.length) return;
      groups.push({ title: KIND_LABELS[kind], items: entries });
    });
    var grid = el("div", { class: "map-grid" }, groups.map(function (group) {
      return el("section", {}, [
        el("h2", { text: group.title }),
        el("ul", {}, group.items.map(function (item) {
          return el("li", {}, [linkTo(item.slug, null, item.title)]);
        }))
      ]);
    }));
    showPage(el("div", { class: "wrap" }, [
      breadcrumbs([{ slug: "inicio", label: "Inicio" }, { label: page.title }]),
      el("h1", { class: "page-heading", text: page.title }),
      el("p", { text: "Todas las rutas locales conocidas, agrupadas por tipo de contenido." }),
      grid
    ]));
    document.title = page.title + " · " + model.site.name;
  }

  function renderMissing(slug) {
    showPage(el("div", { class: "wrap" }, [
      el("h1", { class: "page-heading", text: "Página no encontrada" }),
      el("p", { text: slug
        ? "No hay ninguna ruta local con el identificador «" + slug + "»."
        : "La dirección no corresponde a ninguna página de esta propuesta." }),
      el("p", {}, [linkTo("inicio", "button", "Volver al inicio"), document.createTextNode(" "), linkTo("mapa-del-sitio", "button button-secondary", "Ver el mapa del sitio")])
    ]));
    document.title = "Página no encontrada · " + (model ? model.site.name : "Jardinarium Garden Cornellà");
  }

  function renderItem(item) {
    showPage(renderDetail(item));
    document.title = item.title + " · " + model.site.name;
  }

  function renderProposal(slug) {
    var query = readQuery();
    var field = document.getElementById("cg-search");
    if (field) field.value = query;
    if (query) {
      renderSearch(query);
      return;
    }
    if (!slug || !knownSlugs.has(slug)) {
      renderMissing(slug);
      return;
    }
    if (slug === "inicio") return renderHome();
    if (slug === "ver-ideas") return renderIdeas();
    if (slug === "como-elegir") return renderChoose();
    if (slug === "preguntas-frecuentes") return renderFaq();
    if (slug === "contacto") return renderContact();
    if (slug === "mapa-del-sitio") return renderMap();
    var item = findItem(slug);
    if (!item || item.reserved) {
      renderMissing(slug);
      return;
    }
    if (slug === "blog") return renderBlog(item);
    if (item.kind === "blog" && isGroupProfile()) return renderBlogArticle(item);
    if (slug === "tienda" || slug === "productos-destacados") return renderShop(item);
    renderItem(item);
  }

  function renderBlog(item) {
    if (isGroupProfile()) return renderGroupBlog(item);
    var posts = blogPosts();
    var extra = posts.length
      ? el("section", { class: "section" }, [
          sectionHeading("Artículos", ""),
          cardGrid(posts)
        ])
      : null;
    showPage(renderDetail(item, { extra: extra }));
    document.title = item.title + " · " + model.site.name;
  }

  function blogCard(item) {
    var topic = blogTopicById(blogTopicId(item));
    var link = linkTo(item.slug, "cg-blog-more", "Leer artículo");
    if (link.tagName === "A") link.setAttribute("aria-label", "Leer el artículo: " + item.title);
    return el("article", { class: "cg-blog-card" }, [
      el("div", { class: "cg-blog-card-media" }, [
        el("img", {
          alt: "",
          decoding: "async",
          loading: "lazy",
          src: item.image || fallbackImage()
        })
      ]),
      el("div", { class: "cg-blog-card-body" }, [
        topic ? el("p", { class: "cg-blog-kicker", text: topic.label }) : null,
        el("h2", { text: item.title }),
        blogExcerpt(item) ? el("p", { text: blogExcerpt(item) }) : null,
        link
      ])
    ]);
  }

  function blogBand(title, text, slug, label) {
    return el("aside", { class: "cg-blog-mid" }, [
      el("div", { class: "cg-blog-mid-copy" }, [
        el("h2", { text: title }),
        el("p", { text: text }),
        linkTo(slug, "button", label)
      ]),
      el("div", { class: "cg-blog-mid-media", "aria-hidden": "true" }, [
        imageEl("assets/hero-centro.webp", null, "")
      ])
    ]);
  }

  function blogSidebar(topic, posts, recommendations) {
    var categories = BLOG_TOPICS.map(function (entry) {
      var count = posts.filter(function (post) { return blogTopicId(post) === entry.id; }).length;
      if (!count) return null;
      var attrs = { href: blogListHref(entry.id, 1) };
      if (topic && entry.id === topic.id) attrs["aria-current"] = "true";
      return el("li", {}, [
        el("a", attrs, [
          el("span", { text: entry.label }),
          el("span", { class: "cg-blog-topic-count", text: String(count) })
        ])
      ]);
    });
    return el("aside", { class: "cg-blog-article-topic", "aria-label": "Más del blog" }, [
      el("nav", { "aria-labelledby": "cg-blog-topics-title" }, [
        el("h2", { id: "cg-blog-topics-title", text: "Categorías" }),
        el("ul", { class: "cg-blog-topic-list" }, categories)
      ]),
      recommendations.length ? el("section", { class: "cg-blog-sidebar-reading", "aria-labelledby": "cg-blog-reading-title" }, [
        el("h2", { id: "cg-blog-reading-title", text: "Te puede interesar" }),
        el("ul", { class: "cg-blog-sidebar-posts" }, recommendations.map(function (post) {
          var link = linkTo(post.slug, null, post.title);
          if (post.image) {
            var image = imageEl(post.image, null, "");
            image.loading = "lazy";
            link.prepend(image);
          }
          return el("li", {}, [link]);
        }))
      ]) : null
    ]);
  }

  function renderBlogArticle(item) {
    var topic = blogTopicById(blogTopicId(item));
    var excerpt = blogExcerpt(item);
    var posts = blogPosts();
    var otherPosts = posts.filter(function (post) { return post.slug !== item.slug; });
    var topicId = blogTopicId(item);
    var suggestions = otherPosts.filter(function (post) { return blogTopicId(post) === topicId; })
      .concat(otherPosts.filter(function (post) { return blogTopicId(post) !== topicId; }));
    var recommendations = suggestions.slice(0, 2);
    var related = suggestions.slice(2, 5);
    var source = item.source && !isBrokenArticle(item.slug)
      ? el("a", {
          class: "button button-secondary",
          href: item.source,
          target: "_blank",
          rel: "noopener noreferrer",
          text: "Ver en la web oficial"
        })
      : null;
    showPage(el("div", { class: "bg-wrap cg-blog-article-page" }, [
      breadcrumbs(crumbsFor(item)),
      el("article", { class: "cg-blog-article" }, [
        el("header", { class: "cg-blog-article-header" }, [
          el("h1", { text: item.title }),
          excerpt ? el("p", { class: "cg-blog-article-lead", text: excerpt }) : null
        ]),
        el("div", { class: "cg-blog-article-layout" }, [
          el("div", { class: "cg-blog-article-main" }, [
            item.image ? el("div", { class: "cg-blog-article-media" }, [
              el("img", { src: item.image, alt: "", decoding: "async", fetchpriority: "high" })
            ]) : null,
            el("div", { class: "cg-blog-article-copy" }, paragraphs(item.body).concat(source))
          ]),
          blogSidebar(topic, posts, recommendations)
        ])
      ]),
      related.length ? el("section", { class: "cg-blog-related", "aria-labelledby": "cg-blog-related-title" }, [
        el("header", { class: "cg-blog-related-header" }, [
          el("h2", { id: "cg-blog-related-title", text: "Sigue leyendo" }),
          linkTo("blog", "button button-secondary", "Ver todos los artículos")
        ]),
        el("div", { class: "cg-blog-grid" }, related.map(blogCard))
      ]) : null
    ]));
    document.title = item.title + " · " + model.site.name;
  }

  function renderGroupBlog(item) {
    var query = readBlogQuery();
    var posts = blogPosts();
    var tema = query.tema;
    var filtered = tema ? posts.filter(function (entry) { return blogTopicId(entry) === tema; }) : posts;
    var pages = Math.max(1, Math.ceil(filtered.length / BLOG_PAGE_SIZE) || 1);
    var page = Math.min(query.page, pages);
    var slice = filtered.slice((page - 1) * BLOG_PAGE_SIZE, page * BLOG_PAGE_SIZE);
    var head = slice.slice(0, 3);
    var tail = slice.slice(3);
    var topic = blogTopicById(tema);
    var canonical = blogListHref(tema, page);
    if (window.location.search !== canonical) history.replaceState(null, "", canonical);

    var filters = el("nav", { class: "cg-blog-topics", "aria-label": "Temas del blog" }, [
      (function () {
        var all = el("a", {
          href: blogListHref("", 1),
          text: "Todas (" + posts.length + ")"
        });
        if (!tema) all.setAttribute("aria-current", "true");
        return all;
      }())
    ]);
    BLOG_TOPICS.forEach(function (entry) {
      var count = posts.filter(function (post) { return blogTopicId(post) === entry.id; }).length;
      if (!count && entry.id === "grupo") return;
      if (!count) return;
      var link = el("a", {
        href: blogListHref(entry.id, 1),
        text: entry.label + " (" + count + ")"
      });
      if (entry.id === tema) link.setAttribute("aria-current", "true");
      filters.append(link);
    });

    var noun = filtered.length === 1 ? "artículo" : "artículos";
    var status = el("p", {
      class: "cg-blog-status",
      id: "cg-blog-results",
      tabindex: "-1",
      text: topic
        ? filtered.length + " " + noun + " en " + topic.label + "."
        : filtered.length + " " + noun + "."
    });

    var stack = el("div", { class: "cg-blog-stack" });
    if (!slice.length) {
      stack.append(el("div", { class: "cg-blog-empty" }, [
        el("p", { text: tema
          ? "No hay artículos en este tema."
          : "Todavía no hay artículos en el blog." }),
        tema ? el("p", {}, [el("a", { href: blogListHref("", 1), text: "Ver todos los artículos" })]) : null
      ]));
    } else {
      stack.append(el("div", { class: "cg-blog-grid" }, head.map(blogCard)));
      if (tail.length) {
        stack.append(blogBand(
          tema === "grupo" ? "Escribe a la oficina del grupo" : "Del consejo al jardín",
          tema === "grupo"
            ? "Para la marca, la red o incorporar un centro, te atiende la oficina de Sant Cugat."
            : "La planta, el riego y el material se eligen en un centro del grupo, con la pieza delante.",
          tema === "grupo" ? "contacto" : "nuestros-centros-de-jardineria",
          tema === "grupo" ? "Contactar con la oficina" : "Buscar un centro"
        ));
        stack.append(el("div", { class: "cg-blog-grid" }, tail.map(blogCard)));
      }
    }

    var pagination = null;
    if (filtered.length > BLOG_PAGE_SIZE) {
      var links = [];
      if (page > 1) {
        links.push(el("a", { href: blogListHref(tema, page - 1), rel: "prev", text: "Anterior" }));
      }
      for (var n = 1; n <= pages; n++) {
        var number = el("a", {
          href: blogListHref(tema, n),
          text: String(n),
          "aria-label": "Página " + n
        });
        if (n === page) number.setAttribute("aria-current", "page");
        links.push(number);
      }
      if (page < pages) {
        links.push(el("a", { href: blogListHref(tema, page + 1), rel: "next", text: "Siguiente" }));
      }
      pagination = el("nav", { class: "cg-blog-pages", "aria-label": "Páginas del blog" }, links);
    }

    var bannerCopy = el("div", { class: "cg-blog-banner-copy" }, [
      breadcrumbs([{ slug: "inicio", label: "Inicio" }, { label: item.title }]),
      el("p", { class: "cg-blog-kicker", text: "Blog" }),
      el("h1", { id: "cg-blog-title", text: item.title }),
      item.summary ? el("p", { text: item.summary }) : null
    ]);
    var banner = el("header", { class: "cg-blog-banner" }, [
      bannerCopy,
      el("div", { class: "cg-blog-banner-media" }, [
        el("img", {
          alt: "Jardín con sombrilla, tumbona y macetas entre palmeras",
          decoding: "async",
          fetchpriority: "high",
          src: "assets/blog-sombra.webp"
        })
      ])
    ]);

    showPage(el("div", { class: "cg-blog-page" }, [
      banner,
      el("div", { class: "bg-wrap cg-blog-body" }, [filters, status, stack, pagination]),
      el("aside", { class: "cg-blog-end" }, [
        el("div", { class: "bg-wrap cg-blog-end-inner" }, [
          el("div", {}, [
            el("h2", { text: "Pasa a verlo en un centro" }),
            el("p", { text: "La planta, el riego y el material están en un centro del grupo. Si tu mensaje es para la oficina de Sant Cugat, usa el contacto." })
          ]),
          el("div", { class: "cg-blog-end-actions" }, [
            linkTo("nuestros-centros-de-jardineria", "button", "Ver centros"),
            linkTo("contacto", "button button-secondary", "Escribir a la oficina")
          ])
        ])
      ])
    ]));
    var heading = topic ? topic.label + " · " + item.title : item.title;
    if (page > 1) heading += " · página " + page;
    document.title = heading + " · " + model.site.name;
  }

  function renderShop(item) {
    var featured = FEATURED_PRODUCTS.map(findItem).filter(Boolean);
    var products = item.slug === "productos-destacados" && featured.length ? featured : productoItems();
    var extra = products.length
      ? el("section", { class: "section" }, [
          sectionHeading(item.slug === "tienda" ? "Productos" : "Destacados", ""),
          cardGrid(products)
        ])
      : null;
    showPage(renderDetail(item, { extra: extra }));
    document.title = item.title + " · " + model.site.name;
  }

  function fillOriginalChooser(currentSlug) {
    clear(originalPage);
    var pages = [];
    var seen = {};
    function add(slug, title) {
      if (!slug || seen[slug]) return;
      seen[slug] = true;
      pages.push({ slug: slug, title: title || humanize(slug) });
    }
    if (officialUrlFor("inicio") || currentSlug === "inicio") add("inicio", "Inicio");
    model.items.forEach(function (item) {
      if (item.slug === "inicio") return;
      if (!item.source && item.slug !== currentSlug) return;
      add(item.slug, item.title);
    });
    if (currentSlug && knownSlugs.has(currentSlug)) {
      var current = findItem(currentSlug);
      add(currentSlug, current ? current.title : (currentSlug === "inicio" ? "Inicio" : reservedTitle(currentSlug)));
    }
    if (!pages.length) {
      originalPage.append(el("option", { value: "", text: "Sin páginas oficiales" }));
      originalPage.disabled = true;
      return;
    }
    originalPage.disabled = false;
    pages.forEach(function (page) {
      originalPage.append(el("option", { value: page.slug, text: page.title }));
    });
  }

  function selectOriginalValue(slug) {
    if (!slug) return false;
    var options = originalPage.options;
    for (var i = 0; i < options.length; i++) {
      if (options[i].value === slug) {
        originalPage.value = slug;
        return true;
      }
    }
    return false;
  }

  function renderOriginal(slug) {
    fillOriginalChooser(slug);
    var requestedKnown = !!(slug && knownSlugs.has(slug));
    var broken = requestedKnown && isBrokenArticle(slug);
    var fresh = requestedKnown && isNewSection(slug);
    var direct = requestedKnown && !broken ? officialUrlFor(slug) : "";
    var fallbackSlug = broken ? "blog" : officialSlugFor(requestedKnown ? slug : "inicio");
    var fallbackUrl = broken ? blogIndexUrl() : (fallbackSlug ? officialUrlFor(fallbackSlug) : "");
    var url = direct || fallbackUrl;
    var titleItem = requestedKnown ? findItem(slug) : null;
    if (url) {
      var frameUrl = originalHomeFrame(url) || url;
      if (originalFrame.src !== frameUrl) originalFrame.src = frameUrl;
      originalFrame.title = broken
        ? "Blog oficial de " + model.site.name
        : "Página oficial: " + ((titleItem && titleItem.title) || model.site.name);
    } else if (originalFrame.hasAttribute("src")) {
      originalFrame.removeAttribute("src");
      originalFrame.title = "Página oficial no disponible";
    }
    setOfficialLink(originalOfficial, broken ? blogIndexUrl() : url, broken ? "Abrir el blog oficial" : "Abrir la página oficial");
    if (broken) {
      originalNote.textContent = "La fuente del artículo no está disponible. Mostramos el blog oficial del centro.";
    } else if (!url) {
      originalNote.textContent = "No hay un enlace público seguro en los datos. El recuadro oficial no se carga.";
    } else if (fresh || (!direct && requestedKnown)) {
      originalNote.textContent = "Esta sección forma parte de la nueva propuesta. Mostramos la página oficial relacionada.";
    } else if (!requestedKnown) {
      originalNote.textContent = "La ruta pedida no existe. Mostramos la página oficial de respaldo.";
    } else {
      originalNote.textContent = originalHomeFrame(url)
        ? "El recuadro muestra una copia local de la portada original."
        : "El recuadro carga la página oficial.";
    }
    if (!selectOriginalValue(requestedKnown ? slug : "")) selectOriginalValue(fallbackSlug);
    document.title = "Original · " + model.site.name;
  }

  function fillLockup(anchor) {
    clear(anchor);
    anchor.classList.add("jg-lockup");
    anchor.append(
      el("span", { class: "jg-lockup-words" }, [
        el("span", { class: "jg-lockup-name", text: "JARDINARIUM" }),
        el("span", { class: "jg-lockup-sub", text: "Grupo Jardinarium" })
      ]),
      el("span", { class: "jg-lockup-rule", "aria-hidden": "true" }),
      el("img", {
        class: "jg-lockup-mark",
        alt: "",
        width: "153",
        height: "153",
        decoding: "async",
        src: "assets/emblem-jardinarium.png"
      })
    );
  }

  function renderBrand() {
    brand.href = routeHref("inicio", "proposal");
    brand.removeAttribute("aria-label");
    if (isGroupProfile()) {
      fillLockup(brand);
    } else {
      clear(brand);
      brand.classList.remove("jg-lockup");
      brand.setAttribute("aria-label", model.site.name);
      if (model.site.logo) {
        var logo = imageEl(model.site.logo, null, model.site.name);
        if (logo) brand.append(logo);
      }
      if (!brand.childNodes.length) brand.textContent = model.site.name;
    }

    clear(siteSearch);
    var searchForm = el("form", { class: "e-search-form", method: "get", action: routeHref("inicio", "proposal"), role: "search" }, [
      el("label", { class: "e-search-label", for: "cg-search" }, [
        el("span", { class: "cg-sr", text: "Buscar" })
      ]),
      el("div", { class: "e-search-input-wrapper" }, [
        el("input", {
          class: "e-search-input",
          id: "cg-search",
          name: "q",
          type: "search",
          placeholder: isGroupProfile() ? "Busca servicios, centros y catálogo" : "Busca plantas, productos y consejos",
          autocomplete: "off"
        })
      ])
    ]);
    var submit = el("button", { class: "e-search-submit", type: "submit", "aria-label": "Buscar" });
    submit.append(searchIcon());
    searchForm.append(submit);
    siteSearch.append(searchForm);

    var phones = phoneList();
    var club = knownSlugs.has("register") ? "register" : (knownSlugs.has("account") ? "account" : "");
    var masthead = brand.closest(".bg-header");
    var intranet = safeHttpUrl("https://www.jardinarium.com/gestion/admin/index/");
    if (masthead) masthead.classList.toggle("cg-corp", isGroupProfile());
    clear(headActions);
    clear(headContact);
    clear(headMeta);
    if (isGroupProfile()) {
      headActions.setAttribute("aria-label", "Accesos del grupo");
      var strokeIcon = function (commands) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("focusable", "false");
        commands.forEach(function (d) {
          var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("d", d);
          path.setAttribute("fill", "none");
          path.setAttribute("stroke", "currentColor");
          path.setAttribute("stroke-width", "1.7");
          path.setAttribute("stroke-linecap", "round");
          path.setAttribute("stroke-linejoin", "round");
          svg.append(path);
        });
        return svg;
      };
      var contactLink = linkTo("contacto", "cg-util", "");
      contactLink.append(strokeIcon(["M4 7h16v10.5H4z", "M4 7.6 12 13.2 20 7.6"]));
      contactLink.append(el("span", { text: "Contacto" }));
      headActions.append(contactLink);
      if (phones[0]) {
        var phoneLink = el("a", {
          class: "cg-util cg-phone",
          href: phones[0].href,
          "aria-label": "Llamar al " + phones[0].text
        });
        phoneLink.append(strokeIcon([
          "M8.2 3.8h1.8c.4 0 .8.3.9.7l.6 2.4a1 1 0 0 1-.5 1.1l-1.5.7a11.2 11.2 0 0 0 5 5l.7-1.5a1 1 0 0 1 1.1-.5l2.4.6c.4.1.7.5.7.9v1.8a1.8 1.8 0 0 1-1.9 1.8A14.6 14.6 0 0 1 6.4 5.7a1.8 1.8 0 0 1 1.8-1.9z"
        ]));
        phoneLink.append(el("span", { class: "cg-phone-text", text: phones[0].text }));
        headActions.append(phoneLink);
      }
      if (intranet) headActions.append(el("a", { class: "cg-util", href: intranet, text: "Intranet" }));
      if (knownSlugs.has("unete-a-nuestro-grupo")) {
        headActions.append(linkTo("unete-a-nuestro-grupo", "cg-join", "Únete al grupo"));
      }
    } else {
      headActions.removeAttribute("aria-label");
      if (club) headActions.append(linkTo(club, null, "Acceso al Club"));
      if (knownSlugs.has("carrito")) {
        var cart = el("a", {
          class: "cg-cart",
          href: routeHref("carrito", "proposal"),
          "aria-label": "Carrito"
        });
        cart.append(cartIcon());
        headActions.append(cart);
      }
      headContact.append(linkTo("contacto", null, "Contacto"));
      headContact.append(el("a", { href: homeHref("ubicacion"), text: "Dónde estamos" }));
      if (phones[0]) headContact.append(el("a", { href: phones[0].href, text: phones[0].text }));
      headMeta.append(el("a", {
        href: "https://admin.trustindex.io/api/googleReview?place-id=ChIJ_S91K0qZpBIRRwnBIEM5-ec",
        text: "★ Reseñas"
      }));
      if (intranet) headMeta.append(el("a", { href: intranet, text: "Intranet" }));
    }
  }

  function menuAnchor(item) {
    var icon = iconEl(item.slug);
    var anchor = linkTo(item.slug, null, icon ? "" : item.title);
    if (!icon || anchor.tagName !== "A") return anchor;
    anchor.append(icon);
    anchor.append(document.createTextNode(item.title));
    return anchor;
  }

  function dropdownList(entries, withIcons) {
    return el("ul", {}, entries.map(function (item) {
      return el("li", {}, [withIcons ? menuAnchor(item) : linkTo(item.slug, null, item.title)]);
    }));
  }

  function menuParent(label, id, panel) {
    var button = el("button", {
      type: "button",
      class: "bg-menu-trigger",
      "aria-controls": id,
      "aria-expanded": "false",
      text: label
    });
    panel.id = id;
    panel.hidden = true;
    panel.classList.add("bg-dropdown");
    return el("li", { class: "bg-menu-parent" }, [button, panel]);
  }

  function renderMenu() {
    clear(siteMenu);
    var categories = menuCategories();
    var services = orderedServices();
    if (categories.length || services.length) {
      var columns = [];
      if (categories.length) {
        columns.push(el("div", {}, [
          el("p", { class: "bg-menu-label", text: isGroupProfile() ? "Del catálogo" : "Categorías" }),
          dropdownList(categories, true)
        ]));
      }
      if (services.length) {
        columns.push(el("div", {}, [
          el("p", { class: "bg-menu-label", text: isGroupProfile() ? "De la central" : "Servicios" }),
          dropdownList(services, true)
        ]));
      }
      var panel = el("div", { class: columns.length > 1 ? "bg-mega cg-split" : "bg-mega" }, columns);
      siteMenu.append(menuParent("Productos y Servicios", "bg-products-menu", panel));
    }
    [
      ["videos-tutoriales", "Vídeos tutoriales"],
      ["blog", "Blog"]
    ].forEach(function (pair) {
      if (!findItem(pair[0])) return;
      siteMenu.append(el("li", {}, [linkTo(pair[0], null, pair[1])]));
    });
    if (isGroupProfile()) {
      if (knownSlugs.has("ver-ideas")) {
        siteMenu.append(el("li", {}, [linkTo("ver-ideas", null, "Ver ideas")]));
      }
      var catalog = [
        { slug: "tienda", title: "Ver catálogo" },
        { slug: "plantas-de-exterior", title: "Plantas de exterior" },
        { slug: "plantas-de-interior", title: "Plantas de interior" },
        { slug: "herramientas-y-maquinaria", title: "Herramientas" },
        { slug: "productos-destacados", title: "Productos destacados" }
      ].filter(function (item) { return knownSlugs.has(item.slug); });
      if (catalog.length) {
        siteMenu.append(menuParent("Catálogo", "bg-shop-menu", el("div", {}, [dropdownList(catalog, false)])));
      }
      if (knownSlugs.has("nuestros-centros-de-jardineria")) {
        siteMenu.append(el("li", {}, [linkTo("nuestros-centros-de-jardineria", null, "Centros asociados")]));
      }
      var about = [
        { slug: "como-elegir", title: "Cómo elegir" },
        { slug: "preguntas-frecuentes", title: "Preguntas frecuentes" },
        { slug: "unete-a-nuestro-grupo", title: "Únete al grupo" },
        { slug: "contacto", title: "Contacto" }
      ].filter(function (item) { return knownSlugs.has(item.slug); });
      if (about.length) {
        siteMenu.append(menuParent("Jardinarium", "bg-group-menu", el("div", {}, [dropdownList(about, false)])));
      }
    } else {
      var shop = [
        { slug: "tienda", title: "Ver catálogo" },
        { slug: "plantas-de-exterior", title: "Plantas de exterior" },
        { slug: "plantas-de-interior", title: "Plantas de interior" },
        { slug: "herramientas-y-maquinaria", title: "Herramientas" },
        { slug: "productos-destacados", title: "Productos destacados" }
      ].filter(function (item) { return knownSlugs.has(item.slug); });
      if (shop.length) {
        siteMenu.append(menuParent("Tienda", "bg-shop-menu", el("div", {}, [dropdownList(shop, false)])));
      }
      if (findItem("talleres-y-actividades")) siteMenu.append(el("li", {}, [linkTo("talleres-y-actividades", null, "Actividades")]));
      siteMenu.append(el("li", {}, [linkTo("preguntas-frecuentes", null, "Preguntas frecuentes")]));
      if (findItem("jardinarium")) siteMenu.append(el("li", {}, [linkTo("jardinarium", null, "Jardinarium")]));
    }
    markCurrent(readRoute().slug);
    if (!menuReady) {
      bindMenu();
      menuReady = true;
    }
  }

  function bindMenu() {
    var compactMenu = window.matchMedia("(max-width: 700px)");
    var hoverMenu = window.matchMedia("(hover: hover) and (pointer: fine)");
    var triggers = Array.prototype.slice.call(siteNav.querySelectorAll(".bg-menu-trigger"));
    var activeTrigger = null;
    var pinned = false;

    function showDropdown(trigger, keepOpen) {
      activeTrigger = trigger;
      pinned = !!keepOpen;
      triggers.forEach(function (control) {
        var panel = document.getElementById(control.getAttribute("aria-controls"));
        var open = control === trigger && !!panel;
        control.setAttribute("aria-expanded", String(open));
        if (!panel) return;
        panel.hidden = !open;
        if (!open) return;
        var room = window.innerHeight - control.getBoundingClientRect().bottom - 12;
        panel.style.setProperty("--dropdown-room", Math.max(130, room) + "px");
        if (!panel.classList.contains("bg-mega") && !compactMenu.matches) {
          panel.style.left = "";
          panel.style.right = "";
          if (panel.getBoundingClientRect().right > window.innerWidth - 8) {
            panel.style.left = "auto";
            panel.style.right = "0";
          }
        }
      });
    }

    function showMobileMenu(open) {
      mobileToggle.setAttribute("aria-expanded", String(open));
      siteMenu.classList.toggle("bg-open", open);
      if (!open) showDropdown(null);
    }

    mobileToggle.addEventListener("click", function () {
      showMobileMenu(!siteMenu.classList.contains("bg-open"));
    });
    if (compactMenu.addEventListener) compactMenu.addEventListener("change", function () { showMobileMenu(false); });
    triggers.forEach(function (trigger) {
      var item = trigger.closest("li");
      var panel = document.getElementById(trigger.getAttribute("aria-controls"));
      item.addEventListener("pointerenter", function () {
        if (hoverMenu.matches && !compactMenu.matches) showDropdown(trigger);
      });
      item.addEventListener("pointerleave", function () {
        if (activeTrigger === trigger && !pinned && panel && !panel.contains(document.activeElement)) showDropdown(null);
      });
      trigger.addEventListener("click", function () {
        var close = activeTrigger === trigger && (pinned || compactMenu.matches);
        showDropdown(close ? null : trigger, !close);
      });
      trigger.addEventListener("keydown", function (event) {
        if (event.key !== "ArrowDown" || !panel) return;
        event.preventDefault();
        showDropdown(trigger, true);
        var link = panel.querySelector("a");
        if (link) link.focus();
      });
    });
    Array.prototype.forEach.call(siteMenu.querySelectorAll(":scope > li:not(.bg-menu-parent)"), function (item) {
      item.addEventListener("pointerenter", function () {
        if (hoverMenu.matches && !compactMenu.matches) showDropdown(null);
      });
    });
    siteNav.addEventListener("focusout", function (event) {
      if (!siteNav.contains(event.relatedTarget)) showMobileMenu(false);
    });
    document.addEventListener("click", function (event) {
      if (!siteNav.contains(event.target) || event.target.closest(".bg-nav a")) showMobileMenu(false);
    }, true);
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      if (activeTrigger) {
        var trigger = activeTrigger;
        showDropdown(null);
        trigger.focus();
      } else if (siteMenu.classList.contains("bg-open")) {
        showMobileMenu(false);
        mobileToggle.focus();
      }
    });
  }

  function markCurrent(slug) {
    Array.prototype.forEach.call(siteMenu.querySelectorAll("a"), function (anchor) {
      var href = anchor.getAttribute("href") || "";
      var current = href === routeHref(slug, "proposal");
      if (current) anchor.setAttribute("aria-current", "page");
      else anchor.removeAttribute("aria-current");
    });
  }

  function footerItems(slugs) {
    return slugs.map(function (slug) {
      var item = findItem(slug);
      if (!item) return null;
      return el("li", {}, [linkTo(slug, null, item.title)]);
    }).filter(Boolean);
  }

  function renderFooter() {
    clear(footer);
    var address = el("p");
    addressLines().forEach(function (line, index) {
      if (index) address.append(el("br"));
      address.append(document.createTextNode(line));
    });
    var brandLink = isGroupProfile()
      ? el("a", { class: "jg-lockup", href: routeHref("inicio", "proposal") })
      : el("a", { href: routeHref("inicio", "proposal") }, model.site.logo
        ? [el("img", { alt: model.site.name, loading: "lazy", src: model.site.logo })]
        : [document.createTextNode(model.site.name)]);
    if (isGroupProfile()) fillLockup(brandLink);
    var brandCol = el("div", { class: "bg-footer-brand" }, [
      brandLink,
      address.childNodes.length ? address : null,
      el("a", { href: homeHref("ubicacion"), text: "Dónde estamos" })
    ]);
    var catalog = [
      el("li", {}, [el("a", { href: homeHref("newsletter"), text: "Suscríbete a nuestro newsletter" })])
    ];
    if (isGroupProfile()) {
      ["tienda", "productos-destacados", "blog", "videos-tutoriales"].forEach(function (slug) {
        var item = findItem(slug);
        if (item) catalog.push(el("li", {}, [linkTo(slug, null, item.title)]));
      });
    } else {
      if (findItem("talleres-y-actividades")) {
        catalog.push(el("li", {}, [linkTo("talleres-y-actividades", null, findItem("talleres-y-actividades").title)]));
      }
      catalog.push(el("li", {}, [linkTo("preguntas-frecuentes", null, "Preguntas frecuentes")]));
      catalog.push(el("li", {}, [linkTo("contacto", null, "Contacto")]));
      catalog.push(el("li", {}, [linkTo("mapa-del-sitio", null, "Mapa del sitio")]));
    }
    var intranet = safeHttpUrl("https://www.jardinarium.com/gestion/admin/index/");
    if (intranet) catalog.push(el("li", {}, [el("a", { href: intranet, text: "Intranet" })]));
    if (model.site.source) {
      catalog.push(el("li", {}, [el("a", { href: model.site.source, target: "_blank", rel: "noopener noreferrer", text: "Web oficial" })]));
    }
    var middle = isGroupProfile()
      ? [
          el("div", {}, [el("h2", { text: "Información" }), el("ul", {}, footerItems([
            "ver-ideas",
            "como-elegir",
            "preguntas-frecuentes",
            "contacto",
            "mapa-del-sitio",
            "politica-de-privacidad",
            "politica-de-cookies",
            "aviso-legal",
            "declaracion-de-accesibilidad"
          ]))]),
          el("div", {}, [el("h2", { text: "Sobre Grupo Jardinarium" }), el("ul", {}, footerItems(GROUP_LINKS))])
        ]
      : [
          el("div", {}, [el("h2", { text: model.site.name }), el("ul", {}, footerItems(CENTRE_LINKS))]),
          el("div", {}, [el("h2", { text: "Sobre Grupo Jardinarium" }), el("ul", {}, footerItems(GROUP_LINKS))])
        ];
    footer.append(el("div", { class: "bg-wrap bg-footer-inner", "data-section": "footer-enlaces" }, [
      brandCol
    ].concat(middle).concat([
      el("div", {}, [el("h2", { text: "Catálogos y novedades" }), el("ul", {}, catalog)])
    ])));
    var legal = el("div", {}, [
      el("p", { text: "Financiado por la Unión Europea · NextGenerationEU" }),
      el("p", {}, [linkTo("declaracion-de-accesibilidad", "cg-quiet-link", "Declaración de accesibilidad")]),
      el("p", { text: "© 2025 CENTRAL DE COMPRAS Y SERVICIOS JARDINARIUM S.L." })
    ]);
    footer.append(el("div", { class: "bg-footer-legal", "data-section": "footer-financiacion" }, [
      el("div", { class: "bg-wrap bg-footer-legal-inner" }, [
        el("div", { class: "bg-footer-badges" }, [
          el("img", {
            alt: "Plan de Recuperación, Transformación y Resiliencia",
            loading: "lazy",
            src: "../assets/images/LOGO-NEGATIVO-85290015.png"
          }),
          el("img", {
            alt: "Financiado por la Unión Europea · NextGenerationEU",
            loading: "lazy",
            src: "../assets/images/ES_Financiado_por_la_Union_Europea_RGB_WHITE_Outline-scaled-1-48422158.png"
          })
        ]),
        legal
      ])
    ]));
  }

  function renderError(message) {
    showPage(el("div", { class: "wrap" }, [
      el("h1", { class: "page-heading", text: "No se ha podido cargar la información" }),
      el("p", { text: message }),
      el("p", { text: "Puedes recargar la página cuando el archivo ./data/site.json esté disponible." })
    ]));
    clear(footer);
    footer.append(el("div", { class: "wrap" }, [
      el("p", { text: "Grupo Jardinarium" })
    ]));
    originalNote.textContent = message;
    setOfficialLink(originalOfficial, "", "Abrir la página oficial");
    if (publicLink) setOfficialLink(publicLink, "", "Web oficial");
    if (originalFrame.hasAttribute("src")) originalFrame.removeAttribute("src");
    document.title = "Error de carga · Grupo Jardinarium";
  }

  function renderRoute() {
    var route = readRoute();
    showView(route.vista);
    if (route.vista === "original") {
      useModel(centreModel);
      updateViewLinks(route.slug || "inicio");
      renderOriginal(route.slug);
      return;
    }
    useModel(proposalModel);
    updateViewLinks(route.slug || "inicio");
    renderProposal(route.slug);
    markCurrent(route.slug);
  }

  function boot(data) {
    centreModel = buildModel(data);
    var proposalInput = data && data.proposal && typeof data.proposal === "object" ? data.proposal : null;
    proposalModel = proposalInput ? buildModel(proposalInput) : centreModel;
    useModel(proposalModel);
    renderBrand();
    renderMenu();
    renderFooter();
    renderRoute();
  }

  if (originalPage) {
    originalPage.addEventListener("change", function () {
      var slug = safeSlug(originalPage.value);
      if (!slug || !knownSlugs.has(slug)) return;
      window.location.assign(routeHref(slug, "original"));
    });
  }

  function blogRectInView(node) {
    var rect = node.getBoundingClientRect();
    var height = window.innerHeight || document.documentElement.clientHeight;
    return rect.height > 0 && rect.top >= 0 && rect.bottom <= height;
  }

  function scrollBlogNode(node, block) {
    var rect = node.getBoundingClientRect();
    var height = window.innerHeight || document.documentElement.clientHeight;
    var top = window.scrollY + rect.top;
    var next = top - 12;
    if (block !== "start") {
      if (rect.top >= 0 && rect.bottom <= height) return;
      next = rect.top < 0 ? top - 12 : window.scrollY + (rect.bottom - height) + 12;
    }
    window.scrollTo({ left: 0, top: Math.max(0, next), behavior: "auto" });
  }

  function placeBlogFocus(intent) {
    var target = null;
    var block = "";
    if (intent === "filter") {
      var controls = document.querySelector("#proposal .cg-blog-topics");
      target = controls && controls.querySelector("[aria-current='true']");
      block = "nearest";
      if (target) target.focus({ preventScroll: true });
    } else if (intent === "page") {
      target = document.getElementById("cg-blog-results");
      block = "start";
      if (target) target.focus({ preventScroll: true });
    }
    if (!target) return;
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        if (!target.isConnected) return;
        var node = block === "start" ? target : target.closest(".cg-blog-topics");
        if (!node) return;
        if (block !== "start" && blogRectInView(node)) return;
        scrollBlogNode(node, block);
      });
    });
  }

  document.addEventListener("click", function (event) {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var anchor = event.target && event.target.closest ? event.target.closest("a") : null;
    if (!anchor || anchor.target || !anchor.closest(".cg-blog-page")) return;
    var href = anchor.getAttribute("href") || "";
    if (href.charAt(0) !== "?") return;
    var params = new URLSearchParams(href.slice(1));
    if (params.get("pagina") !== "blog" || params.get("vista")) return;
    event.preventDefault();
    var intent = anchor.closest(".cg-blog-pages") ? "page" : "filter";
    if (window.location.search !== href) history.pushState(null, "", href);
    if (!centreModel || !proposalModel) return;
    renderRoute();
    placeBlogFocus(intent);
  });

  window.addEventListener("popstate", function () {
    if (!centreModel || !proposalModel) return;
    renderRoute();
  });

  fetch(new URL("./data/site.json", window.location.href).href, { credentials: "same-origin" })
    .then(function (response) {
      if (!response.ok) throw new Error("No se ha podido leer ./data/site.json (respuesta " + response.status + ").");
      return response.json();
    })
    .then(boot)
    .catch(function (error) {
      renderError(error && error.message ? error.message : "No se ha podido leer ./data/site.json.");
      showView(readRoute().vista);
    });
})();
