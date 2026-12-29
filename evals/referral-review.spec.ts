import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import holdout from "./referral/intake-holdout.json";

test("referral export requires field review and keeps unsupported fields blank", async ({ page, baseURL }) => {
    await page.route("**/*", route =>
        new URL(route.request().url()).origin === baseURL ? route.continue() : route.abort()
    );
    await page.goto("/");
    const navigation = page.getByRole("link", { name: "Referral Review" });
    await expect(navigation).toHaveAttribute("href", "/referrals");
    await page.goto("/referrals");

    const exportButton = page.getByRole("button", { name: "Export reviewed JSON" });
    const service = page.getByRole("group", { name: "Requested service", exact: true });
    const payer = page.getByRole("group", { name: "Payer", exact: true });
    const authorization = page.getByRole("group", { name: "Prior authorization status", exact: true });
    const callback = page.getByRole("group", { name: "Callback phone", exact: true });

    await expect(exportButton).toBeDisabled();
    await expect(authorization.getByRole("textbox")).toHaveValue("Not required");
    await expect(authorization.getByText("Payer portal · updated response · line 1")).toBeVisible();
    await service.getByRole("radio", { name: "Accept source" }).check();
    await expect(page.getByRole("status")).toHaveText("1 of 4 reviewed");

    await page.getByLabel("Packet", { exact: true }).selectOption("demo-imaging");
    await expect(page.getByRole("status")).toHaveText("0 of 4 reviewed");
    await expect(authorization.getByRole("textbox")).toHaveValue("");
    await expect(authorization.getByText("Current sources disagree")).toBeVisible();
    await expect(authorization.getByText("Prior authorization status: Approved")).toBeVisible();
    await expect(authorization.getByText("Prior authorization status: Pending")).toBeVisible();
    await expect(authorization.getByRole("radio", { name: "Accept source" })).toHaveCount(0);
    await expect(callback.getByRole("textbox")).toHaveValue("");

    await service.getByRole("radio", { name: "Accept source" }).check();
    await payer.getByRole("radio", { name: "Leave blank" }).check();
    await authorization.getByRole("radio", { name: "Leave blank" }).check();
    await expect(exportButton).toBeDisabled();
    await callback.getByRole("radio", { name: "Leave blank" }).check();
    await expect(exportButton).toBeEnabled();

    const [download] = await Promise.all([page.waitForEvent("download"), exportButton.click()]);
    expect(download.suggestedFilename()).toBe("specscribe-demo-imaging-review.json");
    const exported = JSON.parse(await readFile(await download.path(), "utf-8"));
    expect(exported).toEqual({
        schemaVersion: 1,
        packetId: "demo-imaging",
        fields: [
            {
                field: "service", value: "Imaging consultation", review: "accepted",
                sources: [{ documentId: "fax", source: "Referral fax · page 1", line: 1, excerpt: "Requested service: Imaging consultation" }],
            },
            { field: "payer", value: null, sources: [], review: "left_blank", draftStatus: "supported" },
            { field: "authorization", value: null, sources: [], review: "left_blank", draftStatus: "conflict" },
            { field: "callback", value: null, sources: [], review: "left_blank", draftStatus: "missing" },
        ],
    });

    const { expected, ...packet } = holdout.find(({ id }) => id === "ocr-labels")!;
    await page.getByLabel("Import synthetic JSON").setInputFiles({
        name: "held-out-packet.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(packet)),
    });
    await expect(page.getByLabel("Packet", { exact: true })).toHaveValue("import");
    await expect(page.getByRole("status")).toHaveText("0 of 4 reviewed");
    await expect(exportButton).toBeDisabled();
    await expect(service.getByRole("textbox")).toHaveValue(expected.service.value!);
    await expect(service.getByText("Requested serv1ce: Sleep clinic consultation")).toBeVisible();

    await page.getByLabel("Import synthetic JSON").setInputFiles({
        name: "malformed.json", mimeType: "application/json", buffer: Buffer.from("{"),
    });
    await expect(page.getByRole("alert").filter({ hasText: "The file is not valid JSON." })).toHaveText("The file is not valid JSON.");
    await expect(service.getByRole("textbox")).toHaveValue(expected.service.value!);
    await expect(exportButton).toBeDisabled();
});
