#!/usr/bin/env python3
"""Lee páginas públicas de Jardinarium Garden Cornellà y resume título, estado y texto.

Uso acotado: como máximo 4 descargas a la vez, 20 s por petición.
No guarda HTML ni secretos. Imprime JSON por la salida estándar.

  python3 cornella/tools/extraer_paginas.py /tmp/jardin-garden-page-urls.txt
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

WORKERS = 4
TIMEOUT = 20


def urls_from(paths: list[str]) -> list[str]:
    found: list[str] = []
    seen: set[str] = set()
    for path in paths:
        for line in Path(path).read_text(encoding="utf-8").splitlines():
            url = line.strip()
            if not url or url.startswith("#"):
                continue
            key = url.rstrip("/").lower()
            if key in seen:
                continue
            seen.add(key)
            found.append(url)
    return found


def clean(html: str) -> str:
    text = re.sub(r"<script[\s\S]*?</script>", " ", html, flags=re.I)
    text = re.sub(r"<style[\s\S]*?</style>", " ", text, flags=re.I)
    text = re.sub(r"<[^>]+>", " ", text)
    text = text.replace("&nbsp;", " ").replace("&amp;", "&").replace("&quot;", '"')
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def fetch(url: str) -> dict:
    try:
        done = subprocess.run(
            [
                "curl", "-sL", "--max-time", str(TIMEOUT), "--compressed",
                "-A", "JardinariumCornellaPrototype/1.0",
                "-w", "\n__META__%{http_code}",
                url,
            ],
            capture_output=True,
            timeout=TIMEOUT + 5,
        )
    except (subprocess.TimeoutExpired, OSError) as exc:
        return {"url": url, "status": 0, "error": type(exc).__name__}
    raw = done.stdout.decode("utf-8", "replace")
    if "__META__" not in raw:
        return {"url": url, "status": 0, "error": "sin respuesta"}
    html, meta = raw.rsplit("__META__", 1)
    status = int(meta.strip() or "0")
    title = re.search(r"<title>(.*?)</title>", html, re.I | re.S)
    desc = re.search(r'name="description" content="([^"]*)"', html, re.I)
    main = re.search(r"<main[^>]*>([\s\S]*?)</main>", html, re.I)
    text = clean(main.group(1) if main else "")[:900]
    return {
        "url": url,
        "status": status,
        "title": clean(title.group(1)) if title else "",
        "description": clean(desc.group(1)) if desc else "",
        "excerpt": text,
    }


def main() -> int:
    paths = sys.argv[1:] or [
        "/tmp/jardin-garden-page-urls.txt",
        "/tmp/jardin-garden-post-urls.txt",
        "/tmp/jardin-garden-product-urls.txt",
        "/tmp/jardin-garden-category-urls.txt",
    ]
    pages = urls_from(paths)
    rows: list[dict] = []
    with ThreadPoolExecutor(max_workers=WORKERS) as pool:
        jobs = [pool.submit(fetch, url) for url in pages]
        for job in as_completed(jobs):
            rows.append(job.result())
    rows.sort(key=lambda row: row["url"])
    json.dump(rows, sys.stdout, ensure_ascii=False, indent=1)
    sys.stdout.write("\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
