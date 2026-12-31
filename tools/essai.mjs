// Lance l'essai sur cet ordinateur et n'ouvre le navigateur que lorsque l'application répond.
// node tools/essai.mjs [demo|village|penderie|programme|ateliers] [--sans-navigateur] ; ports 4380 (essai), 4381 (démonstration), 4382 (démonstration du village), 4383 (démonstration de la penderie), 4384 (programme du jour) et 4385 (ateliers), progressions séparées.
import { spawn } from "node:child_process";
import { createServer } from "node:net";
const special = ["village", "penderie", "programme", "ateliers"].find((n) => process.argv.includes(n)), demo = Boolean(special) || process.argv.includes("demo"), port = Number(process.env.PORT) || (special ? { village: 4382, penderie: 4383, programme: 4384, ateliers: 4385 }[special] : demo ? 4381 : 4380), url = `http://localhost:${port}/`;
const answers = async () => {
  try {
    return (await (await fetch(url, { signal: AbortSignal.timeout(2000) })).text()).includes("Académie");
  } catch {
    return false;
  }
};
const free = () => new Promise((ok) => {
  const probe = createServer().once("error", () => ok(false)).once("listening", () => probe.close(() => ok(true)));
  probe.listen(port, "0.0.0.0");
});
function show() {
  console.log(`\n  ${demo ? "Démonstration prête" : "Essai prêt"} : ${url}\n  Gardez cette fenêtre ouverte. Pour arrêter, fermez-la.\n`);
  if (process.argv.includes("--sans-navigateur")) return;
  const [cmd, args] = process.platform === "win32" ? ["cmd", ["/c", "start", "", url]] : process.platform === "darwin" ? ["open", [url]] : ["xdg-open", [url]];
  spawn(cmd, args, { stdio: "ignore", detached: true }).on("error", () => console.log(`  Ouvrez vous-même cette adresse : ${url}`)).unref();
}
if (await free()) {
  process.env.PORT = String(port);
  if (special) process.env.DEMO = special;
  await import(demo ? "./demo-server.mjs" : "../server/server.js");
  let ready = false;
  for (let i = 0; i < 60 && !(ready = await answers()); i++) await new Promise((r) => setTimeout(r, 250));
  if (ready) show();
  else {
    console.log("  L'application ne répond pas. Fermez cette fenêtre et relancez le fichier.");
    process.exitCode = 1;
  }
} else if (await answers()) {
  console.log("  L'application est déjà lancée dans une autre fenêtre.");
  show();
} else {
  console.log(`  Le port ${port} est pris par un autre programme. Fermez-le, puis relancez ce fichier.`);
  process.exitCode = 1;
}
