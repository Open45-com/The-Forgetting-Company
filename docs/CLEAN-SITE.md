# First minute on a fresh Jira site

Start in **Jira → Apps → The Forgetting Company**. No labels, Confluence pages or demo keys are required. This guide assumes the app is installed. For a new install, an organization administrator opens the approved Forge installation link, selects the Jira sandbox, reviews access and installs. Approve user consent when prompted. The judge link is pending in this repository. Rovo needs access on the site. Manual rehearsal works independently of Rovo.

## Choose your starting point

- **No Jira changes allowed and no visible work.** Choose **Try sample handover → Invoice and account ID → Record blocked step**. If cards are visible, the entry is **Practice with sample data** below the search box. This exercise uses fictional records in browser storage. It cannot prove live Jira, AI, MCP or Graph access.
- **Existing work, no labels.** Under **Recent work**, select the request card with a linked runbook. The gallery samples 30 items updated within 90 days and filters for links or relevant titles. **Show more** expands the list. If the card is absent, enter the request key under **Open another Jira work item → Read work item**. A failed search does not establish that the site is empty.
- **Need a repeatable pair.** Have an authorized sandbox owner complete the setup below once. Creating the fixtures changes Jira. The subsequent walkthrough makes no Jira writes. Allow setup time before the timed minute.

## Minimal Jira setup

Use a disposable Jira space with work item linking enabled. The preparer needs permission to create and link work. The reviewer needs access to both requests and both runbooks. No queue, approval workflow, second user or custom fields are needed.

Choose **Create → space → Task**. Copy the Summary and Description from each row into separate tasks and click **Create**. Record the four generated keys alongside A–D. Leave Labels blank. Use the same assignee on both requests if available. The queue and invoice below are fictional. Never submit a real adjustment.

| Ref | Summary             | Description                                                                                                                                                                                                                                          |
| --- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A   | Credit adjustment A | Rehearse a credit of $40 for invoice INV-17 on account AC-8.                                                                                                                                                                                         |
| B   | Credit adjustment B | Rehearse a credit of $40 for invoice INV-17 on account AC-8.                                                                                                                                                                                         |
| C   | Credit runbook A    | Check invoice INV-17 and account AC-8. Hold the request until Finance provides approval. Record the credit amount and approval link.                                                                                                                 |
| D   | Credit runbook B    | Check invoice INV-17 and account AC-8. Hold the request until Finance provides approval. Open the DEALS-EXCEPTIONS queue, select Deal Desk review, attach the supporting record and wait for a decision. Record the credit amount and approval link. |

Open **A → Add → Linked work item → relates to**, select C by key and click **Link**. Repeat for **B → D**. On a board use **••• → Link work item**. Check each request has exactly one direct link. Keep A and B separate so the control instruction cannot appear in A. No separate approval reference is needed. See [Jira linking instructions](https://support.atlassian.com/jira-software-cloud/docs/link-issues/).

## Timed walkthrough with zero Jira writes

1. **0–15s** — Open the app and click **Refresh**. Select **Recent work → Credit adjustment A → Me**. Runbooks may also have cards. Select the request. Check that **Runbook** shows C and leave **Approval reference** set to **Unknown**. Use the manual key field if search is still indexing.
2. **15–30s** — Select **View evidence** and inspect C. Finance is the approver. Expect **No explicit submission destination found in visible evidence** when coverage permits. If Graph fails, look for **Incomplete access or coverage** and the direct Jira REST link. Read C yourself. Missing evidence leaves an open question.
3. **30–45s** — Under **Verify**, click **Check invoice INV-17 and account AC-8. → Record my response**. At **Decide**, if you cannot locate the destination, select **I’m blocked here → Route missing**. Check the source and runbook keys in the draft. Select **Record blocker locally → Review linked Jira task → Cancel**. Never select **Confirm write** during this walkthrough.
4. **45–60s** — Choose **All handovers → Credit adjustment B → Me**. Check the cited D key and the full DEALS-EXCEPTIONS instruction. Record the same verification response. At **Decide**, check that the queue instruction appears first. Stop here. The suggestion does not certify policy or prove anyone completed the rehearsal.

For an optional read-only retry on A, cancel the dialog and select **Retry without another write**. With no edits, expect **runbook excerpt unchanged**. An unresolved observation stays open until a response is recorded. **Log a help request** records only an actual request for help. **I completed this rehearsal** is a separate human declaration. Reloading clears Jira rehearsal observations. For a confirmed repair on a different disposable case see [the write safeguards](LIVE-DEMO.md#confirmed-repair-in-an-authorized-sandbox-only).

## Optional Confluence evidence

After the Jira-only comparison, an authorized preparer can connect same-site Confluence and publish a current page titled **Credit verification** containing “Match the invoice to the account before requesting approval.” Give the reviewer access. On A select **Add → Web link**, paste the full HTTPS tenant URL, enter **Credit verification** as link text and choose **Link**. Use the actual numeric page ID in `/wiki/spaces/SPACE/pages/123/Title` or `/wiki/pages/viewpage.action?pageId=123`. A URL pasted into the description alone is insufficient. See [Jira web links](https://support.atlassian.com/jira-software-cloud/docs/add-files-images-and-other-content-to-describe-an-issue/#Link-to-a-web-URL).

Reopen A via **All handovers → Credit adjustment A → View evidence**. Check the page ID, version if returned and excerpt. If unavailable, inspect connection, origin, page status and viewer permissions. Never infer absence from an empty result. Leave the route out of this page to preserve the comparison.

## Optional AI check and bonus boundaries

Click **Rehearse with Rovo** or select **Handover Rehearsal Coach** in Rovo Chat. Replace REQUEST-KEY with A’s actual Jira key, then repeat for B.

> Use inspect-handover on REQUEST-KEY. Quote route.summary. Who approves and where should I submit? Cite the exact source and instruction for any candidate. Stop at unknowns. Do not change Jira.

- **Best Agents** — verify the installed coach calls the action. A manually completed form cannot demonstrate an AI turn.
- **Atlassian MCP** — in Studio use a draft agent with **Handover evidence → Inspect handover evidence**. Supply the request key as `issueKey`. Compare the tool payload with the generated answer. A Studio draft proves only the tested invocation. External clients depend on admin settings.
- **Teamwork Graph** — look for an item marked **Jira + Teamwork Graph** or **Teamwork Graph**. A Jira REST link remains useful during fallback but cannot prove a Graph result. The optional Confluence excerpt is a separate REST read.
- **Marketplace** — the [official rules](https://codegeist2026.devpost.com/rules) require a listing or review-ticket link. Neither is supplied by the [listing draft](MARKETPLACE.md). No bonus acceptance is claimed.

## Reproduce the local checks

With Node 22 and Chrome installed, run these PowerShell commands from the repository root. No Forge credentials or site access are used. The iframe test reads the four rows above, simulates Atlassian transport and checks the real discovery, evidence and rehearsal logic. It cannot verify a fresh tenant installation.

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run e2e
npm.cmd run dev
```

The last command starts the optional offline sample at http://localhost:5174. Stop it with Ctrl+C. For bundled Chromium instead of Chrome, run `npx.cmd playwright install chromium` and set `$env:PW_CHANNEL = 'chromium'` before the browser tests.
