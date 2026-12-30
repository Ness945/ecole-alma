const CACHE_PREFIX = `academie-${self.registration.scope}-`;
const CACHE = `${CACHE_PREFIX}pause-robot-v1`;
const scopedUrl = (path) => new URL(path.replace(/^\//, ""), self.registration.scope).href;
const FILES = [
  "/",
  "/index.html",
  "/css/realm.css",
  "/css/village.css",
  "/js/scratch.js",
  "/css/scratch.css",
  "/js/village.js",
  "/js/village-ui.js",
  "/js/manipulation.js",
  "/css/princess.css",
  "/js/realm-icons.js",
  "/js/realm.js",
  "/assets/luna.png",
  "/assets/fonts/baloo-2-latin-wght-normal.woff2",
  "/assets/fonts/nunito-latin-wght-normal.woff2",
  "/css/world.css",
  "/css/living.css",
  "/css/outings.css",
  "/css/revisions.css",
  "/css/cases.css",
  "/js/revision-plan.js",
  "/js/revision.js",
  "/js/revision-report.js",
  "/js/field-lessons.js",
  "/js/varied-french.js",
  "/js/varied-maths.js",
  "/js/flags.js",
  "/js/pause.js",
  "/js/pause-ui.js",
  "/css/pause.css",
  "/js/robot.js",
  "/js/robot-ui.js",
  "/css/robot.css",
  "/assets/world/robot.webp",
  "/assets/world/robot-sol.webp",
  "/js/cases.js",
  "/js/cases-data.js",
  "/js/outings.js",
  "/js/outings-ui.js",
  "/assets/world/etal.webp",
  "/assets/world/comptoirs.webp",
  "/assets/world/neige.webp",
  "/assets/world/sable.webp",
  "/assets/world/souvenirs.webp",
  "/assets/world/rue.webp",
  "/js/legacy-shop.js",
  "/js/world-atlas.js",
  "/js/world-data.js",
  "/js/islands.js",
  "/js/living-atlas.js",
  "/js/living-view.js",
  "/js/living.js",
  "/js/care.js",
  "/js/care-atlas.js",
  "/assets/world/soins.webp",
  "/assets/world/soins-body.webp",
  "/assets/world/soins-detail.webp",
  "/assets/world/living.webp",
  "/assets/world/poses.webp",
  "/js/extra-atlas.js",
  "/assets/world/collection.webp",
  "/assets/world/grand-jardin.webp",
  "/assets/world/grande-creme.webp",
  "/assets/world/grande-etoiles.webp",
  "/assets/world/grande-fleurs.webp",
  "/assets/world/ile-grove.webp",
  "/assets/world/ile-frost.webp",
  "/assets/world/ile-sky.webp",
  "/assets/world/ile-lagoon.webp",
  "/js/world-map.js",
  "/js/world-ui.js",
  "/js/world-view.js",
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
  "/js/followup.js",
  "/js/sync.js",
  "/js/extras.js",
  "/js/story-data.js",
  "/js/story.js",
  "/js/story-ui.js",
  "/js/discovery-model.js",
  "/js/discovery-ui.js",
  "/js/rpg.js",
  "/js/lessons.js",
  "/js/expansion.js",
  "/js/exercises-v03.js",
  "/js/adventure.js",
  "/assets/kingdom-bridge-0.svg",
  "/assets/kingdom-bridge-1.svg",
  "/assets/kingdom-bridge-2.svg",
  "/assets/kingdom-bridge-3.svg",
  "/js/app.js",
  "/js/home.js",
  "/css/home.css",
  "/assets/home-mission.webp",
  "/assets/home-learn.webp",
  "/assets/home-adventure.webp",
  "/js/core.js",
  "/js/curriculum-next.js",
  "/js/content.js",
  "/js/exercises.js",
  "/assets/icon.svg",
  "/assets/icon-192.png",
  "/assets/icon-512.png",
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

