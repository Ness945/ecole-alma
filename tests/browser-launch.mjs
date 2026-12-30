// Lance le navigateur des parcours Playwright. Par défaut : Microsoft Edge (comme avant).
// Autres environnements : PLAYWRIGHT_EXECUTABLE=/chemin/vers/chrome  ou  PLAYWRIGHT_CHANNEL=chrome
export function launch(chromium) {
  const executablePath = process.env.PLAYWRIGHT_EXECUTABLE;
  const channel =
    process.env.PLAYWRIGHT_CHANNEL ?? (executablePath ? undefined : "msedge");
  return chromium.launch({
    headless: true,
    // Permet à WebGL de fonctionner sans carte graphique (château 3D) dans les environnements sans GPU.
    args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
    ...(executablePath ? { executablePath } : {}),
    ...(channel ? { channel } : {}),
  });
}

// Reconstruire exactement le défi affiché, avec son format et le niveau figés.
// L'import relatif fonctionne aussi sur GitHub Pages et dans les essais hors ligne.
export function currentQuestion(page) {
  return page.evaluate(async () => {
    const state = JSON.parse(localStorage.getItem("academie.save.v2"));
    const { questionAt } = await import(new URL("js/revision.js", document.baseURI).href);
    return questionAt(state);
  });
}
