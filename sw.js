// Service Worker para Dawn of Cities
// Permite que el juego funcione offline en el móvil

const CACHE_NAME = "dawn-of-cities-v1";
const ARCHIVOS = [
  "./",
  "./index.html",
  "./logo.jpg",
  "./datos.js",
  "./mundo.js",
  "./simulacion.js",
  "./interfaz.js",
  "./guardado.js",
  "./juego.js",
  "./paneles.js",
  "./noticias.js",
  "./habitantes.js",
  "./eventos.js",
  "./misiones.js",
  "./manifest.json"
];

// Instalación: guarda todos los archivos en caché
self.addEventListener("install", function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(ARCHIVOS);
    })
  );
  self.skipWaiting();
});

// Activación: limpia cachés viejas
self.addEventListener("activate", function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(key) { return key !== CACHE_NAME; })
            .map(function(key) { return caches.delete(key); })
      );
    })
  );
  self.clients.claim();
});

// Fetch: sirve desde caché, si no está, va a la red
self.addEventListener("fetch", function(event) {
  event.respondWith(
    caches.match(event.request).then(function(respuesta) {
      return respuesta || fetch(event.request);
    })
  );
});
