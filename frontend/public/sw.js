const CACHE_ESTATICO = 'delta-static-v1';
const CACHE_FONTES = 'delta-fonts-v1';
const CACHE_ARQUIVOS = 'delta-files-v1';
const CACHES_ATIVOS = new Set([CACHE_ESTATICO, CACHE_FONTES, CACHE_ARQUIVOS]);

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((chaves) =>
        Promise.all(
          chaves
            .filter((chave) => !CACHES_ATIVOS.has(chave))
            .map((chave) => caches.delete(chave)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CLEAR_API_CACHE') {
    event.waitUntil(caches.delete(CACHE_ARQUIVOS));
  }
});

async function cacheFirst(request, nomeCache) {
  const cache = await caches.open(nomeCache);
  const respostaEmCache = await cache.match(request);
  if (respostaEmCache) {
    return respostaEmCache;
  }

  const respostaRede = await fetch(request);
  if (respostaRede && respostaRede.status === 200) {
    cache.put(request, respostaRede.clone());
  }
  return respostaRede;
}

async function staleWhileRevalidate(request, nomeCache) {
  const cache = await caches.open(nomeCache);
  const respostaEmCache = await cache.match(request);

  const promessaRede = fetch(request)
    .then((respostaRede) => {
      if (respostaRede && respostaRede.status === 200) {
        cache.put(request, respostaRede.clone());
      }
      return respostaRede;
    })
    .catch(() => null);

  return respostaEmCache || (await promessaRede);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);

  // Fontes Google: resposta imediata do cache + atualização em segundo plano
  if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') {
    event.respondWith(staleWhileRevalidate(request, CACHE_FONTES));
    return;
  }

  if (url.origin !== self.location.origin) {
    return;
  }

  // Conteúdo binário imutável (imagens/logos vindos do banco de dados)
  if (/^\/api\/arquivos\/\d+\/conteudo$/.test(url.pathname)) {
    event.respondWith(cacheFirst(request, CACHE_ARQUIVOS));
    return;
  }

  // Demais chamadas de API nunca passam pelo cache do Service Worker
  if (url.pathname.startsWith('/api/')) {
    return;
  }

  // Chunks JS/CSS com hash e imagens estáticas
  if (
    url.pathname.startsWith('/assets/') ||
    /\.(png|jpg|jpeg|webp|svg|ico|woff2?)$/i.test(url.pathname)
  ) {
    event.respondWith(cacheFirst(request, CACHE_ESTATICO));
    return;
  }

  // Navegação HTML: busca sempre a versão mais recente (com fallback em cache)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(CACHE_ESTATICO);
        return (await cache.match('/index.html')) || Response.error();
      }),
    );
  }
});
