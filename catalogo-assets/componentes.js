const grupo = "/cornella/?pagina=";
const antiguo = "/cornella/?vista=original&pagina=";
const temaBerroa = "/assets/css/34597eb7f838030a8b8b85f8a7ec4a89-eb9c855d.css";
const grupoDeps = ["/cornella/index.html", "/cornella/style.css", "/css/site-refinements.css", "/cornella/app.js", "/cornella/data/site.json"];
const berroaDeps = ["/index.html", temaBerroa, "/css/wireframe.css", "/css/site-refinements.css", "/js/site-refinements.js", "/js/main.js"];
const berroaOriginalDeps = ["/web-actual.html", temaBerroa, "/css/wireframe.css", "/css/collect-actual.css", "/js/main.js"];
const collectDeps = ["/css/collect.css", "/js/collect.js", "/js/collect-data.js", "/js/collect-context.js"];
const block = (title, url, selector, source, extra = []) => ({ title, url, selector, source, extra });
const groupHome = (title, selector, source) => block(title, grupo + "inicio", selector, source);
const berroaHome = (title, selector) => block(title, "/", selector, "index.html");
const legacyHome = (title, selector, extra) => block(title, "/web-actual.html", selector, "web-actual.html", extra);
const groupPage = (title, page, selector, source) => block(title, grupo + page, selector, source);
const remote = (title, page) => block(title, antiguo + page, null, "cornella/app.js → renderOriginal");

