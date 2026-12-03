import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { assertSafeCardHref, resolveCardHref } from '../src/js/modules/components/cardUtils.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFile(resolve(root, path), 'utf8');

function extractContentLinks(html, filePath) {
    const links = [];
    const pattern = /<(?:a|sheet-card|folder-card)\b[^>]*?\bhref\s*=\s*["']([^"']*)["']/gis;

    for (const match of html.matchAll(pattern)) {
        links.push(`${filePath}|${match[1]}`);
    }

    return links;
}

function getAttribute(attributes, name) {
    return new RegExp(`\\b${name}=["']([^"']*)["']`, 'i').exec(attributes)?.[1];
}

function getTargets(html, tagName, className, attributeName) {
    const tagPattern = new RegExp(`<${tagName}\\b([^>]*)>`, 'gi');
    const targets = [];

    for (const match of html.matchAll(tagPattern)) {
        const attributes = match[1];
        const classes = getAttribute(attributes, 'class') || '';
        if (!classes.split(/\s+/).includes(className)) continue;

        const target = getAttribute(attributes, attributeName);
        if (target) targets.push(target);
    }

    return targets;
}

test('preserves all existing navigation and card URLs byte-for-byte', async () => {
    const files = ['index.html', 'ferramentas/index.html', 'fsppr/index.html'];
    const links = [];
    for (const path of files) {
        links.push(...extractContentLinks(await read(path), path));
    }

    const digest = createHash('sha256').update(links.join('\n'), 'utf8').digest('hex');
    assert.equal(links.length, 99);
    assert.equal(digest, '925754f85c355aca45da501709fd31b15fcdd232b8b07356b463486ef72fe171');
});

test('keeps root navigation to FSPPR inside the GitHub Pages project path', async () => {
    const html = await read('index.html');
    const hrefs = getTargets(html, 'a', 'header-link', 'href');
    const fspprHref = hrefs.find(href => href.includes('fsppr'));

    assert.equal(fspprHref, './fsppr/');
    assert.equal(
        new URL(fspprHref, 'https://setordecontratos-sesp.github.io/app-ccc/').pathname,
        '/app-ccc/fsppr/'
    );
});

test('all existing cards use destinations allowed by the safe renderer', async () => {
    const html = await read('fsppr/index.html');
    const cardHrefs = [...html.matchAll(/<(?:sheet-card|folder-card)\b[^>]*?\bhref\s*=\s*["']([^"']*)["']/gis)]
        .map(match => match[1]);

    assert.equal(cardHrefs.length, 20);
    for (const href of cardHrefs) assert.equal(assertSafeCardHref(href), href);
});

test('FSPPR IDs are unique and every tab points to one existing panel', async () => {
    const html = await read('fsppr/index.html');
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    const idSet = new Set(ids);

    assert.equal(idSet.size, ids.length, 'HTML IDs must be unique');

    const mainTargets = getTargets(html, 'button', 'tab-btn', 'data-tab');
    const mainPanels = getTargets(html, 'div', 'tab-content', 'id');
    assert.deepEqual([...mainTargets].sort(), [...mainPanels].sort());

    const subtabTargets = getTargets(html, 'button', 'subtab-btn', 'data-subtab');
    const subtabPanels = getTargets(html, 'div', 'subtab-content', 'id');
    assert.deepEqual([...subtabTargets].sort(), [...subtabPanels].sort());
    assert.equal([...html.matchAll(/<button\b/gis)].length, [...html.matchAll(/<\/button>/gis)].length);
});

test('FSPPR uses a restrictive CSP and does not load unused document libraries', async () => {
    const html = await read('fsppr/index.html');

    assert.match(html, /http-equiv="Content-Security-Policy"/);
    assert.doesNotMatch(html, /unsafe-inline|unsafe-eval/);
    assert.doesNotMatch(html, /\sstyle\s*=/i);
    assert.doesNotMatch(html, /mammoth|pizzip|docxtemplater/i);
    assert.match(html, /src="\.\.\/src\/js\/fsppr\.js"/);
});

test('card links accept existing destinations and reject unsafe protocols or hosts', () => {
    assert.equal(
        assertSafeCardHref('https://docs.google.com/spreadsheets/d/example/edit'),
        'https://docs.google.com/spreadsheets/d/example/edit'
    );
    assert.equal(assertSafeCardHref('https://drive.google.com/drive/folders/example'), 'https://drive.google.com/drive/folders/example');
    assert.equal(assertSafeCardHref('#'), '#');
    assert.throws(() => assertSafeCardHref('javascript:alert(1)'), TypeError);
    assert.throws(() => assertSafeCardHref('https://example.com/sheet'), TypeError);
    assert.equal(resolveCardHref(''), '#');
});

test('service worker precaches the FSPPR page and its runtime modules', async () => {
    const worker = await read('sw.js');

    for (const resource of [
        './fsppr/',
        './src/js/fsppr.js',
        './src/js/modules/tabs.js',
        './src/js/modules/components/fsppr-components.js',
    ]) {
        assert.ok(worker.includes(resource), `Missing shell resource: ${resource}`);
    }
});

test('keeps Ferramentas as the shared PWA install entry and root scope', async () => {
    const manifest = JSON.parse(await read('manifest.json'));

    assert.equal(manifest.start_url, 'ferramentas/');
    assert.equal(manifest.scope, './');
});

test('uses the canonical application name in public identity metadata', async () => {
    const appName = 'Diretoria de Estratégia e Tecnologia —  SESP-PR.DEST.CCC';
    const pages = ['index.html', 'ferramentas/index.html', 'fsppr/index.html'];

    for (const path of pages) {
        const html = await read(path);
        assert.match(html, new RegExp(`<title>[^<]*${appName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</title>`));
        assert.ok(html.includes(`<meta name="author" content="${appName}">`), `${path} author name mismatch`);
        assert.ok(html.includes(`<meta name="application-name" content="${appName}">`), `${path} application name mismatch`);
        assert.ok(html.includes(`<meta property="og:site_name" content="${appName}">`), `${path} Open Graph site name mismatch`);
        assert.ok(html.includes(`<meta name="apple-mobile-web-app-title" content="${appName}">`), `${path} Apple app name mismatch`);
    }

    const manifest = JSON.parse(await read('manifest.json'));
    assert.equal(manifest.name, appName);
    assert.equal(manifest.short_name, appName);
    assert.ok(manifest.description.startsWith(`${appName}.`));
});

test('service worker falls back from extensionless directory URLs to cached directory pages', async () => {
    const worker = await read('sw.js');

    assert.match(worker, /request\.mode === 'navigate'[\s\S]*matchNavigationCache/);
    assert.match(worker, /url\.pathname \+= '\/'/);
});
