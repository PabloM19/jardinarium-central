#!/usr/bin/env python3
"""Exporta únicamente la home pública y sus dos fragmentos, sin ejecutar WordPress.

Uso opcional: python3 tools/capture_home.py (requiere beautifulsoup4).
No sigue enlaces a otras páginas ni envía formularios.
"""
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
from bs4 import BeautifulSoup, Comment
import hashlib
import json
import os
import re
import subprocess
import time

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / 'reference/assets.json'
ASSETS = {}
ERRORS = {}
CSS = {}
PAGES = [
    ('home', 'https://berroagarden.com/', 'index.html'),
    ('banner', 'https://jardinariumgarden.com/banner/', 'frames/banner.html'),
    ('products', 'https://jardinariumgarden.com/productos-destacados-y-consejos/', 'frames/products.html'),
]
URL_PATTERN = re.compile(r'url\(\s*([\'"]?)(.*?)\1\s*\)', re.I)


def get(url):
    for attempt in range(3):
        try:
            return subprocess.run(['curl', '--location', '--fail', '--silent', '--show-error', '--max-time', '35', url], check=True, capture_output=True).stdout
        except Exception:
            if attempt == 2:
                raise
            time.sleep(.4)


def asset_path(url):
    path = urlsplit(url).path
    ext = Path(path).suffix.lower()
    folder = 'css' if ext == '.css' else 'fonts' if ext in ['.woff', '.woff2', '.eot', '.ttf', '.otf'] else 'images'
    name = re.sub(r'[^\w.\-]', '-', unquote(Path(path).name)) or 'asset'
    return Path('assets') / folder / (Path(name).stem + '-' + hashlib.sha1(url.encode()).hexdigest()[:8] + ext)


def download(url):
    url = url.split('#')[0]
    if not url.startswith(('https://', 'http://')):
        return
    dest = asset_path(url)
    try:
        target = ROOT / dest
        if not target.exists() or dest.suffix == '.css':
            data = get(url)
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
        ASSETS[url] = dest.as_posix()
        if dest.suffix == '.css':
            CSS[url] = target.read_text(errors='replace')
    except Exception as exc:
        ERRORS[url] = str(exc)


def batch(urls):
    urls = set(urls) - set(ASSETS) - set(ERRORS)
    with ThreadPoolExecutor(max_workers=12) as executor:
        futures = [executor.submit(download, url) for url in urls]
        for future in as_completed(futures):
            future.result()
    print(f'Recursos guardados: {len(ASSETS)}; incidencias: {len(ERRORS)}', flush=True)


def relative(path, output):
    return os.path.relpath(path, Path(output).parent).replace(os.sep, '/')


def local_url(url, base, output):
    absolute = urljoin(base, url)
    plain = absolute.split('#')[0]
    if plain not in ASSETS and '%22images' in plain:
        # El CSS de Redsys contiene comillas codificadas en seis sprites de jQuery UI.
        # Son los mismos sprites ya incluidos por Ultimate Member.
        filename = unquote(plain).split('/')[-1].strip('"')
        match = next((local for remote, local in ASSETS.items() if urlsplit(remote).path.endswith('/' + filename)), None)
        if match:
            return relative(match, output)
    return relative(ASSETS[plain], output) + ('#' + absolute.split('#', 1)[1] if '#' in absolute else '') if plain in ASSETS else url


def css_urls(text, base):
    return [urljoin(base, value) for _, value in URL_PATTERN.findall(text) if not value.startswith(('data:', '#'))]


def rewrite_css(text, base, output):
    return URL_PATTERN.sub(lambda m: 'url("' + local_url(m[2], base, output) + '")', text)


