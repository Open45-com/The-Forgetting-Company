import React, { useState } from "react";
import { Sparkles, Network } from "lucide-react";
export function graphLabel(report) {
  const n = report?.verifiedTitles?.length;
  return n
    ? n + (n === 1 ? " title verified" : " titles verified")
    : report?.graph || "unavailable";
}
export function Coach({ work, retry }) {
  const [error, fail] = useState(false);
  async function open() {
    try {
      const { rovo } = await import("@forge/bridge");
      await rovo.open({
        type: "forge",
        agentKey: "handover-coach",
        agentName: "Handover Rehearsal Coach",
        prompt:
          (retry
            ? "Refresh the evidence and check recent runbook comments before retrying "
            : "Inspect ") +
          work.key +
          " with inspect-handover. I am the backup. Preserve route.summary and cite any candidate. An approver alone is not a destination. Cite visible evidence and rehearse one decision at a time. Stop at any unknown approval instruction.",
      });
      fail(false);
    } catch {
      fail(true);
    }
  }
  return (
    <>
      <div className="row coach">
        <div>
          <small>Rovo · Read only</small>
          <h3>Play the backup</h3>
        </div>
        <button className="primary" onClick={open}>
          <Sparkles />
          Rehearse with Rovo
        </button>
      </div>
      {error && (
        <p role="alert">
          Rovo could not open. Look for Handover Rehearsal Coach in Rovo Chat or
          continue manually below.
        </p>
      )}
    </>
  );
}
export function RouteCheck({ route }) {
  return (
    <section
      className={"routeCheck " + (route?.state || "incomplete")}
      aria-label="Submission destination"
    >
      <small>Submission destination · evidence check</small>
      <b>
        {route?.summary ||
          "Incomplete access or coverage. Cannot verify a submission destination."}
      </b>
      {route?.candidates?.map((c) => (
        <div key={c.source + c.excerpt}>
          <strong>
            {c.source} · {c.destination}
          </strong>
          <p>“{c.excerpt}”</p>
        </div>
      ))}
      {route?.relatedOnly?.map((c) => (
        <details key={c.source + c.excerpt}>
          <summary>
            {c.source} · restricted to {c.scope} only
          </summary>
          <p>{c.excerpt}</p>
        </details>
      ))}
      {route?.state === "candidate" && route.limited && (
        <p>Some evidence could not be checked.</p>
      )}
      <p>An approver alone does not tell the backup where to submit.</p>
    </section>
  );
}
export function Connected({ work, report }) {
  const items = report?.items || [];
  const merged = [
    ...work.links.map((link) => ({
      ...link,
      ...items.find((i) => i.key === link.key),
    })),
    ...items.filter((i) => !work.links.some((l) => l.key === i.key)),
  ];
  return (
    <section className="card evidence">
      <h2>
        <Network />
        Evidence trail
      </h2>
      <div className="sources">
        <span>Jira REST · {work.links.length} links</span>
        <span>Teamwork Graph · {graphLabel(report)}</span>
        <span>Confluence · {report?.confluence || "unavailable"}</span>
      </div>
      {(!report || report.graph !== "visible") && (
        <p>
          Direct links come from Jira REST. Graph coverage is incomplete or
          unknown.
        </p>
      )}
      {report?.confluence !== "visible" && (
        <p>
          {report?.confluenceEvidence ||
            "Confluence evidence could not be verified."}
        </p>
      )}
      {report?.pages.map((p) => (
        <details key={p.id} open>
          <summary>Confluence · {p.title}</summary>
          <small>
            Page {p.id}
            {p.version ? " · v" + p.version : ""} · Excerpt
          </small>
          <p>{p.excerpt || "Text unavailable"}</p>
        </details>
      ))}
      {merged.map((i) => (
        <details key={i.key + i.relation}>
          <summary>
            {i.key} · {i.title}
          </summary>
          <small>
            {i.via || "Jira"} · {i.relation} · {i.status || "Status unknown"}
          </small>
          <p>Owner · {i.owner || "Unknown"}</p>
          <p>{i.excerpt || "No visible excerpt"}</p>
          {i.instruction && (
            <p>
              Comment {i.instruction.id} · {i.instruction.text}
            </p>
          )}
        </details>
      ))}
      {!merged.length && (
        <p>
          No visible Jira links. Link a runbook in Jira to enable a
          documentation task.
        </p>
      )}
      {report?.incomplete && <p>Only some records could be read.</p>}
      <p>
        Only visible evidence is shown. A link does not establish approval.
        Missing evidence remains unknown.
      </p>
    </section>
  );
}
export function Confirm({ action, close, submit }) {
  return (
    <dialog
      ref={(d) => {
        if (d && !d.open) d.showModal();
      }}
      onCancel={close}
    >
      <h2>Confirm Jira write</h2>
      <p>
        {action.name === "gap"
          ? "Create a Task in " +
            action.payload.source.split("-")[0] +
            " and relate it to " +
            action.payload.source +
            " referencing " +
            action.payload.runbook
          : "Add a visible comment to " + action.payload.runbook}
      </p>
      <p>{action.payload.step}</p>
      {action.payload.note && <p>{action.payload.note}</p>}
      <p>Check the destination and audience before sharing this text.</p>
      <div className="row">
        <button onClick={close}>Cancel</button>
        <button className="primary" onClick={submit}>
          Confirm write
        </button>
      </div>
    </dialog>
  );
}
