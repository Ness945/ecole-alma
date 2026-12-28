// Passe par une porte de l'accueil si l'accueil est affiché ; sans effet ailleurs.
export async function door(page, action) {
  await page.locator("main").first().waitFor();
  const target = page.locator(`.garden-door[data-action="${action}"]`);
  if (await target.count()) await target.click();
}
