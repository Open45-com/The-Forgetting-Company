import { test, expect } from "@playwright/test";
test("production iframe uses Forge bridge, launches agent and requires both confirmations", async ({
  page,
}) => {
  await page.route("https://forge.test/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/")
      return route.fulfill({
        contentType: "text/html",
        body: '<iframe src="/index.html" width="1100" height="850"></iframe>',
      });
    if (!/^\/(index\.html|assets\/[\w.-]+)$/.test(path)) return route.abort();
    return route.fulfill({ path: "dist" + path });
  });
  await page.addInitScript(() => {
    window.calls = [];
    window.__bridge = {
      callBridge: async (method, args) => {
        window.calls.push([method, args]);
        if (method === "getContext")
          return { siteUrl: "https://demo.atlassian.net" };
        if (method === "openRovo") return true;
        if (method !== "invoke") return;
        switch (args.functionKey) {
          case "workspace":
            return {
              key: "OPS-8",
              title: "Subscription adjustment",
              owner: "Sam",
              links: [
                {
                  key: "DOC-4",
                  title: "Billing runbook",
                  relation: "references",
                },
              ],
              report: {
                items: [],
                pages: [],
                questions: ["Who covers?"],
                graph: "unknown",
                confluence: "unavailable",
              },
            };
          case "read":
            return {
              key: "DOC-4",
              title: "Billing runbook",
              description: "Check invoice",
            };
          case "gap":
            return { key: "OPS-9", linked: true };
          case "instruction":
            return { id: "77" };
        }
      },
    };
  });
  await page.goto("https://forge.test/");
  const frame = page.frameLocator("iframe");
  const click = (name) => frame.getByRole("button", { name }).click();
  await frame.getByLabel("Work item key").fill("OPS-8");
  await click("Read work item");
  await click("Rehearse with Rovo");
  const calls = () => page.frames()[1].evaluate(() => window.calls);
  await expect
    .poll(async () => (await calls()).find(([m]) => m === "openRovo")?.[1])
    .toMatchObject({
      agentKey: "handover-coach",
      prompt: expect.stringContaining("OPS-8"),
    });
  await click(/references/);
  await frame.getByLabel(/Observed blocker/).fill("Step 2 · where to route?");
  await click(/Create Jira Task/);
  await click("Cancel");
  expect((await calls()).some(([, a]) => a?.functionKey === "gap")).toBe(false);
  await click(/Create Jira Task/);
  await click("Confirm write");
  await frame.getByLabel("Instruction for DOC-4").fill("Use finance queue");
  await click(/Post Jira comment/);
  expect(
    (await calls()).some(([, a]) => a?.functionKey === "instruction"),
  ).toBe(false);
  await click("Confirm write");
  await expect(frame.getByText(/Comment 77 added/)).toBeVisible();
  expect(
    (await calls())
      .filter(([m]) => m === "invoke")
      .map(([, a]) => a.functionKey),
  ).toEqual(["workspace", "read", "gap", "instruction"]);
});
