# The Forgetting Company

When Forge reports `OperationNotSupported` for the hierarchy filter, Jira supplies the links. The app checks up to five linked titles through Teamwork Graph `objects` as the viewer. A verified title requires a matching site, issue ID, key and summary. It confirms the record title only. Jira remains the source of the relationship.

Codegeist 2026 · Business Teams · Atlassian Forge

Can a backup finish a subscription credit while the usual owner is away? Rehearse it against the recorded procedure. An undocumented route is an unknown. The exercise measures process outcomes and never scores a colleague.

## Rehearse leave across several requests

In Jira, expand **Plan leave cover**. Pick an assignee or keep the mixed list, then check up to six visible items. This reads the same evidence as each individual rehearsal. No assignment changes or Jira writes occur during the scan.

Open a row, rehearse the work, and return to the same group. Recheck after a documentation change to see which route statuses changed. A candidate still needs human verification. Limited evidence is shown separately. Completion counts only the backup's explicit attestation in this session. The results cover a discovery sample, not the person's entire workload.

## Primary demo in Jira

**New site or no labels?** Follow the [first-minute guide](docs/CLEAN-SITE.md) for the sample, a visible Jira key or a matched pair of requests with one runbook each.

Open **Jira → Apps → The Forgetting Company**. Choose a discovered **Leave rehearsal** or **Documented control**, select **Me**, then **Rehearse with Rovo**. A manual key and a clearly labeled sample exercise remain available on empty installs. The production Custom UI loads the Jira workspace first. The Handover Rehearsal Coach calls the same read-only evidence action exposed by Atlassian MCP. The global page asks for confirmation before creating a linked documentation task or posting an instruction to a linked Jira runbook.

Start with the [90-second judge walkthrough and live evidence](SUBMISSION.md). Use the [live demo guide](docs/LIVE-DEMO.md) for sandbox data, the exact Rovo prompt, Graph and permission checks, scope requirements and remaining live proof. See the [Marketplace checklist and listing draft](docs/MARKETPLACE.md) before changing distribution or licensing.

Central setup owns the registered Forge ID, authentication, deployment and installation. This repository includes the implementation and offline verification. The live test lead verified the development UI, Rovo and a Studio draft on the opening cases, plus Jira write-back and retrieval on a separate case. Fresh-site installation, restricted-user checks and Marketplace eligibility remain open.

## Offline development demo

Use Node 22, npm and a browser. Run in this repository.

```powershell
npm ci
npm run dev
```

Open http://localhost:5174. No credentials, environment file or remote data are needed. Vite refuses to move to another port. Fonts and the illustration ship locally.

### Sample walkthrough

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
