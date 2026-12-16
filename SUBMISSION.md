# The Forgetting Company

**Business Teams · Codegeist 2026 · Judge guide**

Can a backup complete the work while a colleague is away? Rehearse a decision, identify the exact instruction that would help and check the record again after a repair. Leave is simulated. Accounts, permissions, assignments and actual approval decisions stay unchanged.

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

1. Use an approved Forge distribution link from the organizer or installer. The link is pending in this local draft. An organization administrator should install on a Jira Cloud sandbox and approve the requested access. Connect optional same-site Confluence for page excerpts. Check Rovo access and user consent.
2. Open **Jira → Apps → The Forgetting Company**. On an empty site choose **Try sample handover** for fictional local practice, or open a visible work item by key. Sample mode cannot establish live integration proof.
3. For a reproducible real exercise create two fictional requests. Give one the label `handover-gap` and the other `documented-control`. For each, directly link a distinct Jira runbook, approval record and follow-up. Describe how to verify and record the request. Use the Finance hold in the first runbook and the Deal Desk instruction in the control. Add a Jira web link to a current same-site Confluence page. Verify permissions as the intended backup.
4. For a new write test use a separate disposable case. Check Task creation, issue linking, the Relates link type, Add Comments and required project fields. Review the selected audience and source. Confirm the task once, then confirm an owner-supplied instruction on the linked Jira runbook. **Retry blocked step** refreshes evidence. If a write has an ambiguous result, check Jira before repeating it. No instruction available means the gap can stay open.
5. Repeat with restricted access. An unavailable source must remain unverified. Check that Jira REST links still display when Graph is unavailable. See the [installation and diagnostics guide](docs/LIVE-DEMO.md).

## Real AI and tool checks

Open **Rovo Chat → Handover Rehearsal Coach** or use **Rehearse with Rovo** inside the app. Substitute a visible key on a clean site.

> Use inspect-handover on OPS-1. I am the backup. Quote route.summary exactly. Who approves, and separately, where do I submit? Cite only returned candidates and their source. Ask one question at a time. Do not change Jira.

In Studio, select the **Handover evidence** MCP tool **Inspect handover evidence**. Run the same question for OPS-1, OPS-5 and OPS-9. Inspect the tool result separately from generated prose. Check that `not_found` refers only to visible evidence, `incomplete` discloses limited access and `candidate` cites a source and verbatim instruction. Check `limited` even when a candidate exists. Never apply `relatedOnly` to another request. A named approver alone cannot establish a route.

## Evidence and limits

- **Development tenant, reported by the live test lead.** Graph and Confluence returned connected evidence on OPS-41 and OPS-9. Studio found three linked Jira items and a page for OPS-1, but the earlier generated answer incorrectly treated Finance as a known route. For OPS-9 the lead verified creation of the linked documentation task OPS-49, posting of comment 84900 on OPS-10, and read-back of both on retry. These are real Jira operations on synthetic business data. They establish persistence and retrieval only.
- **Local verification.** Run `npm ci`, `npm test` and `npm run e2e`. The SDK transport and production iframe bridge are simulated locally. The route check uses conservative English patterns on permission-filtered excerpts. It can miss valid wording, stale instructions or qualifications outside the excerpt. Human review remains necessary. See [coverage and limits](docs/LIVE-DEMO.md) for sampling.
- **Pending live proof.** Retest this build's UI, agent and MCP wording, restricted users and a clean judge install. Generated replies can diverge from tool results. Session metrics reset on reload. No quantified productivity gain, employee rating, Marketplace acceptance or bonus award is claimed. The [Marketplace draft and checklist](docs/MARKETPLACE.md) cover release dependencies.
