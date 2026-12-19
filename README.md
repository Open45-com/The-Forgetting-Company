# The Forgetting Company

**Could someone cover tomorrow’s shift using the runbook alone?** Step into the backup’s role, find the first instruction that stops the work, then retry the same request after fixing it.

![Leo Park covers a $480 subscription credit for Maya Chen with a three-step runbook that omits the approval route](docs/images/rehearsal.png)

## Rehearse a $480 credit

Maya is on leave. Leo has the invoice, the customer account and a policy that requires approval above $250. The runbook leaves out where to send the request.

1. Select **Invoice and account ID**. At the approval step, choose **Ask for help**, then **Record blocked step**.
2. Select **Create linked sample task**. OPS-249 now tracks the missing instruction for OPS-248.
3. Choose **Insert sample policy** and **Save and retry**. The revised runbook names the Finance Ops queue, the request type and the evidence to attach.
4. Follow **Invoice and account ID → Finance Ops → Billing exceptions → Approval link and credit amount** to finish the credit.

![Completed retry showing tasks completed increasing from zero to one and help requests and unresolved steps falling to zero](docs/images/retry.png)

The retry takes the same request from one unresolved step to zero. Choose **View documented control** to try it with complete instructions from the start. **Edit scenario** lets you change the people, customer, amount and approval team.

## Plan leave cover in Jira

Open **Apps → The Forgetting Company → Plan leave cover**. Pick an assignee and check up to six visible items. Open a request to inspect the Jira and Confluence evidence behind its approval route. Teamwork Graph checks the titles of linked Jira issues.

Select **Me** and **Rehearse with Rovo** to work through the request with **Handover Rehearsal Coach**. When a step is missing, review and confirm a linked documentation task or post the instruction to a linked Jira runbook. Return to the group and recheck the routes after the update.

[Set up a new Jira site](docs/CLEAN-SITE.md) · [Walk through a live rehearsal](docs/LIVE-DEMO.md)

## Run locally

```sh
npm ci
npm run dev
```

Open [the sample rehearsal](http://localhost:5174/). Use **Reset** to restore the original scenario.

Run `npm test` for the unit suite and `npm run e2e` to build the app and exercise the browser workflows.
