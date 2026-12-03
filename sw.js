const CACHE = 'dest-v4-20261202';
const SHELL = [
  './',
  './ferramentas/',
  './fsppr/',
  './manifest.json',
  './src/images/favicon.png',
  './src/images/icon-192.png',
  './src/images/logo-sesp-dest.png',
  './src/styles/global.css',
  './src/styles/ferramentas.css?v=20260330',
  './src/styles/fsppr.css',
  './src/js/theme-preload.js',
  './src/js/fsppr.js',
  './src/js/uiControls.js',
  './src/js/modules/tabs.js',
  './src/js/modules/components/fsppr-components.js',
  './src/js/modules/components/SheetCard.js',
  './src/js/modules/components/FolderCard.js',
  './src/js/modules/components/cardUtils.js'
];

function shouldBypassCache(request) {
  if (!request || !request.url) return true;

  const url = new URL(request.url, self.location.origin);
  const isExternal = url.origin !== self.location.origin;
  if (isExternal) {
    return url.hostname !== 'cdn.jsdelivr.net'
      || !['style', 'font'].includes(request.destination);
  }

  const isBrasilApi = url.hostname.includes('brasilapi') || url.pathname.includes('/cnpj/');
  const isDocumentRoute = /\.(docx|odt|pdf|zip)$/i.test(url.pathname);
  const isApiRoute = url.pathname.includes('/api/') || url.pathname.includes('/proxy');

  return isBrasilApi || isDocumentRoute || isApiRoute;
}

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys
        .filter(key => key !== CACHE)
        .map(key => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      await cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = request.mode === 'navigate'
      ? await matchNavigationCache(cache, request)
      : await cache.match(request);
    if (cached) return cached;
    throw new Error('Network unavailable and no cache entry found.');
  }
}

async function matchNavigationCache(cache, request) {
  const cached = await cache.match(request);
  if (cached) return cached;

  const url = new URL(request.url);
  if (url.pathname === '/' || url.pathname.endsWith('/') || /\.[^/]+$/.test(url.pathname)) {
    return null;
  }

  url.pathname += '/';
  return cache.match(url.href);
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) {
    await cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;

  if (shouldBypassCache(req)) return;

  if (!sameOrigin) {
    e.respondWith(cacheFirst(req));
    return;
  }

  const isNavigation = req.mode === 'navigate';
  const isCriticalAsset = req.destination === 'script' || req.destination === 'style';

  if (isNavigation || isCriticalAsset) {
    e.respondWith(networkFirst(req));
    return;
  }

  e.respondWith(cacheFirst(req));
});