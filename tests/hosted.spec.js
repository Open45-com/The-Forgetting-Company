import { test, expect } from "@playwright/test";
async function setup(page, width = 1100, mode = "cases") {
  await page.setViewportSize({ width: width + 4, height: 1100 });
  await page.route("https://forge.test/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/")
      return route.fulfill({
        contentType: "text/html",
        body:
          '<body style="margin:0"><iframe src="/index.html" width="' +
          width +
          '" height="1096"></iframe></body>',
      });
    if (!/^\/(index\.html|assets\/[\w.-]+)$/.test(path)) return route.abort();
    return route.fulfill({ path: "dist" + path });
  });
  await page.addInitScript((mode) => {
    window.calls = [];
    window.__bridge = {
      callBridge: async (method, args) => {
        window.calls.push([method, args]);
        if (method === "getContext")
          return { siteUrl: "https://fixture.atlassian.net" };
        if (method === "openRovo") return true;
        if (method !== "invoke") return;
        const { functionKey, payload } = args;
        const cases = [
          {
            key: "BIZ-12",
            title: "Subscription adjustment · Northstar Studio",
            count: 3,
            scenario: "Leave rehearsal",
          },
          {
            key: "BIZ-22",
            title: "Subscription adjustment · Atlas Coffee",
            count: 3,
            scenario: "Documented control",
          },
        ];
        if (functionKey === "discover") {
          if (mode === "denied") throw Error("403");
          return mode === "cases" ? cases : [];
        }
        if (functionKey === "workspace") {
          const control = payload.key === "BIZ-22";
          const items = [
            "Subscription adjustment runbook",
            "Finance approval request",
            "Renewal follow-up",
          ].map((title, i) => ({
            key: "BIZ-" + ((control ? 23 : 13) + i),
            title,
            relation: "relates to",
            owner: ["Priya Rao", "Emi Lee", "Sam Smith"][i],
            via: i === 2 ? "Jira + Teamwork Graph" : "Jira",
            status: "In progress",
            excerpt: i
              ? "Review invoice details."
              : "1. Check invoice and account ID.\n2. " +
                (control
                  ? "Send to Finance Ops → Billing exceptions."
                  : "Obtain approval for credits above $250.") +
                "\n3. Record amount and approval link.",
          }));
          return {
            key: payload.key,
            title: cases[Number(control)].title,
            owner: "Maya Chen",
            description: "Process a $480 credit against the annual plan.",
            links: items,
            report: {
              items,
              pages: [
                {
                  id: "67",
                  title: "Invoice checklist",
                  excerpt: "Verify the billing account before making a change.",
                  version: 2,
                },
              ],
              questions: [],
              graph: "visible",
              confluence: "visible",
            },
          };
        }
        if (functionKey === "read")
          return { description: "Complete procedure" };
        if (functionKey === "gap") return { key: "BIZ-41", linked: true };
        if (functionKey === "instruction") return { id: "77" };
      },
    };
  }, mode);
  await page.goto("https://forge.test/");
  const frame = page.frameLocator("iframe");
  const click = (name) => frame.getByRole("button", { name }).click();
  const calls = () => page.frames()[1].evaluate(() => window.calls);
  return { frame, click, calls };
}
test("production iframe guides an entirely clickable rehearsal, review, repair and control", async ({
  page,
}) => {
  const { frame, click, calls } = await setup(page);
  const answer = async () => {
    await click(/^Use “/);
    await click("Record my response");
  };
  await expect(frame.getByText("Choose a handover")).toBeVisible();
  await expect(frame.locator(".case")).toHaveCount(2);
  await page.screenshot({ path: ".local/discovery.png" });
  await click(/BIZ-12/);
  await expect(frame.locator(".evidence details")).toHaveCount(4);
  await expect(
    frame.locator(".evidenceBar").getByText(/Teamwork Graph · visible/),
  ).toBeVisible();
  await click("Rehearse with Rovo");
  await expect
    .poll(async () => (await calls()).find(([m]) => m === "openRovo")?.[1])
    .toMatchObject({
      agentKey: "handover-coach",
      prompt: expect.stringContaining("BIZ-12"),
    });
  await click("Priya Rao");
  await answer();
  await page.screenshot({ path: ".local/attempt.png" });
  await click("Log a help request");
  await click("I’m blocked here");
  await click("Record blocker locally");
  await expect(frame.getByText(/Step 2 · Route approval/)).toBeVisible();
  await click("Review linked Jira task");
  await click("Cancel");
  expect((await calls()).some(([, a]) => a?.functionKey === "gap")).toBe(false);
  await click("Review linked Jira task");
  await click("Confirm write");
  await click("Insert example for review");
  await click("Review comment on BIZ-13");
  expect(
    (await calls()).some(([, a]) => a?.functionKey === "instruction"),
  ).toBe(false);
  await click("Confirm write");
  await expect(frame.getByText(/Comment 77 on/)).toBeVisible();
  await click("Retry blocked step");
  await expect(frame.locator(".outcomes")).toContainText("1 → 1");
  await answer();
  await answer();
  await expect(frame.locator(".outcomes")).toContainText("0 → 0");
  await click("I completed this rehearsal");
  await expect(frame.locator(".outcomes")).toContainText("0 → 1");
  await expect(frame.locator(".outcomes")).toContainText("1 → 0");
  await click("Compare another handover");
  await click(/BIZ-22/);
  await click(/^Me$/);
  await answer();
  await answer();
  await answer();
  await click("I completed this rehearsal");
  await click("Compare another handover");
  await expect(frame.locator(".history .outcomes")).toHaveCount(2);
  expect(
    (await calls())
      .filter(([m]) => m === "invoke")
      .map(([, a]) => a.functionKey),
  ).toEqual(["discover", "workspace", "gap", "instruction", "workspace"]);
});
test("empty or denied search offers practice and a manual key without writes", async ({
  page,
}) => {
  for (const mode of ["empty", "denied"]) {
    const { frame, click, calls } = await setup(page, 390, mode);
    await expect(
      frame.getByText(
        mode === "empty"
          ? "Start with a practice handover"
          : "Recent work unavailable",
      ),
    ).toBeVisible();
    await click("Try sample handover");
    await expect(frame.getByText("What should you check first?")).toBeVisible();
    expect((await calls()).filter(([m]) => m === "invoke")).toHaveLength(1);
    await page.unrouteAll();
  }
});
test("mobile evidence and arbitrary keys, backup and observations", async ({
  page,
}) => {
  const { frame, click } = await setup(page, 375);
  await frame.getByLabel("Work item key").fill("CUSTOM-91");
  await click("Read work item");
  await frame.getByLabel("Backup owner").fill("Alex");
  await frame.getByLabel("Your response").fill("I would verify account 88.");
  await click("Record my response");
  await click("I’m blocked here");
  await frame.getByLabel(/Observed blocker/).fill("Who signs off the renewal?");
  await click("Record blocker locally");
  await expect(frame.getByText(/Who signs off/)).toBeVisible();
  expect(
    await page.frames()[1].evaluate(() => document.body.scrollWidth),
  ).toBeLessThanOrEqual(375);
  await page.screenshot({ path: ".local/mobile.png" });
});
