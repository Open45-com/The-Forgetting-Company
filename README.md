# The Forgetting Company

Codegeist 2026 · Business Teams · Atlassian Forge

Can a backup finish a subscription credit while the usual owner is away? Rehearse it against the recorded procedure. An undocumented route is an unknown. The exercise measures process outcomes and never scores a colleague.

## Local demo

Use Node 22, npm and a browser. Run in this repository.

```powershell
npm ci
npm run dev
```

Open http://localhost:5174. No credentials, environment file or remote data are needed. Vite refuses to move to another port. Fonts and the illustration ship locally.

### First minute

1. In **Sample mode**, cover for Maya on OPS-248. Select **Invoice and account ID**.
2. Read step 2. Finance approval is required, but the queue and request type are unknown. Optionally **Ask for help**, then **Record blocked step**.
3. **Create linked sample task** records OPS-249 against OPS-248. **Insert sample policy** or write the instruction with all four displayed terms. **Save and retry** updates the simulated DOC-17.
4. Select **Invoice and account ID**, **Finance Ops → Billing exceptions**, then **Approval link and credit amount**. Compare the two attempts.
5. Switch to **Documented control** for the same request with complete instructions from the start. Switch back to review the original run. **Edit scenario** changes the two people, customer, approval team and credit above $250, restarting both runs. **Reset** restores defaults after confirmation.

Sample records and observations live in browser local storage under `tfc.sample.v2`. Use fictional details. Reset only affects this sample. A sample task never reaches Jira. The two cases are independent. A task completes after all three correct actions. Help counts explicit hint requests. Unresolved counts an observed blocker until the retry clears that step. The comparison is one rehearsal, with no claim about real savings. Input validation checks policy terms, not semantic correctness.

## Verification

```powershell
npm test
npm run build
npm run e2e
npm audit
```

Playwright starts or reuses the local server. It defaults to installed Chrome. For bundled Chromium run `npx playwright install chromium` and set `$env:PW_CHANNEL = 'chromium'` first. Tests cover invalid transitions, the retry, the control, edits, persistence, reset, mobile layout, link direction, partial Jira writes, ADF comments and resolver input. Jira tests use fixtures and injected transports. No tenant access is required. The ProseMirror override pins a patched transitive editor dependency.

## Forge path for a later authorized installation

This checkout is unregistered. The manifest intentionally has no app ID. No site installation, Forge lint against a registered app or live Jira transaction has been performed.

1. With permission, use a development Jira Cloud site and the [Forge setup guide](https://developer.atlassian.com/platform/forge/getting-started/). Install the CLI project-locally with `npm install --save-dev @forge/cli`. Authenticate using `npx forge login`. Keep credentials outside the repository.
2. In a checkout for the app owner, run `npm run build`, then `npx forge register` once to generate the app ID. Run `npx forge lint`, `npx forge deploy -e development` and `npx forge install -e development` for the test site and Jira. These steps create external state. Rebuild dist before each deployment.
3. For a real rehearsal, use a sandbox project with issue linking enabled, a standard **Task** type, **Relates** link type and no extra mandatory create fields. The acting user needs Browse, Create Issues, Link Issues and Add Comments as appropriate. Link a credit request to a runbook issue with steps in its description and an approval issue. Use sample mode if site setup is unavailable.
4. Open Apps → The Forgetting Company → Jira. Read the request key. Link direction, status, titles, assignee and description come from Jira. Select the approval reference and runbook, enter the acting backup and log any help requests. These selections are user observations. A status alone does not establish authorization.
5. Enter the exact blocked step. The explicit create action posts a Task in the source project and relates it to the request. If linking fails, retain the displayed key and link manually. Check Jira after an ambiguous network error before retrying. The second write posts the proposed instruction as a comment on the selected runbook, preserving its description. Retry using that instruction and record the outcome yourself. Jira session observations are transient. Only Jira writes persist remotely. The app does not change existing assignments, permissions or accounts, transition work items or issue credits.

The [Jira global page](https://developer.atlassian.com/platform/forge/manifest-reference/modules/jira-global-page/) serves Vite Custom UI. The bridge invokes a Forge resolver using the current user's permissions for [issues](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/), [links](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issue-links/) and [comments](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issue-comments/). Only visible direct links and plain description text are used. The Jira path is a manual rehearsal, separate from the scripted sample quiz.

### Integration and submission boundaries

[Teamwork Graph](https://developer.atlassian.com/platform/teamwork-graph/) could expand evidence to connected documents. A [Rovo agent](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-agent/) could prompt a backup one step at a time. Both need a suitable tenant to validate access and behavior. Neither is enabled or claimed here.

The [Codegeist rules](https://codegeist2026.devpost.com/rules) require a functioning Forge project, judge installation access and setup instructions. A later release needs a verified clean-site installation, [sharing link](https://developer.atlassian.com/platform/forge/distribute-your-apps/#start-sharing-your-app), public YouTube walkthrough under five minutes and submission text covering the category and technology. Local tests alone do not establish submission readiness.
