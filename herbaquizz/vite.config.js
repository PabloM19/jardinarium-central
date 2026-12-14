import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const scope = '#bg-herbaquizz';

function insideKeyframes(rule) {
  for (let parent = rule.parent; parent; parent = parent.parent) {
    if (parent.type === 'atrule' && parent.name === 'keyframes') return true;
  }
  return false;
}

function splitSelectors(selector) {
  const parts = [];
  let current = '';
  let depth = 0;
  let quote = '';
  for (const char of selector) {
    if (quote) {
      current += char;
      if (char === quote) quote = '';
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      current += char;
      continue;
    }
    if (char === '(' || char === '[') depth += 1;
    else if ((char === ')' || char === ']') && depth) depth -= 1;
    else if (char === ',' && depth === 0) {
      if (current.trim()) parts.push(current.trim());
      current = '';
      continue;
    }
    current += char;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function scopeSelector(selector) {
  const value = selector.trim();
  if (!value || value.startsWith(scope)) return value;
  if (value === ':root' || value === 'html' || value === 'body') return scope;
  if (value === '*') return `${scope}, ${scope} *`;
  const rooted = value.replace(/^(?::root|html|body)(?=\s|[.#:[>+~]|$)/, scope);
  if (rooted !== value) return rooted;
  return `${scope} ${value}`;
}

function mapFontFaces(value) {
  return value
    .replaceAll('"DM Serif Display"', 'var(--bg-font)')
    .replaceAll("'DM Serif Display'", 'var(--bg-font)')
    .replaceAll('"DM Sans"', 'var(--bg-font)')
    .replaceAll("'DM Sans'", 'var(--bg-font)');
}

function scopeCss() {
  return {
    postcssPlugin: 'herbaquizz-scope',
    Once(root) {
      root.walkAtRules('font-face', (rule) => {
        const src = rule.nodes?.find((node) => node.type === 'decl' && node.prop === 'src');
        if (!src || String(src.value).includes('/fonts/')) rule.remove();
      });
      root.walkDecls((decl) => {
        if (decl.value.includes('/fonts/')) decl.remove();
        else if (decl.value.includes('DM Sans') || decl.value.includes('DM Serif Display')) {
          decl.value = mapFontFaces(decl.value);
        }
      });
      root.walkRules((rule) => {
        if (insideKeyframes(rule)) return;
        rule.selector = [...new Set(splitSelectors(rule.selector).map(scopeSelector))].join(',');
      });
    },
  };
}
scopeCss.postcss = true;

function herbaquizzBuild() {
  return {
    name: 'herbaquizz-build',
    enforce: 'pre',
    load(id) {
      const file = id.split('?')[0].replaceAll('\\', '/');
      if (!file.endsWith('/herbaquizz/src/plants.json')) return null;
      return readFileSync(file, 'utf8').replaceAll('"/plants/', '"/herbaquizz/plants/');
    },
    transform(code, id) {
      const file = id.split('?')[0].replaceAll('\\', '/');
      if (!file.includes('/herbaquizz/src/') || !/\.[cm]?tsx?$/.test(file)) return null;
      if (!code.includes('"DM Sans"') && !code.includes('"DM Serif Display"') && !code.includes("'DM Sans'") && !code.includes("'DM Serif Display'")) return null;
      return mapFontFaces(code);
    },
    generateBundle(_options, bundle) {
      for (const fileName of Object.keys(bundle)) {
        if (fileName !== 'app.js' && fileName !== 'app.css') {
          throw new Error(`El build de herbaquizz no debe emitir ${fileName}`);
        }
      }
    },
  };
}

export default defineConfig({
  css: { postcss: { plugins: [scopeCss()] } },
  plugins: [herbaquizzBuild()],
  publicDir: false,
  build: {
    outDir: 'build',
    emptyOutDir: true,
    copyPublicDir: false,
    cssCodeSplit: false,
    modulePreload: false,
    assetsInlineLimit: 0,
    rollupOptions: {
      input: fileURLToPath(new URL('./src/main.tsx', import.meta.url)),
      output: {
        format: 'es',
        inlineDynamicImports: true,
        entryFileNames: 'app.js',
        chunkFileNames: 'app.js',
        assetFileNames: 'app.css',
      },
    },
  },
});
