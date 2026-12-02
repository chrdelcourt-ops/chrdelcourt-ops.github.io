const CACHE_NAME = "marie-rivier-pwa-v59";
const CORE = [
  "/",
  "/index.html",
  "/style.css",
  "/analytics.js",
  "/script.js",
  "/offline.html",
  "/manifest.webmanifest",
  "/assets/logo-marie-rivier.png",
  "/assets/app-icon-192.png",
  "/assets/app-icon-512.png",
  "/assets/app-icon-maskable-512.png",
  "/themes/internet.html",
  "/themes/revisions-internet-ds.html",
  "/themes/revisions-internet-ds.css",
  "/themes/revisions-internet-ds.js",
  "/themes/binaire-bases-debit.html",
  "/themes/revisions-binaire-debit.html",
  "/themes/revisions-binaire-debit.js",
  "/themes/web.html",
  "/classes/cinquieme-physique-chimie.html",
  "/classes/cinquieme-conducteurs-isolants.html",
  "/classes/cinquieme-conducteurs-isolants.js",
  "/classes/premiere-sti2d.html",
  "/classes/premiere-pert.html",
  "/classes/premiere-pert.js",
  "/classes/premiere-operations-booleennes.html",
  "/classes/premiere-operations-booleennes.js?v=56",
  "/classes/premiere-operations-booleennes.css?v=56",
  "/documents/premiere-sti2d/cours-logique-a-trous-1ere-sti2d.docx",
  "/documents/premiere-sti2d/tp-logicly-logique-1ere-sti2d.docx",
  "/documents/premiere-sti2d/tp-proteus-logique-1ere-sti2d.docx",
  "/classes/premiere-gantt.html",
  "/classes/premiere-gantt.js",
  "/classes/terminale-sti2d.html",
  "/classes/cap-cuisine-2e.html",
  "/classes/cap-cuisine-revisions.html",
  "/classes/cap-cuisine-revisions.js",
  "/classes/cap-cuisine-couts-marges.html",
  "/classes/cap-cuisine-couts-marges.js",
  "/classes/terminale-algorithmique.html",
  "/classes/terminale-algorithmique.js",
  "/classes/terminale-algorithmique-ee.html",
  "/classes/terminale-algorithmique-ee.js",
  "/classes/terminale-logique-ee.html",
  "/classes/terminale-logique-ee.js",
  "/classes/terminale-logique-ee.css",
  "/assets/logique-ee-NOT_IEC.png",
  "/assets/logique-ee-NOT_ANSI.png",
  "/assets/logique-ee-AND_IEC.png",
  "/assets/logique-ee-AND_ANSI.png",
  "/assets/logique-ee-OR_IEC.png",
  "/assets/logique-ee-OR_ANSI.png",
  "/assets/logique-ee-NAND_IEC.png",
  "/assets/logique-ee-NAND_ANSI.png",
  "/assets/logique-ee-NOR_IEC.png",
  "/assets/logique-ee-NOR_ANSI.png",
  "/assets/logique-ee-XOR_IEC.png",
  "/assets/logique-ee-XOR_ANSI.png",
  "/assets/logique-ee-ventilation_deux_symboles.png",
  "/assets/logique-ee-h_standard.png",
  "/assets/logique-ee-h_nand.png",
  "/documents/terminale-sti2d/revision-logique-ee-eleve.pdf",
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Navigation : réseau en priorité pour voir les cours à jour.
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request, {cache: "reload"})
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(event.request);
          return cached || caches.match("/offline.html");
        })
    );
    return;
  }

  if (/\/assets\/noel\.(js|css)$/.test(url.pathname)) {
    event.respondWith(fetch(event.request, {cache: "reload"}));
    return;
  }

  // Ressources statiques : cache d'abord, puis mise à jour en arrière-plan.
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const network = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || network;
    })
  );
});
