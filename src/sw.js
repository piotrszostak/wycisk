// Trzyma całą aplikację w telefonie, żeby działała bez internetu. Listę plików i wersję wpisuje
// tu vite.config.ts przy budowaniu. Nowa wersja czeka, aż aplikacja zostanie zamknięta
// (dlatego bez skipWaiting), więc nie podmieni się w trakcie treningu.

/** @type {{ wersja: string, pliki: { adres: string, suma: string }[] }} */
const { wersja, pliki } = __PLIKI__;

// Na github.io pamięć jest wspólna dla wszystkich stron tego konta, więc ruszamy tylko swoją.
const PRZEDROSTEK = 'wycisk-';
const PAMIEC = PRZEDROSTEK + wersja;

self.addEventListener('install', (e) => {
  // Suma kontrolna nie pozwoli zapisać plików z dwóch różnych wersji, gdy serwer jest w trakcie podmiany.
  const zapytania = pliki.map(
    ({ adres, suma }) => new Request(adres, { cache: 'reload', integrity: suma }),
  );
  e.waitUntil(caches.open(PAMIEC).then((pamiec) => pamiec.addAll(zapytania)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((nazwy) =>
        Promise.all(
          nazwy
            .filter((n) => n.startsWith(PRZEDROSTEK) && n !== PAMIEC)
            .map((n) => caches.delete(n)),
        ),
      ),
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches
      .open(PAMIEC)
      .then((pamiec) => pamiec.match(e.request, { ignoreSearch: true, ignoreVary: true }))
      .then((plik) => plik ?? fetch(e.request)),
  );
});
