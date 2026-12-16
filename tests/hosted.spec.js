import { readFileSync } from "node:fs";
import { discoverRows } from "../src/rehearsal.js";
import { inspect } from "../src/evidence.js";
import { routeEvidence } from "../src/routes.js";
import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.exposeFunction("inspectRoute", routeEvidence);
});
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
        if (mode === "clean") return window.cleanRead(functionKey, payload);
        const cases = [
          {
            key: "BIZ-12",
            ownerId: "a",
            owner: "Maya",
            title: "Subscription adjustment · Northstar Studio",
            count: 3,
            scenario: "Leave rehearsal",
          },
          {
            key: "BIZ-22",
            ownerId: "b",
            owner: "Sam",
            title: "Subscription adjustment · Atlas Coffee",
            count: 3,
            scenario: "Documented control",
          },
        ];
        if (functionKey === "discover") {
          if (mode === "denied") throw Error("403");
          if (mode === "gallery")
            return [
              ...cases,
              ...[31, 35, 39, 43, 47, 51, 55].map((n) => ({
                key: "BIZ-" + n,
                title: "Purchase order and renewal notice " + n,
                scenario: "Leave rehearsal",
                count: 3,
              })),
            ];
          return mode === "cases" ? cases : [];
        }
        if (functionKey === "workspace") {
          const control = payload.key === "BIZ-22";
          const purchase = payload.key === "BIZ-55";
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
                  ? "Open the DEALS-EXCEPTIONS queue, select Deal Desk review, attach the supporting record and wait for a decision."
                  : "Obtain approval for credits above $250.") +
                "\n3. Record amount and approval link.",
          }));
          if (purchase) {
            items[0].title = "Procurement runbook";
            items[0].excerpt =
              "Match the purchase order with the renewal notice.\nConfirm approval.\nRecord the contract reference.";
            items[1].title = "Renewal decision";
            items[1].excerpt =
              "Escalate renewals to the contract desk with the purchase order.";
            items[2].excerpt = "Archive the notice.";
          } else
            items[1].excerpt =
              "Send exceptions to the regional review portal with the supporting documents.";
          if (payload.key === "BIZ-99") {
            items[0].excerpt =
              "Verify the partner notice.\nGet Channels sign-off before proceeding.\nRecord the decision.";
            items[1].excerpt = "Obtain approval from Channels.";
            items[0].instruction = {
              id: "84900",
              text: "Submit the agreement to the CHANNELS-DEMO queue for Channels sign-off (fictional route for rehearsal BIZ-41 only).",
            };
          }
          if (payload.check)
            items.push({
              key: "BIZ-41",
              title: "Document procedure",
              relation: "relates to",
              via: "Jira",
            });
          const work = {
            key: payload.key,
            commentCheck: payload.check ? "matches" : undefined,
            title: purchase
              ? "Purchase order and renewal notice"
              : cases[Number(control)].title,
            owner: "Maya Chen",
            description: purchase
              ? "Verify the renewal notice."
              : "Process a $480 credit against the annual plan.",
            links: items,
            report: {
              items,
              pages: [
                {
                  id: "67",
                  title: purchase ? "Renewal checklist" : "Invoice checklist",
                  excerpt: purchase
                    ? "Review purchase order."
                    : "Verify the billing account before making a change.",
                  version: 2,
                },
              ],
              questions: [],
              graph: "visible",
              confluence: "visible",
            },
          };
          work.report.route = await window.inspectRoute({
            ...work.report,
            source: { key: work.key, excerpt: work.description },
          });
          return work;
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
    await frame.locator(".quotes button").first().click();
    await click("Record my response");
  };
  await expect(frame.getByText("Choose a handover")).toBeVisible();
  await expect(frame.locator(".case")).toHaveCount(2);
  await page.screenshot({ path: ".local/discovery.png" });
  await click(/BIZ-12/);
  await expect(frame.locator(".routeCheck")).toContainText(
    "regional review portal",
  );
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
  await click("Route missing");
  await click("Record blocker locally");
  await expect(frame.getByText(/Step 2 · Check the decision/)).toBeVisible();
  await click("Review linked Jira task");
  await click("Cancel");
  expect((await calls()).some(([, a]) => a?.functionKey === "gap")).toBe(false);
  await click("Review linked Jira task");
  await click("Confirm write");
  await click(/Send exceptions to the regional review portal/);
  await click("Review comment on BIZ-13");
  expect(
    (await calls()).some(([, a]) => a?.functionKey === "instruction"),
  ).toBe(false);
  await click("Confirm write");
  await expect(frame.getByText(/Comment 77 on/)).toBeVisible();
  await click("Retry blocked step");
  await expect(frame.locator(".checks")).toContainText(
    "saved text matches Jira",
  );
  await expect(frame.locator(".checks")).toContainText(
    "newly visible Jira link",
  );
  await expect(frame.locator(".checks")).toContainText("v2 unchanged");
  await expect(frame.locator(".outcomes")).toContainText("1 → 1");
  await answer();
  await answer();
  await expect(frame.locator(".outcomes")).toContainText("0 → 0");
  await click("I completed this rehearsal");
  await expect(frame.locator(".outcomes")).toContainText("0 → 1");
  await expect(frame.locator(".outcomes")).toContainText("1 → 0");
  await click("Compare another handover");
  await click(/BIZ-22/);
  await expect(frame.locator(".routeCheck")).toContainText(
    "BIZ-23 · DEALS-EXCEPTIONS queue",
  );
  await page.screenshot({ path: ".local/control-route.png" });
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
  ).toEqual([
    "discover",
    "workspace",
    "gap",
    "instruction",
    "workspace",
    "workspace",
  ]);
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

