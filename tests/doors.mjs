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
// Après une erreur, « Un autre défi » n'apparaît qu'une fois les petites étapes finies ou l'explication demandée.
export async function explained(page) {
  const skip = page.locator('[data-action="step-skip"]');
  if (await skip.count()) await skip.first().click();
}
export async function nextOne(page) {
  await explained(page);
  await page.locator('[data-action="next"]').first().click();
}
// Un objet se trouve dans son rayon, replié tant qu'on ne l'ouvre pas.
export async function pick(page, id) {
  const item = page.locator(`[data-action="rpg-preview"][data-id="${id}"]`);
  if (!(await item.isVisible())) await page.locator(`.shop-group:has([data-id="${id}"]) > summary`).click();
  await item.click();
}
// Espace parent : ouvre les rubriques repliées.
export async function unfold(page) {
  for (const fold of await page.locator(".parent-fold > summary").all()) if (await fold.evaluate((x) => !x.parentElement.open)) await fold.click();
}
// Une leçon se trouve dans la page de sa matière.
export async function openLesson(page, id, subject = "Mathématiques") {
  await door(page, "missions");
  await page.locator(`.subject-tile[data-subject="${subject}"]`).click();
  for (const fold of await page.locator(".course-fold:not([open]) > summary").all()) await fold.click();
  await page.locator(`.course-card[data-id="${id}"]`).click();
}
// Espace parent : va dans un onglet, rubriques ouvertes.
export async function tab(page, id) {
  await page.locator(`.parent-tabs [data-tab="${id}"]`).click();
  await unfold(page);
}
// Ajoute un devoir comme le ferait le parent. fields : { title, text, words, author, due, skill }
export async function addTask(page, kind, fields) {
  if (!(await page.locator('.parent-tabs [data-tab="school"][aria-pressed="true"]').count())) await page.locator('.parent-tabs [data-tab="school"]').click();
  await page.locator(".task-add").click();
  await page.locator(`[data-action="task-kind"][data-kind="${kind}"]`).click();
  for (const [name, value] of Object.entries(fields)) {
    const field = page.locator(`#task-form [name="${name}"]`);
    if (name === "skill") await field.selectOption(value);
    else await field.fill(value);
  }
  await page.locator("#task-form button.primary").click();
  await page.locator(".task-add").waitFor();
}
