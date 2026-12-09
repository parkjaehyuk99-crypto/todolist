import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, basename, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const SRC = fileURLToPath(new URL('../src/', import.meta.url));
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const kebab = s => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const GLOBAL = new Set(['sr-only', 'button', 'button--primary']);
const errors = [];
for (const file of walk(SRC)) {
  const rel = relative(SRC, file).split('\\').join('/');
  if (file.endsWith('.css')) {
    const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    if (rel !== 'styles/tokens.css') {
      css.split('\n').forEach((l, i) => {
        if (/#[0-9a-fA-F]{3,8}\b/.test(l) || /\b(rgba?|hsla?|light-dark)\(/.test(l)) errors.push(`${rel}:${i + 1} raw color`);
        if (/var\(--color-gray-/.test(l)) errors.push(`${rel}:${i + 1} primitive token outside tokens.css`);
        if (/data-theme/.test(l)) errors.push(`${rel}:${i + 1} theme selector outside tokens.css`);
      });
    }
    if (rel.startsWith('styles/')) continue;
    const block = rel === 'App.css' ? 'app' : kebab(basename(file, '.css'));
    const bem = new RegExp(`^${block}(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$`);
    for (const m of css.matchAll(/([^{}]+)\{/g)) {
      const pre = m[1].trim();
      if (pre.startsWith('@')) continue;
      for (const c of pre.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) if (!bem.test(c[1])) errors.push(`${rel}: .${c[1]} not in block "${block}"`);
    }
    for (const m of css.matchAll(/@keyframes\s+([\w-]+)/g)) if (!m[1].startsWith(block + '-')) errors.push(`${rel}: keyframes ${m[1]} must start with ${block}-`);
    for (const m of css.matchAll(/(?:^|[;{\s])(transition|animation)\s*:\s*([^;}]+)/g))
      if (!/^none\b/.test(m[2].trim()) && !/var\(--motion-duration-/.test(m[2])) errors.push(`${rel}: ${m[1]} without motion token: ${m[2].trim()}`);
  }
  if (file.endsWith('.jsx') && rel.startsWith('components/') && !rel.endsWith('Icons.jsx')) {
    const block = kebab(basename(file, '.jsx'));
    const src = readFileSync(file, 'utf8');
    const strs = [...src.matchAll(/className=["']([^"']+)["']/g)].map(m => m[1])
      .concat([...src.matchAll(/cx\(([^)]*)\)/g)].flatMap(m => [...m[1].matchAll(/['"`]([^'"`]+)['"`]/g)].map(x => x[1])));
    for (const s of strs) for (const cls of s.split(/\s+/).filter(Boolean)) {
      const base = cls.replace(/\$\{[^}]*\}/g, '');
      if (!GLOBAL.has(base) && !(base === block || base.startsWith(block + '__') || base.startsWith(block + '--')))
        errors.push(`${rel}: class "${cls}" not in block "${block}"`);
    }
  }
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('check-css: OK');
