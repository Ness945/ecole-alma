// Passe par une porte de l'accueil si l'accueil est affiché ; sans effet ailleurs.
export async function door(page, action) {
  await page.locator("main").first().waitFor();
  const target = page.locator(`.garden-door[data-action="${action}"]`);
  if (await target.count()) await target.click();
  if (action === "missions") await more(page);
}
// « D'autres missions » est replié dans « J'apprends » : les parcours l'ouvrent comme le ferait l'enfant.
export async function more(page) {
  const folded = page.locator(".more-missions:not([open]) > summary");
  if (await folded.count()) await folded.click();
}
