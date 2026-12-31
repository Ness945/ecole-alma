// Démonstration en cinq minutes, avec un profil inventé. Même application, servie avec un bandeau et une horloge
// décalable. Rien de ceci n'existe dans « frontend/ » : la vraie partie ne contient aucun raccourci.
import http from "node:http";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
const front = fileURLToPath(new URL("../frontend/", import.meta.url)), here = fileURLToPath(new URL("./demo/", import.meta.url));
const mime = { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8", svg: "image/svg+xml", png: "image/png", webp: "image/webp", woff2: "font/woff2", json: "application/json", webmanifest: "application/manifest+json" };
const port = Number(process.env.PORT) || 4381;
http.createServer(async (req, res) => {
  try {
    if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();
    const name = decodeURIComponent(new URL(req.url, "http://localhost").pathname).slice(1) || "index.html", own = name.startsWith("demo/"), root = own ? here : front;
    const file = path.resolve(root, own ? name.slice(5) : name);
    if (!file.startsWith(path.resolve(root) + path.sep)) return res.writeHead(403).end();
    let data = await readFile(file);
    // L'horloge doit être en place avant le premier module de l'application.
    const script = process.env.DEMO === "ateliers" ? "programme.js?ateliers" : (["village", "penderie", "programme"].includes(process.env.DEMO) ? process.env.DEMO : "bar") + ".js";
    if (name === "index.html") data = String(data).replace(/<head[^>]*>/, '$&<script src="./demo/clock.js"></script>').replace(/<body[^>]*>/, `$&<script type="module" src="./demo/${script}"></script>`);
    res.writeHead(200, { "Content-Type": mime[file.split(".").at(-1)] || "application/octet-stream", "Cache-Control": "no-store" }).end(req.method === "HEAD" ? undefined : data);
  } catch {
    if (!res.headersSent) res.writeHead(404);
    res.end();
  }
}).listen(port, "127.0.0.1", () => console.log(`Démonstration : http://localhost:${port}`));
