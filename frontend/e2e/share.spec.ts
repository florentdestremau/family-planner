import { expect, type Page, test } from "@playwright/test";
import { createStay, expectNoHorizontalScroll, loginAs, openAdmin } from "./helpers";

interface SharedPayload {
  title?: string;
  text?: string;
  url?: string;
}

/** Remplace la feuille de partage du navigateur par un espion, comme le ferait un téléphone. */
async function stubShare(page: Page) {
  await page.addInitScript(() => {
    const calls: { title?: string; text?: string; url?: string }[] = [];
    Object.defineProperty(window, "shareCalls", { value: calls, configurable: true });
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: (data: { title?: string; text?: string; url?: string }) => {
        calls.push(data);
        return Promise.resolve();
      },
    });
  });
}

/** Navigateur sans partage natif : on doit obtenir la fenêtre avec le lien à copier. */
async function removeShare(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
  });
}

async function sharedPayload(page: Page): Promise<SharedPayload> {
  return page.evaluate(() => (window as unknown as { shareCalls: SharedPayload[] }).shareCalls[0] ?? {});
}

test("partager un séjour ouvre la feuille native avec le bon lien", async ({ page, request }) => {
  const stay = await createStay(request, "Partage e2e");
  await stay.person("Alice");
  await stubShare(page);
  await loginAs(page, stay.url, "Alice");

  await page.getByRole("button", { name: "Partager", exact: true }).click();
  await expect.poll(async () => (await sharedPayload(page)).url).not.toBeUndefined();

  const payload = await sharedPayload(page);
  const origin = await page.evaluate(() => window.location.origin);
  expect(payload.title).toBe("Partage e2e");
  expect(payload.text).toContain("du vendredi 30 octobre au dimanche 1 novembre");
  expect(payload.text).toContain("Retrouve le programme");
  expect(payload.url).toBe(`${origin}${stay.url}`);
  await expectNoHorizontalScroll(page);
});

test("sans partage natif, la fenêtre donne le lien à copier", async ({ page, context, request }) => {
  const stay = await createStay(request, "Partage copie e2e");
  await stay.person("Alice");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await removeShare(page);
  await loginAs(page, stay.url, "Alice");

  await page.getByRole("button", { name: "Partager", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Partager le séjour" });
  await expect(dialog).toBeVisible();
  const link = page.getByLabel("Lien du séjour");
  await expect(link).toHaveValue(new RegExp(`/s/${stay.slug}$`, "u"));

  // Le lien a le focus : Échap ferme la fenêtre.
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  await page.getByRole("button", { name: "Partager", exact: true }).click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Copier le lien" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(`/s/${stay.slug}`);

  await dialog.getByRole("button", { name: "Fermer" }).click();
  await expect(dialog).toHaveCount(0);
});

test("l'organisateur partage le lien famille, jamais le lien avec la clé", async ({ page, request }) => {
  const stay = await createStay(request, "Partage orga e2e");
  await stay.person("Alice");
  await stubShare(page);
  await openAdmin(page, stay.slug, stay.key);

  await page.getByRole("button", { name: "Partager le lien famille", exact: true }).click();
  await expect.poll(async () => (await sharedPayload(page)).url).not.toBeUndefined();

  const payload = await sharedPayload(page);
  const origin = await page.evaluate(() => window.location.origin);
  expect(payload.url).toBe(`${origin}${stay.url}`);
  expect(payload.url).not.toContain("key=");
});