def main():
    (ROOT / 'reference').mkdir(exist_ok=True)
    soups = []
    css_urls_list = []
    for name, url, output in PAGES:
        cached = Path('/tmp/berroa-' + ('original' if name == 'home' else name) + '.html')
        raw = cached.read_text() if cached.exists() else get(url).decode('utf-8')
        (ROOT / 'reference' / (name + '-original.html')).write_text(raw)
        # Compatibilidad de BeautifulSoup con HTMLParser de Python 3.14:
        # explicitar los elementos vacíos evita anidar el head dentro de meta.
        parseable = re.sub(r'<(meta|link|img|input|source|br|hr|wbr)\b([^>]*?)(?<!/)>', r'<\1\2/>', raw, flags=re.I)
        soup = BeautifulSoup(parseable, 'html.parser')
        # El contenido de los frames es un lienzo Elementor independiente.
        if name != 'home':
            main = soup.select_one('[data-elementor-type="wp-page"]')
            main.extract()
            soup.body.clear()
            soup.body.append(main)
        for tag in soup.select('script, noscript, base, link[rel="preconnect"], link[rel="dns-prefetch"], link[rel="preload"], link[rel="alternate"], link[rel="canonical"], link[rel="shortlink"]'):
            tag.decompose()
        for tag in soup.select('meta[property^="og:"], meta[name^="twitter:"]'):
            tag.decompose()
        for link in soup.select('link[rel="stylesheet"]'):
            css_urls_list.append(urljoin(url, link['href']))
        soup.title.string = 'Home - Berroa Garden' if name == 'home' else ('Banner Berroa Garden' if name == 'banner' else 'Productos y consejos - Berroa Garden')
        soup.head.append(soup.new_tag('meta', attrs={'name': 'robots', 'content': 'noindex, nofollow'}))
        soups.append((name, url, output, soup))
    batch(css_urls_list)
    pending = []
    for url, content in CSS.copy().items():
        pending.extend(css_urls(content, url))
    for name, url, output, soup in soups:
        for tag in soup.find_all(True):
            if tag.name in ['img', 'source', 'input', 'link']:
                for attr in ['src', 'data-src', 'href', 'poster']:
                    value = tag.get(attr, '')
                    if value and not value.startswith('data:'):
                        absolute = urljoin(url, value)
                        if re.search(r'\.(?:png|jpe?g|webp|gif|svg|ico|woff2?)(?:[?#]|$)', absolute, re.I):
                            pending.append(absolute)
                for attr in ['srcset', 'data-srcset']:
                    for candidate in tag.get(attr, '').split(','):
                        if candidate.strip():
                            pending.append(urljoin(url, candidate.strip().split()[0]))
            if tag.get('style'):
                pending.extend(css_urls(tag['style'], url))
            if tag.name == 'style':
                pending.extend(css_urls(tag.text, url))
            if tag.get('data-settings'):
                normalized = tag['data-settings'].replace('\\/', '/')
                pending.extend(re.findall(r'https?://[^"\s]+\.(?:png|jpe?g|webp|svg)', normalized))
    pending.append('https://berroagarden.com/wp-content/plugins/chatbot-jardinarium/assets/boton-chat.svg')
    batch(pending)
    # Un @import puede añadir otra hoja de estilos (y sus fuentes).
    batch([item for url, content in CSS.copy().items() for item in css_urls(content, url)])
    for url, content in CSS.items():
        (ROOT / ASSETS[url]).write_text(rewrite_css(content, url, ASSETS[url]))
    for name, url, output, soup in soups:
        for tag in soup.find_all(True):
            for attr in ['src', 'href', 'poster', 'data-src', 'data-litespeed-src']:
                if tag.has_attr(attr):
                    tag[attr] = local_url(tag[attr], url, output)
            for attr in ['srcset', 'data-srcset']:
                if tag.has_attr(attr):
                    tag[attr] = ', '.join(' '.join([local_url(parts[0], url, output), *parts[1:]]) for candidate in tag[attr].split(',') if (parts := candidate.strip().split()))
            if tag.name in ['img', 'source']:
                for attr in ['src', 'srcset', 'sizes']:
                    if tag.has_attr('data-' + attr):
                        tag[attr] = tag.attrs.pop('data-' + attr)
                tag.attrs.pop('data-lazyloaded', None)
                tag.attrs.pop('00', None)
                tag['decoding'] = 'async'
            if tag.get('style'):
                tag['style'] = rewrite_css(tag['style'], url, output)
            if tag.name == 'style':
                tag.string = rewrite_css(tag.text, url, output)
            if tag.has_attr('data-settings'):
                settings = tag['data-settings'].replace('\\/', '/')
                for remote, local in ASSETS.items():
                    if remote in settings:
                        settings = settings.replace(remote, relative(local, output))
                tag['data-settings'] = settings
            if tag.name == 'a':
                href = tag.get('href', '')
                if href.startswith('/'):
                    tag['href'] = urljoin(url, href)
                    href = tag['href']
                if href.rstrip('/') == 'https://berroagarden.com':
                    tag['href'] = relative('index.html', output)
                elif href.startswith('https://berroagarden.com/#'):
                    tag['href'] = '#' + href.split('#', 1)[1]
                elif name != 'home' and href.startswith('http'):
                    tag['target'] = '_top'
        if name == 'home':
            for review in soup.select('.ti-widget'):
                review.attrs.pop('style', None)
                logo = review.select_one('.ti-logo-fb')
                if logo:
                    logo['style'] = 'width: 110px !important; height: 35px !important'
            for frame_id, frame_path in [('banner-iframe', 'frames/banner.html'), ('jard-embed', 'frames/products.html')]:
                frame = soup.find('iframe', id=frame_id)
                frame['src'] = frame_path
                frame.attrs.pop('data-litespeed-src', None)
                frame['title'] = 'Carrusel principal' if frame_id == 'banner-iframe' else 'Inspiración, productos destacados y consejos'
                frame['loading'] = 'eager'
            for frame in soup.select('iframe[data-litespeed-src]'):
                frame['src'] = frame.attrs.pop('data-litespeed-src')
            for search in soup.select('.e-search'):
                search['class'] = [c for c in search.get('class', []) if c != 'hidden']
            for widget in soup.select('.gtranslate_wrapper'):
                widget.append(BeautifulSoup('<a href="#" class="gt-current" lang="es" aria-label="Spanish">ES</a> <a href="#" lang="en" aria-label="English">EN</a>', 'html.parser'))
            for empty_cart in soup.select('.widget_shopping_cart_content'):
                empty_cart.append(BeautifulSoup('<p class="woocommerce-mini-cart__empty-message">No hay productos en el carrito.</p>', 'html.parser'))
            chat_icon = soup.new_tag('button', attrs={'class': 'jardinarium-fab', 'aria-label': 'Abrir chat Jardinarium', 'type': 'button'})
            chat_icon.append(soup.new_tag('img', attrs={'src': local_url(pending[-1], url, output), 'alt': 'Chat Jardinarium'}))
            soup.body.append(chat_icon)
            for selector, title in [('header', 'CABECERA: aviso, logo, búsqueda, carrito y navegación'), ('main', 'HOME: banner, presentación, categorías y servicios'), ('footer', 'FOOTER: enlaces, catálogos y financiación')]:
                tag = soup.select_one(selector)
                tag.insert_before(Comment(' ' + title + ' '))
        for container in soup.select('.e-con'):
            container['class'] = container.get('class', []) + ['e-lazyloaded']
        soup.body['class'] = [c.replace('woocommerce-no-js', 'woocommerce-js') for c in soup.body.get('class', [])]
        soup.body['data-page'] = name
        soup.head.append(soup.new_tag('link', attrs={'rel': 'stylesheet', 'href': relative('css/wireframe.css', output)}))
        soup.body.append(soup.new_tag('script', attrs={'src': relative('assets/vendor/swiper.min.js', output), 'defer': ''}))
        soup.body.append(soup.new_tag('script', attrs={'src': relative('js/main.js', output), 'defer': ''}))
        compact_widgets = {}
        for index, widget in enumerate(soup.select('.ti-widget')):
            marker = f'COMPACT_REVIEW_{index}'
            compact_widgets[marker] = str(widget)
            widget.replace_with(Comment(marker))
        dest = ROOT / output
        dest.parent.mkdir(parents=True, exist_ok=True)
        rendered = soup.prettify(formatter='minimal')
        for marker, markup in compact_widgets.items():
            rendered = rendered.replace('<!--' + marker + '-->', markup)
        dest.write_text(rendered)
        print('Página creada:', output, flush=True)
    vendor = ROOT / 'assets/vendor/swiper.min.js'
    vendor.parent.mkdir(parents=True, exist_ok=True)
    if not vendor.exists():
        vendor.write_bytes(get('https://berroagarden.com/wp-content/plugins/elementor/assets/lib/swiper/v8/swiper.min.js'))
    repaired = {}
    for remote in list(ERRORS):
        filename = unquote(remote).split('/')[-1].strip('"')
        match = next((local for original, local in ASSETS.items() if urlsplit(original).path.endswith('/' + filename)), None)
        if '%22images' in remote and match:
            repaired[remote] = {'local': match, 'reason': 'Mismo sprite jQuery UI incluido por otro plugin; URL de origen mal codificada.'}
            del ERRORS[remote]
    MANIFEST.write_text(json.dumps({'source': 'https://berroagarden.com/', 'captured': '2026-11-23', 'assets': ASSETS, 'errors': ERRORS, 'repaired': repaired}, ensure_ascii=False, indent=2))
    print('Exportación finalizada.', flush=True)


if __name__ == '__main__':
    main()
