# The Forgetting Company

**Business Teams · Codegeist 2026 · Judge guide**

Can a backup complete the work while a colleague is away? Rehearse a decision, identify the exact instruction that would help and check the record again after a repair. Leave is simulated. Accounts, permissions, assignments and actual approval decisions stay unchanged.

**On a new site**, start with the [first-minute guide](docs/CLEAN-SITE.md). It includes a no-write path and a reproducible Jira-only comparison without labels. The timed shots below use the prepared development site.

## 90-second walkthrough

| Time   | Screen and action                                                                                                                                                                                   | What to look for                                                                                                                                                                                                      |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0–12s  | Open **Jira → Apps → The Forgetting Company**. Choose **OPS-1 → Me**.                                                                                                                               | The live work item, owner, linked work, Jira and Graph sources, and the Confluence excerpt under **View evidence**.                                                                                                   |
| 12–27s | Select **Rehearse with Rovo**. Ask where the backup submits the request.                                                                                                                            | “Hold the request until Finance provides approval.” identifies an approver. Look for a cited submission destination separately. If coverage is incomplete, say so.                                                    |
| 27–40s | Record the first response. At **Decide**, choose **I’m blocked here → Route missing** only if stuck. Review the observation, **Record blocker locally**, then **Review linked Jira task → Cancel**. | A human describes the blocked step. Count a help request only if made. Leave OPS-1 untouched.                                                                                                                         |
| 40–53s | **All handovers → OPS-5**. Compare **Submission destination** with the actual runbook.                                                                                                              | “Open the DEALS-EXCEPTIONS queue, select Deal Desk review, attach the supporting record and wait for a decision.” Verify the citation. Make no writes here either.                                                    |
| 53–76s | Show the recorded OPS-9 sandbox repair and retry if captured. Otherwise open OPS-9 and inspect its existing linked Task **OPS-49** and **OPS-10 comment 84900** in Jira.                            | The prior run read back the task link and comment. Do not duplicate the writes or imply that a new session retained the earlier comparison. An instruction limited to rehearsal OPS-49 stays reference-only on OPS-9. |
| 76–90s | Show **Evidence on retry** alongside **Human report** in a recorded or active rehearsal. If unavailable, show the Jira records and describe the measures without claiming a result.                 | The app checks the link, comment text and available document changes. The backup reports completion, requests for help and unresolved steps. A successful write alone leaves the step unresolved.                     |

**Keep OPS-1 and OPS-5 read-only.** These are examples on the prepared development tenant. Discovery uses visible Jira work and optional exercise labels. The labels never determine the destination finding. For a second business process, open OPS-41 and check the purchase order and renewal notice against their own records.

## Fresh installation

An approved judge installation link is pending in this draft. After installation, use **Recent work**, a visible key or **Try sample handover** on an empty site. The [four-item Jira setup](docs/CLEAN-SITE.md#minimal-jira-setup) uses two requests and two runbooks. Confluence is optional. Follow the [read-only clicks](docs/CLEAN-SITE.md#timed-walkthrough-with-zero-jira-writes) to cancel before writing. Reserve any [confirmed repair](docs/LIVE-DEMO.md#confirmed-repair-in-an-authorized-sandbox-only) for a separate disposable case.

## Real AI and tool checks

Open **Rovo Chat → Handover Rehearsal Coach** or use **Rehearse with Rovo** inside the app. Substitute a visible key on a clean site.

> Use inspect-handover on OPS-1. I am the backup. Quote route.summary exactly. Who approves, and separately, where do I submit? Cite only returned candidates and their source. Ask one question at a time. Do not change Jira.

In Studio, select the **Handover evidence** MCP tool **Inspect handover evidence**. Run the same question for OPS-1, OPS-5 and OPS-9. Inspect the tool result separately from generated prose. Check that `not_found` refers only to visible evidence, `incomplete` discloses limited access and `candidate` cites a source and verbatim instruction. Check `limited` even when a candidate exists. Never apply `relatedOnly` to another request. A named approver alone cannot establish a route.

## Evidence and limits

- **Development tenant, reported by the live test lead.** The Jira UI, Rovo and an actual Studio draft distinguished OPS-1's missing submission destination from OPS-5's cited DEALS-EXCEPTIONS queue. An earlier Studio response had treated Finance as a known destination. The subsequent comparison correctly separated approver and route. Graph and Confluence returned connected evidence on OPS-41 and OPS-9. Graph intermittently fell back to Jira REST on OPS-9. Only a returned Graph edge counts as Graph evidence.
- **Jira write and retry.** For OPS-9 the lead verified creation of linked documentation task OPS-49, posting of comment 84900 on OPS-10 and the app's read-back of both on retry. These are real Jira operations on synthetic business data. No human completion attestation, improvement in completion rate or reduction in help requests was verified.
- **Local verification.** Run `npm ci`, `npm test` and `npm run e2e`. The SDK transport and production iframe bridge are simulated locally. The route check uses conservative English patterns on permission-filtered excerpts. It can miss valid wording, stale instructions or qualifications outside the excerpt. Human review remains necessary. See [coverage and limits](docs/LIVE-DEMO.md) for sampling.
- **Pending live proof.** Verify restricted users, installation from the judge link and discovery on a clean site. Generated replies can diverge from tool results. Session metrics reset on reload. No quantified productivity gain, employee rating, Marketplace acceptance or bonus award is claimed. The [Marketplace draft and checklist](docs/MARKETPLACE.md) cover release dependencies.