test("gallery keeps both cases, expands to a non-billing case and cites its own repair", async ({
  page,
}) => {
  const { frame, click } = await setup(page, 1080, "gallery");
  await expect(frame.locator(".case")).toHaveCount(6);
  await expect(frame.locator(".case").nth(1)).toContainText(
    "Documented control",
  );
  await click(/Show more/);
  await click(/BIZ-55/);
  await click(/^Me$/);
  await expect(frame.locator(".exercise")).not.toContainText(
    /invoice|billing|finance ops/i,
  );
  await click(/Match the purchase order with the renewal notice/);
  await click("Record my response");
  await click("I’m blocked here");
  await click("Route missing");
  await click("Record blocker locally");
  await click("Review linked Jira task");
  await click("Confirm write");
  await click(/Escalate renewals to the contract desk/);
  await expect(frame.getByLabel("Instruction for BIZ-13")).toHaveValue(
    "BIZ-14 · Escalate renewals to the contract desk with the purchase order.",
  );
  await page.screenshot({ path: ".local/purchase.png" });
});
test("short iframe scrolls to the question and keeps the human's route observation editable", async ({
  page,
}) => {
  const { frame, click, calls } = await setup(page, 880);
  await page.locator("iframe").evaluate((el) => (el.height = "480"));
  await page.setViewportSize({ width: 884, height: 484 });
  await frame.getByLabel("Work item key").fill("BIZ-99");
  await click("Read work item");
  await expect(frame.locator(".routeCheck")).toContainText(
    "No explicit submission destination found in visible evidence.",
  );
  await expect(frame.locator(".routeCheck")).toContainText(
    "restricted to BIZ-41 only",
  );
  await click(/^Me$/);
  await click("I’m blocked here");
  await expect(
    frame.getByRole("button", { name: "Verification criteria unclear" }),
  ).toBeVisible();
  await click("Back to response");
  await frame.locator(".quotes button").first().click();
  await click("Record my response");
  const next = frame.getByRole("heading", {
    name: "What decision or approval is needed?",
  });
  await expect(next).toBeFocused();
  await expect(frame.locator(".quotes button").first()).toBeDisabled();
  await expect(frame.locator(".quotes button").first()).toContainText(
    "fictional route for rehearsal BIZ-41 only",
  );
  await expect
    .poll(() => next.evaluate((n) => n.getBoundingClientRect().top))
    .toBeLessThan(80);
  await expect(next).toBeInViewport({ ratio: 1 });
  await click("I’m blocked here");
  await expect(frame.getByLabel(/Observed blocker/)).toHaveValue("");
  await expect(
    frame.getByRole("button", { name: "Record blocker locally" }),
  ).toBeDisabled();
  await click("Approver unclear");
  await expect(frame.getByLabel(/Observed blocker/)).toHaveValue(
    /who can approve/,
  );
  await click("Required evidence unclear");
  await expect(frame.getByLabel(/Observed blocker/)).toHaveValue(
    /what evidence/,
  );
  await click("Other");
  await expect(frame.getByLabel(/Observed blocker/)).toHaveValue("");
  await click("Route missing");
  const text = await frame.getByLabel(/Observed blocker/).inputValue();
  expect(text).toContain("where to submit");
  expect(text).toContain("Source: BIZ-99");
  expect(text).toContain("Evidence: BIZ-13");
  expect(text).not.toMatch(/who can approve|what decision|queue/i);
  await expect(
    frame.getByText(/Evidence · BIZ-13 · Get Channels sign-off/),
  ).toBeVisible();
  await page.screenshot({ path: ".local/compact-observation.png" });
  await click("Record blocker locally");
  await click("Review linked Jira task");
  await click("Cancel");
  await click("Edit observation");
  await frame
    .getByLabel(/Observed blocker/)
    .fill(
      "Channels sign-off is documented. Where do I submit it? BIZ-99 / BIZ-13",
    );
  await click("Save observation");
  await click("Review linked Jira task");
  await expect(frame.getByRole("dialog")).toContainText(
    "Channels sign-off is documented.",
  );
  expect((await calls()).some(([, a]) => a?.functionKey === "gap")).toBe(false);
  await click("Confirm write");
  await expect(frame.getByText(/No matching instruction/)).toBeVisible();
  await expect(
    frame.getByRole("button", { name: "Review comment on BIZ-13" }),
  ).toBeDisabled();
  await click("Retry without another write");
  await expect(next).toBeFocused();
  await expect(next).toBeInViewport({ ratio: 1 });
  await frame
    .getByLabel("Your response")
    .fill("I would request Channels sign-off.");
  await click("Record my response");
  await expect(
    frame.getByRole("heading", {
      name: "What would you record when finished?",
    }),
  ).toBeInViewport({ ratio: 1 });
  await click("I’m blocked here");
  await click("Destination unclear");
  await expect(frame.getByLabel(/Observed blocker/)).toHaveValue(
    /where to record the outcome/,
  );
});
test("clean-site guide works from unlabeled Jira records through cancel, read-only retry and matched control", async ({
  page,
}) => {
  const rows = readFileSync(
    new URL("../docs/CLEAN-SITE.md", import.meta.url),
    "utf8",
  )
    .split(/\r?\n/)
    .filter((line) => /^\|\s*[A-D]\s*\|/.test(line))
    .map((line, i) => {
      const [, ref, title, description] = line.split("|").map((s) => s.trim());
      return {
        ref,
        title,
        description,
        key: "LAB-" + (i + 1),
        id: String(i + 1),
      };
    });
  expect(rows.map((row) => row.ref)).toEqual(["A", "B", "C", "D"]);
  expect(rows[0].description).toBe(rows[1].description);
  const instruction =
    "Open the DEALS-EXCEPTIONS queue, select Deal Desk review, attach the supporting record and wait for a decision.";
  expect(rows[3].description.replace(instruction + " ", "")).toBe(
    rows[2].description,
  );
  const records = rows.map((row, i) => {
    const linked = rows[(i + 2) % 4];
    return {
      ...row,
      links: [{ key: linked.key, title: linked.title, relation: "relates to" }],
    };
  });
  let offline = false;
  await page.exposeFunction("cleanRead", async (name, payload) => {
    if (name === "discover")
      return discoverRows(
        records.map((r) => ({
          key: r.key,
          fields: { summary: r.title, issuelinks: r.links, labels: [] },
        })),
      );
    if (name !== "workspace") throw Error("Unexpected operation");
    const read = async (key) => records.find((r) => r.key === key);
    const report = await inspect(payload.key, {
      read,
      related: read,
      cloud: () => "sandbox",
      remote: async () => [],
      latest: async () => undefined,
      graph: async () =>
        offline
          ? Response.json({}, { status: 503 })
          : Response.json({ data: { jiraWorkItemHierarchy: { edges: [] } } }),
    });
    return { ...(await read(payload.key)), report };
  });
  const { frame, click, calls } = await setup(page, 920, "clean");
  await expect(frame.locator(".case")).toHaveCount(4);
  await click("Refresh");
  await click(/Recent work .*4$/);
  await click(/Credit adjustment A/);
  await click(/^Me$/);
  await expect(frame.getByLabel(/Runbook .*suggested/)).toHaveValue("LAB-3");
  await expect(frame.getByLabel(/Approval reference/)).toHaveValue("");
  await click(/View evidence/);
  await expect(frame.locator(".routeCheck")).toContainText(
    "No explicit submission destination found",
  );
  await expect(frame.locator(".evidence")).toContainText(
    "Confluence · unknown",
  );
  const verify = async () => {
    await click(/Check invoice INV-17 and account AC-8/);
    await click("Record my response");
  };
  await verify();
  await click("I’m blocked here");
  await click("Route missing");
  await expect(frame.getByLabel("Observed blocker")).toHaveValue(
    /Source: LAB-1 .*Evidence: LAB-3/,
  );
  await click("Record blocker locally");
  await click("Review linked Jira task");
  await click("Cancel");
  offline = true;
  await click("Retry without another write");
  await expect(frame.locator(".checks")).toContainText(
    "runbook excerpt unchanged",
  );
  await expect(frame.locator(".routeCheck")).toContainText(
    "Incomplete access or coverage",
  );
  await expect(frame.locator(".evidence")).toContainText(
    "Direct links come from Jira REST",
  );
  await click("All handovers");
  await click(/Credit adjustment B/);
  await click(/^Me$/);
  await expect(frame.locator(".routeCheck")).toContainText(
    "LAB-4 · DEALS-EXCEPTIONS queue",
  );
  await expect(frame.locator(".routeCheck")).toContainText(
    "Some evidence could not be checked",
  );
  await verify();
  await expect(frame.locator(".quotes button").first()).toContainText(
    instruction,
  );
  expect(
    (await calls())
      .filter(([m]) => m === "invoke")
      .map(([, a]) => a.functionKey),
  ).toEqual(["discover", "discover", "workspace", "workspace", "workspace"]);
});
test("leave coverage checks multiple records without a Jira write", async ({
  page,
}) => {
  const { frame, click, calls } = await setup(page, 820);
  await frame.locator(".coverage summary").click();
  await click("Check 2 handovers");
  await expect(frame.locator(".coverage")).toContainText("2 routes to verify");
  await expect(frame.locator(".coverRow").last()).toContainText(
    "DEALS-EXCEPTIONS",
  );
  expect(
    (await calls())
      .filter(([m, a]) => m === "invoke")
      .map(([, a]) => a.functionKey),
  ).toEqual(["discover", "workspace", "workspace"]);
  await frame.locator(".coverage select").selectOption("a");
  await expect(frame.locator(".coverRow")).toHaveCount(1);
  await expect(frame.locator(".coverRow")).toContainText("BIZ-12");
});
