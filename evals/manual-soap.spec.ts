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

test("sample analyses stay unavailable while image attachment works", async ({ page, request, baseURL }) => {
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGNgAAIAAAUAAYoz4wAAAAAASUVORK5CYII=",
    "base64",
  );
  const image = `data:image/png;base64,${png.toString("base64")}`;
  for (const [endpoint, payload] of [
    ["/api/analyze-lesion", { image }],
    ["/api/suggest-codes", { soap_note: { assessment: "Acne was ruled out in this synthetic case." } }],
  ] as const) {
    const response = await request.post(endpoint, { data: payload });
    expect(response.status()).toBe(503);
    expect(await response.json()).toEqual({ error: expect.stringMatching(/unavailable/) });
  }

  await page.route("**/*", route =>
    new URL(route.request().url()).origin === baseURL ? route.continue() : route.abort()
  );
  await page.goto("/encounter");
  await page.getByRole("combobox").selectOption("p-002");
  await page.getByRole("button", { name: "Begin Encounter" }).click();
  await expect(page.getByText("Billing code suggestions are unavailable.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Suggest" })).toHaveCount(0);

  await page.locator('input[type="file"]').setInputFiles({
    name: "synthetic.png",
    mimeType: "image/png",
    buffer: png,
  });
  await page.getByRole("button", { name: "Preview attached image" }).click();
  await expect(page.getByText("Image analysis is unavailable.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Analyze" })).toHaveCount(0);
});
