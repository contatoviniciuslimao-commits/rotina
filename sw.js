// Guarda a casca do app para abrir sem internet e mostra as notificações que o servidor envia.
const CACHE = 'rotina-v80';
const PERSONAGEM = ['normal', 'feliz', 'animado', 'abatido', 'triste', ...'higiene dentes sono comida agua movimento casa estudo desenho outros tarefas metas'.split(' ').flatMap((t) => ['ruim', 'bem'].flatMap((e) => [1, 2, 3].map((n) => [t, e, n].join('-'))))].map((n) => `./personagem/${n}.svg`);
const CASCA = ['./', './estilo.css', './config.js', './regras.js', './voz.js', './pdf.js', './app.js', './manifest.webmanifest', './selo.png', './limao.png', ...PERSONAGEM, './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CASCA)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((n) => Promise.all(n.filter((x) => x.startsWith('rotina-') && x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())));

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  // Rede primeiro, para pegar versão nova; sem rede, a cópia guardada.
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copia))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || caches.match('./')));
});

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data.json(); } catch { /* o iPhone exige mostrar algo mesmo assim */ }
  e.waitUntil(self.registration.showNotification(d.titulo || 'Rotina', { body: d.corpo || 'Você tem um lembrete.', tag: d.id, icon: 'icon-192.png', badge: 'icon-192.png', lang: 'pt-BR' }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((j) => (j[0] ? j[0].focus() : self.clients.openWindow('./'))));
});
