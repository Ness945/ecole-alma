const CACHE_PREFIX = `academie-${self.registration.scope}-`;
const CACHE = `${CACHE_PREFIX}content-v44`;
const scopedUrl = (path) => new URL(path.replace(/^\//, ""), self.registration.scope).href;
const FILES = [
  "/",
  "/index.html",
  "/css/realm.css",
  "/css/village.css",
  "/js/hamlet.js",
  "/css/hamlet.css",
  "/js/scratch.js",
  "/css/scratch.css",
  "/assets/map-auvent-bleu.webp",
  "/assets/map-auvent-rose.webp",
  "/assets/map-auvent-vert.webp",
  "/assets/map-pommes-or.webp",
  "/assets/map-porte-rose.webp",
  "/assets/map-porte-soleil.webp",
  "/assets/map-porte-violet.webp",
  "/assets/map-toit-bleu.webp",
  "/assets/map-toit-vert.webp",
  "/assets/map-toit-violet.webp",
  "/js/village.js",
  "/js/village-ui.js",
  "/js/manipulation.js",
  "/css/princess.css",
  "/js/realm-icons.js",
  "/js/realm.js",
  "/assets/luna.png",
  "/assets/fonts/baloo-2-latin-wght-normal.woff2",
  "/assets/fonts/nunito-latin-wght-normal.woff2",
  "/js/word-workshop.js",
  "/js/arrow-generator.js",
  "/css/words.css",
  "/js/poetry.js",
  "/js/play-games.js",
  "/js/luna-shows.js",
  "/js/luna-steps.js",
  "/js/teacher.js",
  "/js/dictation.js",
  "/js/offscreen.js",
  "/js/notebook.js",
  "/js/imposed.js",
  "/css/parent.css",
  "/css/luna-shows.css",
  "/css/games.css",
  "/js/activities.js",
  "/js/examples.js",
  "/js/luna-memory.js",
  "/js/pal-families.js",
  "/js/pal-art.js",
  "/js/pal-scenes.js",
  "/js/pal-lesson.js",
  "/js/pal-ui.js",
  "/css/pal.css",
  "/js/backups.js",
  "/js/learn.js",
  "/js/digest.js",
  "/js/tasks.js",
  "/js/tasks-ui.js",
  "/js/week-proof.js",
  "/css/learn.css",
  "/js/posed.js",
  "/js/reading-tales-data.js",
  "/css/dictation.css",
  "/css/posed.css",
  "/js/problem-stories.js",
  "/css/problem-stories.css",
  "/js/reading-tales.js",
  "/css/reading-tales.css",
  "/js/worksheet.js",
  "/css/worksheet.css",
  "/js/play-art.js",
  "/css/play.css",
  "/css/poetry.css",
  "/css/app.css",
  "/css/adventure.css",
  "/css/rpg.css",
  "/css/market.css",
  "/css/discovery.css",
  "/js/market.js",
  "/js/slips.js",
  "/js/evaluation.js",
  "/js/progression.js",
  "/js/evaluation-ui.js",
  "/js/curriculum-core.js",
  "/js/curriculum-maths.js",
  "/js/curriculum-french.js",
  "/js/curriculum-world.js",
  "/js/curriculum-skills.js",
  "/js/story-more.js",
  "/js/discovery.js",
  "/js/discovery-bank.js",
  "/js/avatar-art.js",
  "/js/castle-art.js",
  "/js/castle-scene.js",
  "/js/castle-3d.js",
  "/js/followup.js",
  "/js/sync.js",
  "/vendor/three.module.min.js",
  "/js/room-art.js",
  "/js/room-art-more.js",
  "/js/extras.js",
  "/js/plant-art.js",
  "/js/story-data.js",
  "/js/story.js",
  "/js/story-ui.js",
  "/js/discovery-model.js",
  "/js/discovery-ui.js",
  "/js/rpg.js",
  "/js/rpg-ui.js",
  "/js/lessons.js",
  "/js/expansion.js",
  "/js/exercises-v03.js",
  "/js/adventure.js",
  "/assets/kingdom-bridge-0.svg",
  "/assets/kingdom-bridge-1.svg",
  "/assets/kingdom-bridge-2.svg",
  "/assets/kingdom-bridge-3.svg",
  "/js/app.js",
  "/js/garden-home.js",
  "/css/home.css",
  "/assets/garden-home.webp",
  "/assets/home-mission.webp",
  "/assets/home-learn.webp",
  "/assets/home-kingdom.webp",
  "/assets/home-adventure.webp",
  "/js/core.js",
  "/js/curriculum-next.js",
  "/js/content.js",
  "/js/exercises.js",
  "/assets/icon.svg",
  "/assets/icon-192.png",
  "/assets/icon-512.png",
  "/assets/kingdom.svg",
  "/manifest.webmanifest",
];
self.addEventListener("install", (e) =>
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(scopedUrl(f), { cache: "reload" }))))
    // La nouvelle version prend la main tout de suite : l'ouverture suivante est entièrement à jour.
    .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE)
            .map((k) => caches.delete(k)),
        ),
      ),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.method !== "GET" ||
    !e.request.url.startsWith(self.registration.scope)
  )
    return;
  e.respondWith(
    // « no-cache » : le navigateur revalide, pour ne jamais mélanger deux versions de l'application.
    fetch(e.request, { cache: "no-cache" })
      .then((r) => {
        if (r.ok) {
          const copy = r.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return r;
      })
      .catch(() =>
        caches
          .match(e.request)
          .then(
            (r) =>
              r ||
              (e.request.mode === "navigate"
                ? caches.match(scopedUrl("/index.html"))
                : Response.error()),
          ),
      ),
  );
});
