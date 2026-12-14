import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';

const docs = new URL('../../docs/', import.meta.url);
const site = new URL('https://example.invalid/jeong-engine/');
const ids = html => new Set([...html.matchAll(/\b(?:id|name)\s*=\s*(["'])([^"']+)\1/g)].map(m => m[2]));
const links = html => [...html.matchAll(/\b(?:href|src)\s*=\s*(["'])([^"']+)\1/g)].map(m => m[2]);

test('Static public pages link to shipped files and existing HTML fragments under the project base', async () => {
  const names = (await readdir(docs)).filter(f => f.endsWith('.html'));
  const pages = new Map(await Promise.all(names.map(async name => {
    const html = await readFile(new URL(name, docs), 'utf8');
    return [name, { links: links(html), ids: ids(html) }];
  })));
  assert.ok(pages.has('index.html') && pages.has('calculator.html') && pages.has('theory.html'));
  const failures = [];
  const tracked = new Map();
  for (const [from, page] of pages) {
    for (const href of page.links) {
      const url = new URL(href, new URL(from, site));
      if (url.origin !== site.origin) continue; // This is not a check of external sources.
      if (!url.pathname.startsWith(site.pathname)) {
        failures.push([from, href, 'leaves project root']);
        continue;
      }
      const file = decodeURIComponent(url.pathname.slice(site.pathname.length)) || 'index.html';
      if (!tracked.has(file)) tracked.set(file, await stat(new URL(file, docs)).then(s => s.isFile(), () => false));
      if (!tracked.get(file)) failures.push([from, href, 'missing site file']);
      else if (url.hash && pages.has(file) && !pages.get(file).ids.has(decodeURIComponent(url.hash.slice(1)))) {
        failures.push([from, href, 'missing static HTML fragment']);
      }
    }
  }
  assert.deepEqual(failures, []);
});
