// Run after pnpm build to exercise the HTML and PDF that visitors receive.
import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import contact from '../src/data/contact.json' with { type: 'json' };
import config from '../vercel.json' with { type: 'json' };

const { email } = contact;
const routes = ['', 'projects/', 'projects/all/', 'work/', 'about/', 'projects/candis/', 'projects/hydrous/', 'projects/sar/', 'blog/', 'blog/hello-world/'];
const html = route => readFile(new URL('../dist/' + route + 'index.html', import.meta.url), 'utf8');

test('every page can be found and shared under its own address', async () => {
  for (const route of routes) {
    const page = await html(route);
    assert.doesNotMatch(page, /noindex|challenges\.cloudflare\.com|\/api\/contact/, route);
    for (const tag of ['rel="canonical" href', 'property="og:url" content']) assert.ok(page.includes(tag + '="https://www.ruchir.dev/' + route + '"'), route + ' ' + tag);
  }
});

test('the five links are on the About page only, with email last', async () => {
  for (const route of routes) {
    const page = await html(route);
    if (route !== 'about/') { assert.doesNotMatch(page, /class="social"|id="contact-options"/, route); continue; }
    const links = page.match(/<nav class="social"[\s\S]*?<\/nav>/)[0];
    assert.deepEqual([...links.matchAll(/<(?:a|button)[^>]*aria-label="([^"]+)"/g)].map(match => match[1]), ['GitHub', 'Twitter', 'LinkedIn', 'Résumé', 'Email']);
    assert.match(links, /href="https:\/\/x\.com\/ruchirkalokhe"/);
    const menu = page.match(/<div[^>]*id="contact-options"[\s\S]*?<\/div>/)[0];
    assert.ok(menu.includes('href="mailto:' + email + '"'));
    assert.ok(menu.includes('data-copy="' + email + '"'));
  }
  assert.ok((await html('')).includes('href="mailto:' + email + '"'), 'home opens an email');
});

test('home links to the blog, home and Projects have three postcards each, and no link is broken', async () => {
  const cards = async route => [...(await html(route)).match(/<section class="spread"[\s\S]*?<\/section>/)[0].matchAll(/class="front[^>]*>\s*<a href="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(await cards(''), ['/projects/', '/work/', '/about/']);
  assert.deepEqual(await cards('projects/'), ['/projects/candis/', '/projects/hydrous/', '/projects/sar/']);
  assert.match(await html(''), /href="\/blog\/"/);
  assert.match(await html('blog/'), /href="\/blog\/hello-world\/"/);
  for (const route of routes) {
    for (const [, target] of (await html(route)).matchAll(/<a [^>]*href="\/([^"#]*)/g)) await access(new URL('../dist/' + target, import.meta.url));
  }
});

test('All projects includes the résumé projects and links back to each case study', async () => {
  assert.match(await html('projects/'), /href="\/projects\/all\/"/);
  const archive = await html('projects/all/');
  for (const name of ['AI-assisted software repair', 'Auscult', 'Roomfold', 'Company matching', 'DealFlow360']) {
    assert.ok(archive.includes(name), name);
  }
  for (const id of ['candis', 'hydrous', 'sar']) assert.ok(archive.includes(`href="/projects/${id}/"`));
});

test('the résumé link and old URLs resolve to the public PDF', async () => {
  const pdf = '/resume/ruchir-kalokhe.pdf';
  assert.ok((await html('about/')).includes('href="' + pdf + '"'));
  assert.ok((await html('resume-check/')).includes('url=' + pdf));
  assert.equal(config.rewrites.find(rule => rule.source === '/resume')?.destination, pdf);
  const data = await readFile(new URL('../dist' + pdf, import.meta.url));
  assert.equal(data.subarray(0, 5).toString(), '%PDF-');
  const template = await readFile(new URL('../resume/main.typ', import.meta.url), 'utf8');
  assert.match(template, /sys\.inputs\.at\("email"/);
  assert.doesNotMatch(template, /tel:|\+91[ -]?\d/);
});