export const editions = {
  "jardinarium-propuesta": {
    title: "Grupo Jardinarium · propuesta",
    styleUrl: grupo + "inicio",
    deps: grupoDeps,
    blocks: [
      groupHome("Barra de comparación", ".bg-notice", "cornella/index.html → .bg-notice"),
      groupHome("Cabecera, logo, búsqueda y accesos", ".bg-header-inner", "cornella/app.js → renderBrand"),
      groupHome("Navbar y menús desplegables", ".bg-nav", "cornella/app.js → renderMenu"),
      groupHome("Carrusel de inicio", "[data-banner]", "cornella/app.js → renderHero, bindHome"),
      groupHome("Presentación con foto a la derecha", '[data-section="presentacion"]', "cornella/app.js → renderIntro"),
      groupHome("Catálogo y tarjetas de categorías", "#productos-servicios", "cornella/app.js → renderCatalog, categoryCard"),
      groupHome("Tarjetas de servicios de la central", "#servicios-central", "cornella/app.js → centreServicesSection, centreServiceCard"),
      groupHome("Naturaleza e inspiración", "#inspiracion", "cornella/app.js → renderArticles"),
      groupHome("Productos destacados", "#destacados", "cornella/app.js → renderFeatured"),
      groupHome("Ideas, trucos y consejos", "#consejos", "cornella/app.js → renderTips"),
      groupHome("Preguntas frecuentes en la portada", ".cg-home-faq", "cornella/app.js → renderHomeFaq, renderFaqItem"),
      groupHome("Newsletter", "#newsletter", "cornella/app.js → renderNewsletter"),
      groupHome("Dónde estamos", "#ubicacion", "cornella/app.js → renderLocation"),
      groupHome("Pie de página", "#site-footer", "cornella/app.js → renderFooter"),
      groupHome("Financiación y sellos legales", '[data-section="footer-financiacion"]', "cornella/app.js → renderFooter"),
      groupPage("Página Ver ideas", "ver-ideas", "#page-root", "cornella/app.js → renderIdeas"),
      groupPage("Catálogo de productos", "tienda", "#page-root", "cornella/app.js → renderShop"),
      groupPage("Página de preguntas frecuentes", "preguntas-frecuentes", ".cg-faq-page", "cornella/app.js → renderFaq"),
      groupPage("Buscador, filtros y acordeones por tema", "preguntas-frecuentes", ".cg-faq-explorer", "cornella/app.js → renderFaqExplorer, renderFaqGroups, bindFaqExplorer"),
      groupPage("Página de contacto", "contacto", ".cg-contact-page", "cornella/app.js → renderGroupContact"),
      groupPage("Formulario de contacto por pasos", "contacto", "#cg-escribenos", "cornella/app.js → buildGroupContactWizard"),
      groupPage("Datos de contacto y mapa", "contacto", ".cg-contact-location", "cornella/app.js → renderGroupContactLocation"),
      groupPage("Blog, filtros, rejilla y paginación", "blog", ".cg-blog-page", "cornella/app.js → renderGroupBlog, blogCard"),
      groupPage("CTA dentro del blog", "blog", ".cg-blog-mid", "cornella/app.js → blogBand"),
      groupPage("Artículo y barra lateral", "ideas-cesped-despues-del-calor", ".cg-blog-article-page", "cornella/app.js → renderBlogArticle, blogSidebar")
    ]
  },
  "jardinarium-original": {
    title: "Jardinarium Garden · original enlazado",
    external: true,
    deps: ["/cornella/index.html", "/cornella/app.js", "/cornella/data/site.json"],
    blocks: [
      remote("Inicio, cabecera, menús y pie", "inicio"),
      remote("Productos y servicios", "productos-y-servicios"),
      remote("Plantas de exterior", "plantas-de-exterior"),
      remote("Blog oficial", "blog"),
      remote("Contacto y ubicación", "contacto")
    ]
  },
  "berroa-propuesta": {
    title: "Berroa Garden · propuesta",
    styleUrl: "/",
    deps: berroaDeps,
    blocks: [
      berroaHome("Barra de comparación", ".bg-notice"),
      berroaHome("Cabecera, buscador y carrito", ".bg-header-inner"),
      berroaHome("Navbar y menús desplegables", ".bg-nav"),
      berroaHome("Carrusel de inicio", "[data-banner]"),
      berroaHome("Presentación con foto", '[data-section="presentacion"]'),
      berroaHome("Catálogo y categorías", "#productos-servicios"),
      berroaHome("Tarjetas de servicios", ".bg-service-grid"),
      berroaHome("Naturaleza e inspiración", "#inspiracion"),
      berroaHome("Productos destacados", "#destacados"),
      berroaHome("Ideas, trucos y consejos", "#consejos"),
      berroaHome("Newsletter", "#newsletter"),
      berroaHome("Dónde estamos", "#ubicacion"),
      berroaHome("Pie de página y financiación", ".bg-footer"),
      block("Catálogo de temporada", "/?cc=temporada", "#cc-shop", "js/collect.js → renderCatalog", collectDeps),
      block("Ficha de planta, galería y cuidados", "/?cc=producto&producto=alegria", "#cc-shop", "js/collect.js → productDetail", collectDeps),
      block("Carrito", "/?cc=carrito", "#cc-shop", "js/collect.js → renderBasket", collectDeps),
      block("Formulario de recogida", "/?cc=recogida", "#cc-shop", "js/collect.js → renderCheckout", collectDeps),
      block("Tests de plantas · Herbaquizz", "/?tests=1", "#bg-herbaquizz", "herbaquizz/src y js/site-refinements.js", ["/css/herbaquizz.css", "/herbaquizz/build/app.css", "/herbaquizz/build/app.js"])
    ]
  },
  "berroa-original": {
    title: "Berroa Garden · original archivado",
    styleUrl: "/web-actual.html",
    deps: berroaOriginalDeps,
    blocks: [
      legacyHome("Barra de comparación", ".jr-view-switch"),
      legacyHome("Cabecera original", ".elementor-location-header"),
      legacyHome("Navbar y menú original", ".elementor-nav-menu--layout-horizontal"),
      legacyHome("Carrusel de inicio", "#banner-iframe", ["/frames/banner.html", "/reference/banner-original.html"]),
      legacyHome("Presentación y catálogo", '[data-id="f74d7f2"]'),
      legacyHome("Bloque archivado de naturaleza e inspiración", '[data-id="fd063c2"]'),
      legacyHome("Productos destacados", "#jard-embed", ["/frames/products.html", "/reference/products-original.html"]),
      legacyHome("Bloque archivado de ideas y consejos", '[data-id="89130dc"]'),
      legacyHome("Bloque archivado de newsletter", '[data-id="6d4ec9a"]'),
      legacyHome("Dónde estamos", '[data-id="a1d266a"]'),
      legacyHome("Pie de página", ".elementor-location-footer"),
      block("Captura completa de la home original", "/reference/home-original.html", "main", "reference/home-original.html"),
      block("Click & Collect · listado original", "/web-actual.html?cc=temporada", "main > .cc", "js/collect-actual.js", ["/js/collect-actual.js", "/js/collect-data.js"]),
      block("Click & Collect · ficha original", "/web-actual.html?cc=producto&producto=alegria", "main > .cc", "js/collect-actual.js", ["/js/collect-actual.js", "/js/collect-data.js"])
    ]
  }
};
