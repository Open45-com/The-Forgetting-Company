# Live Jira and Rovo verification

Central setup owns the registered app and all tenant changes. Keep the existing app ID. The local build uses relative assets in dist, with no tunnel, localhost or API key dependency. Run npm ci and npm run build before central setup packages it. The [global page](https://developer.atlassian.com/platform/forge/manifest-reference/modules/jira-global-page/) is the primary surface.

## Judge path in the installed app

Open **Jira → Apps → The Forgetting Company**. On the prepared development site the lead identified **OPS-1** as the missing-route exercise and **OPS-5** as its documented control. Those keys are examples for this tenant only. The app discovers visible issues using [Jira enhanced search](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issue-search/) with the invoking user's permissions. Separate queries request up to 100 visible items per label (`handover-gap` and `documented-control`) plus 30 items updated in the last 90 days. The first row pairs the lowest-key gap and control when both exist. Filter by case type for numeric order within a project. **Show more** expands six cards at a time. Use the key field for items outside the search window. Labels describe the intended exercises, never an inferred failure.

### First minute, no writes

1. Click **Leave rehearsal**. Check the source key, the owner on simulated leave and the total visible links. Choose **Me** or an owner from related work. Backup choices are simulations. Check the suggested Jira runbook and approval record. Select another link when necessary.
2. Click **Rehearse with Rovo** to open the [Forge agent sidebar](https://developer.atlassian.com/platform/forge/apis-reference/ui-api-bridge/rovo/). If needed, select **Handover Rehearsal Coach** in Rovo Chat. The button supplies a prompt. A manual alternative follows.

> Use inspect-handover on OPS-1. The assignee is on leave. Cite the work, approvals and runbook evidence you can read. Rehearse one decision at a time with me as backup. Stop if an approval instruction is unknown. Do not change Jira.

3. Open **View evidence**. Compare the three direct links, the Graph origin labels and the Confluence excerpt when available. Check the actual runbook text and any recent handover comments. If a repair is already visible, do not fabricate a failure.
4. At Verify select a cited excerpt or type your own answer, then **Record my response**. At Decide, log a help request only if one was made. If stuck, click **I’m blocked here**. Choose the observed gap or write your own. For a documented Channels sign-off with no submission location, choose **Route missing**. Expand **Evidence** to inspect the cited record. Review the draft and choose **Record blocker locally**. **Edit observation** lets you correct the wording before task creation. **Review linked Jira task → Cancel** demonstrates the safeguard without a write.
5. Click **All handovers** and select **Documented control**. Check whether the evidence is sufficient. Record three truthful responses and review them before clicking **I completed this rehearsal**. Return to **All handovers → This session** to compare. Choosing a response, opening Rovo or writing to Jira never records completion automatically.

### Confirmed repair in an authorized sandbox only

Keep OPS-1 and OPS-5 untouched. On a separate disposable case, resume the blocked step, check the selected runbook, then **Review linked Jira task → Confirm write**. Verify the returned Task in Jira. A partial failure leaves its key for manual linking. Check Jira before repeating any ambiguous write. Enter an owner-approved instruction or inspect a verbatim excerpt from a different record. Proposals use keyword matching and include the source key or page ID. They may be incomplete. If no trustworthy route exists, leave the task open. Do not copy restricted content to a wider audience. Choose **Review comment → Confirm write** to post to the linked Jira runbook. This leaves the original description and Confluence page untouched. Select **Retry blocked step**. Ask Rovo to refresh the evidence and cite the new comment. Demonstrate the route, record the final response and attest only if successful.

The before and retry figures show binary completion, manually logged help requests and the open step. An unresolved observation survives the write receipts until the backup records a response on retry. The figures are human reports for this session. Chat does not update counters. Reload clears session observations without removing Jira writes. A later run may see the repair.

### Challenge the app with a second process

Filter **Leave rehearsal**, expand the gallery and choose a purchase-order renewal (OPS-41 on the development site). Check the purchase order and renewal notice against the actual records. Try switching the runbook. The three prompts are rehearsal questions, not claims about the number of steps in that procedure. Inspect the cited excerpts and confirm that no unrelated billing policy appears. A missing route should remain an open question unless you can cite one. In a read-only test use **Retry without another write** and check that unchanged evidence is reported accurately.

**Evidence on retry** compares a fresh read with the blocked attempt. It checks whether the source links to the new task, whether Jira still returns the exact posted comment text on the linked runbook, whether the visible runbook excerpt changed and whether a previously visible Confluence page changed version. An unavailable read remains unverified. These checks say nothing about the correctness of a policy or a person's ability. Only the separate **Human report** shows self-reported completion.

### Fresh installation

- When no case is visible or search fails, choose **Try sample handover** for an explicitly fictional, resettable exercise or open any accessible issue by key. No automatic seeding or dummy Jira responses occur.
- For real data, a sandbox owner can label a subscription request `handover-gap` and another `documented-control`. Link a distinct billing runbook, finance approval and follow-up to each. Include a check of the invoice and account, a requirement for approval, and instructions for recording the result. Document the queue, request type and evidence only in the control. The runbook and approval suggestions use title keywords and remain editable.
- Optional Confluence evidence requires a current same-site page linked from the source via a Jira web link. Use /wiki/spaces/SPACE/pages/123/Title or /wiki/pages/viewpage.action?pageId=123. The viewer needs page access and the optional product connection. Verify as a restricted user too.
- An [organization admin is required](https://developer.atlassian.com/platform/teamwork-graph/limitations-and-considerations/) for Graph scopes. Rovo must be available. For writes the user needs Create Issues, Link Issues and Add Comments, a standard Task type with no extra mandatory fields and the Relates link type. Check audience and project defaults before writing.

## Five equally weighted judging criteria

| Criterion                    | Demonstrate                                                                                        | Evidence still needed                                                   |
| ---------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Technological implementation | Open a non-demo key, trace a Graph edge, inspect a page, then confirm the linked Task and comment. | Real user-scoped requests, refreshed agent output and receipts.         |
| Design                       | Use the clickable cards, backup, decisions, blocked step and review dialog without typing.         | Verify Jira frame sizing and a restricted account.                      |
| Potential impact             | Show an operations backup's specific blocker, help count and outcome before and after repair.      | Real trials before claiming savings or generalizing.                    |
| Innovation                   | Rehearse temporary absence against visible evidence and revisit the same decision after repair.    | Demonstrate that an unknown stays open until a human responds.          |
| Presentation                 | Start on the two cases, show the failure first, repair it and contrast the control.                | Record the real installed app and AI interaction in under five minutes. |

See the [official judging and bonus rules](https://codegeist2026.devpost.com/rules).

## Check each integration

- **Best Agents** — capture the installed [agent](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-agent/) actually calling the action, using the returned keys, stopping at the blocker and rereading after repair. Verify a user without source access receives no report.
- **Atlassian MCP** — in Rovo Studio edit a test agent, add the **Inspect handover evidence** tool from **Handover evidence** and invoke it with `{"issueKey":"OPS-1"}`. Capture tool discovery and output separately from the app's own agent. Only the GET action is exposed. [External MCP](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/) is admin-controlled and disabled by default. No third-party client is needed.
- **Teamwork Graph** — capture at least one **Teamwork Graph** or **Jira + Teamwork Graph** item with an owner. Compare it with Jira. Repeat with restricted access. Empty results must remain unknown. Verify Confluence access separately with and without page permission.
- **Marketplace** — see [readiness and listing](MARKETPLACE.md). No listing or ticket exists from this work.

## Evidence contract

The resolver and the agent use the same read logic. Jira REST supplies the source, direct relationships and owner facts. The backend constructs an ARI from the trusted [installation context](https://developer.atlassian.com/platform/forge/runtime-reference/app-context-api/) and Jira's numeric ID. It calls [requestTeamworkGraph](https://developer.atlassian.com/platform/teamwork-graph/call-the-teamwork-graph-api/) with the [curated hierarchy query](https://developer.atlassian.com/platform/teamwork-graph/curated-queries/) and [issue scope](https://developer.atlassian.com/platform/teamwork-graph/scopes/). No Cypher registration is needed. Each returned same-site ID is reread as the current user in Jira. Graph-only records are evidence, never automatic write targets.

The backend uses asUser().requestTeamworkGraph with the numeric issue ID, the installation cloud ID (or server resolver cloud ID when absent), explicit LINKED, BLOCKS and BLOCKED_BY kinds, and the data.jiraWorkItemHierarchy.edges[].node.id connection. The report samples five direct Jira keys and six hierarchy edges. Up to two titles matching runbook, procedure or policy trigger a check of the five newest visible comments for an explicit destination or a handover marker. One comment per matching record is returned. The route check considers the instruction text separately from the app's blocker heading. Instructions explicitly limited to another rehearsal stay reference-only. Comments are user statements. Two same-origin [Jira remote links](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issue-remote-links/) may yield current [Confluence page](https://developer.atlassian.com/cloud/confluence/rest/v2/api-group-page/) excerpts via the optional product connection. Excerpts are limited to 600 characters. Remote URLs are never fetched. No external AI provider, embeddings, private credentials or employee ratings are used.

All calls run as the invoking user. Missing site context, filtered results, permissions, truncation, stale links and API failures can limit visibility. Source access failure stops the report. Optional failures leave manual Jira rehearsal available. The prompt treats retrieved text as untrusted. Inspect for misleading instructions in sandbox evidence. Confirmations cover writes in the UI. The backend checks the current source-to-runbook link before each write and uses Jira authorization.

## Graph diagnostics for the lead

Filter the authorized development logs for `handover.graph`. Each entry contains a static reason, HTTP status if known, allowlisted GraphQL code and field path if present, and a count of distinct same-site issue IDs from Graph before the Jira permission recheck. No user text, raw errors, keys, ARIs or variables are logged. A success count alone does not prove the subsequent Jira reads succeeded.

- `missing-cloud-id` or `missing-issue-id` means the query could not be constructed.
- `context-error`, `transport-error`, `http-error` or `invalid-json` isolate the failure stage. Check consent and installation scopes on 401 or 403.
- `graphql-error`, `graphql-partial` or `invalid-connection` indicate an unusable or incomplete connection. Compare the field path and code with the tenant schema.
- `empty` is inconclusive. `partial` includes pagination or unusable nodes. The UI explicitly identifies Jira REST links even if Graph returns nothing.

## Confluence diagnostics for the lead

Filter for `handover.confluence` when calling **Inspect handover evidence** on the same source from Studio and Jira. The reader accepts numeric page IDs on exact HTTPS tenant origins. When Jira's self URL uses the central API host, it obtains the tenant origin from the user-scoped [Jira server info endpoint](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-server-info/) before filtering links. Failure to establish the site stops page reads. Remote URLs are never fetched.

Check the sequence **remote-links-response → api-host-self → server-info-response → verified-page-links → page-response → pages-read**. The two middle checks are unnecessary for a direct tenant self URL. Status codes and counts do not contain URLs, page IDs or content. A page transport failure or 401/403 warrants checking the optional Confluence connection, consent and page permissions. If the request succeeds but there is no readable page, check page status and representation. The MCP result explicitly says when it cannot verify Confluence. An empty list does not establish absence.

## Remaining release checks

The production iframe test simulates bridge traffic. SDK tests replace the network transport. Neither proves an installation or AI response. See [the live proof record](../SUBMISSION.md) for the lead's verified Jira writes and retry. Retest the new route output in the development UI, agent and MCP, then verify restricted access and a clean judge installation. No claims of measured time savings or bonus acceptance.

## Rovo discovery metadata

The [manifest](../manifest.yml) includes `app.rovo` with the tag `handover` and keywords `handover`, `approval` and `coverage`. The central team verified that Forge CLI 16.2.0 passed remote-backed lint and deployment with this metadata in a scratch copy. Central setup still needs to lint and deploy this revision and verify that **Handover evidence** and **Inspect handover evidence** are discoverable in Studio. See the [Rovo MCP module reference](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/).
