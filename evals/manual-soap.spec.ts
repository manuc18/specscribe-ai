import { expect, test } from "@playwright/test";

test("manual SOAP sections survive saving and reopening a draft", async ({ page, baseURL }) => {
  await page.route("**/*", route =>
    new URL(route.request().url()).origin === baseURL ? route.continue() : route.abort()
  );

  await page.goto("/encounter");
  // Built-in synthetic patient in an empty Playwright context.
  await page.getByRole("combobox").selectOption("p-002");
  await page.getByRole("button", { name: "Begin Encounter" }).click();
  await expect(page.getByText("Automated drafting is unavailable.", { exact: false })).toBeVisible();
  await expect(page.getByRole("button", { name: /generate/i })).toHaveCount(0);

  const sections = {
    Subjective: "Synthetic patient denies acne.",
    Objective: "No examination performed.",
    Assessment: "No diagnosis recorded.",
    Plan: "No treatment discussed.",
  };
  for (const [title, text] of Object.entries(sections)) {
    await page.getByText(title, { exact: true }).locator("..").getByRole("textbox").fill(text);
  }

  await page.getByRole("button", { name: "Save Draft" }).click();
  await expect(page.getByText("Encounter saved as draft")).toBeVisible();
  await page.goto("/");
  await page.getByRole("link", { name: /p-002.*draft/i }).click();
  await page.waitForURL("/encounter/*");
  await page.reload();

  await expect(page.getByText("draft", { exact: true })).toBeVisible();
  await expect(page.getByText("p-002", { exact: true })).toBeVisible();
  for (const [title, text] of Object.entries(sections)) {
    const heading = page.getByRole("heading", { name: new RegExp(`^${title}$`, "i") });
    await expect(heading.locator("..").locator("p")).toHaveText(text);
  }
});
