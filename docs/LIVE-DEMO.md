# Live Jira and Rovo verification

Central setup owns the registered app and all tenant changes. Keep the existing app ID. The local build uses relative assets in dist, with no tunnel, localhost or API key dependency. Run npm ci and npm run build before central setup packages it. The [global page](https://developer.atlassian.com/platform/forge/manifest-reference/modules/jira-global-page/) is the primary surface.

## Prepare the sandbox

- Use a Jira Cloud site with Rovo and permission to use app agents. An [organization admin is required](https://developer.atlassian.com/platform/teamwork-graph/limitations-and-considerations/) for Graph scopes. Check connected app permissions after any upgrade. Jira is required. Connect Confluence on the same site only if available.
- Enable issue linking, the Relates link type and Task creation with summary and description alone. The demo user needs Browse, Create Issues, Link Issues and Add Comments where applicable. Project defaults may assign newly created tasks. Existing work is never reassigned.
- In a disposable project create these synthetic **real Jira records** or use equivalent existing records. Replace the example keys with assigned Jira keys everywhere. Use only data appropriate for every destination's audience.

| Example | Summary                 | Description / setup                                                                                                   |
| ------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------- |
| OPS-8   | Subscription adjustment | Northstar requests a $480 credit. Verify the invoice and account before making an adjustment. Assign the usual owner. |
| OPS-9   | Billing runbook         | 1. Match the invoice and account ID. 2. Credits above $250 require approval. 3. Record the approval link and amount.  |
| OPS-10  | Finance approval        | Finance must review exceptions. Leave the queue unspecified. Assign the finance contact.                              |
| OPS-11  | Renewal follow-up       | Make this a child or parent of OPS-8 to test Graph discovery beyond direct links.                                     |

Link OPS-8 directly to OPS-9 and OPS-10. For optional Confluence evidence add a Jira web link on OPS-8 to a same-site current page with an invoice checklist. Use a canonical /wiki/spaces/SPACE/pages/123/Title or /wiki/pages/viewpage.action?pageId=123 URL. Keep the missing route out of that page. Use a separate complete runbook for a control.

## First minute in Jira

1. Open **Jira → Apps → The Forgetting Company**. The Jira workspace should appear by default. Enter the actual source key and choose **Read work item**.
2. Choose **Rehearse with Rovo**. The [Forge bridge](https://developer.atlassian.com/platform/forge/apis-reference/ui-api-bridge/rovo/) opens **Handover Rehearsal Coach** with the key. If unavailable, find that agent in Rovo Chat. Send the following prompt with the real key.

> Use inspect-handover on OPS-8. The assignee is on leave and I am covering. Cite the work, approval and runbook evidence you can read. Ask me one decision at a time. If the approval route is unknown, stop and draft the exact documentation gap. Do not change Jira.

3. Answer the invoice check. Ask where to send the request. Verify the agent cites keys, separates unknowns from findings and waits for your answer. A status alone cannot authorize a credit.
4. In the Jira page select the approval reference and linked billing runbook. Enter the backup and log help requests manually. Record “Step 2 — which queue and request type receive a credit above $250?” Review the task destination and text. Confirm only in the sandbox. Open the returned task in Jira and verify its relationship. A partial failure leaves the task key for manual linking. Check for an existing task before repeating an ambiguous write.
5. Enter “Open Finance Ops → Billing exceptions. Attach the invoice and wait for written approval.” Confirm the comment on the runbook. The original description remains intact. Ask the coach “Run inspect-handover again for OPS-8. Cite the new runbook comment and quiz me on step 2.” Answer the step, then record successful retry in the app. The Jira outcomes are self-reported and transient. Chat does not automatically update the app's counters.
6. For a clean control use another source linked to a fully documented procedure. The offline **Sample mode** also provides a resettable three-step control.

## Check each integration

- **Best Agents** — capture the installed [agent](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-agent/) actually calling the action, using the returned keys, stopping at the blocker and rereading after repair. Verify a user without source access receives no report.
- **Atlassian MCP** — in Rovo Studio edit a test agent, add the **Inspect handover evidence** tool from **Handover evidence** and invoke it with `{"issueKey":"OPS-8"}`. Capture tool discovery and output separately from the app's own agent. Only the GET action is exposed. [External MCP](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/) is admin-controlled and disabled by default. No third-party client is needed.
- **Teamwork Graph** — capture at least one **Teamwork Graph** or **Jira + Teamwork Graph** item with an owner. Compare it with Jira. Repeat with restricted access. Empty results must remain unknown. Verify Confluence access separately with and without page permission.
- **Marketplace** — see [readiness and listing](MARKETPLACE.md). No listing or ticket exists from this work.

## Evidence contract

The resolver and the agent use the same read logic. Jira REST supplies the source, direct relationships and owner facts. The backend constructs an ARI from the trusted [installation context](https://developer.atlassian.com/platform/forge/runtime-reference/app-context-api/) and Jira's numeric ID. It calls [requestTeamworkGraph](https://developer.atlassian.com/platform/teamwork-graph/call-the-teamwork-graph-api/) with the [curated hierarchy query](https://developer.atlassian.com/platform/teamwork-graph/curated-queries/) and [issue scope](https://developer.atlassian.com/platform/teamwork-graph/scopes/). No Cypher registration is needed. Each returned same-site ID is reread as the current user in Jira. Graph-only records are evidence, never automatic write targets.

The report samples five direct Jira keys and six hierarchy edges. Up to two titles matching runbook, procedure or policy trigger a check of the five newest visible comments for the handover marker. Comments are user statements. Two same-origin [Jira remote links](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issue-remote-links/) may yield current [Confluence page](https://developer.atlassian.com/cloud/confluence/rest/v2/api-group-page/) excerpts via the optional product connection. Excerpts are limited to 600 characters. Remote URLs are never fetched. No external AI provider, embeddings, private credentials or employee ratings are used.

All calls run as the invoking user. Missing site context, filtered results, permissions, truncation, stale links and API failures can limit visibility. Source access failure stops the report. Optional failures leave manual Jira rehearsal available. The prompt treats retrieved text as untrusted. Inspect for misleading instructions in sandbox evidence. Confirmations cover writes in the UI. The backend checks the current source-to-runbook link before each write and uses Jira authorization.

## Remaining release checks

The production iframe test simulates bridge traffic. SDK tests replace the network transport. Neither proves an installation or AI response. Central setup still needs authenticated Forge lint, deployment, install or scope upgrade, cross-user tests, real Graph results, actual agent and MCP discovery, both Jira writes and a clean judge installation. No claims of measured time savings or bonus acceptance.

CLI 16.2.0 with manifest package 13.11.0 rejects app.rovo. [Atlassian documents enforcement from January 5, 2027](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/). Recheck with an updated CLI before deployment and merge this block under the existing app key once supported. Preserve the ID, runtime and compatibility.

```yaml
app:
  rovo:
    tag: tfc
    description: Rehearse Jira handovers and surface open questions about approvals and runbooks.
    keywords: [handover, runbook, approval, backup]
```
