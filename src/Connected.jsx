import React, { useState } from "react";
import { Sparkles, Network } from "lucide-react";
export function Connected({ work, report }) {
  const [error, fail] = useState(false);
  async function open() {
    try {
      const { rovo } = await import("@forge/bridge");
      await rovo.open({
        type: "forge",
        agentKey: "handover-coach",
        agentName: "Handover Rehearsal Coach",
        prompt:
          "Inspect " +
          work.key +
          " with inspect-handover. I am the backup. Cite visible evidence and rehearse one decision at a time. Stop at any unknown approval instruction.",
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
      <h2>
        <Network />
        Connected evidence
      </h2>
      {!report ? (
        <p>
          Additional evidence is unavailable. Continue with visible Jira links.
        </p>
      ) : (
        <>
          <p>
            Teamwork Graph · {report.graph} &nbsp; / &nbsp; Confluence ·{" "}
            {report.confluence}
          </p>
          {report.items.map((i) => (
            <details key={i.key}>
              <summary>
                {i.key} · {i.title} — {i.owner || "Owner unknown"}
              </summary>
              <small>
                {i.via} · {i.relation} · {i.status}
              </small>
              <p>{i.excerpt || "No visible excerpt"}</p>
              {i.instruction && (
                <p>
                  Jira comment {i.instruction.id} · {i.instruction.text}
                </p>
              )}
            </details>
          ))}
          {report.pages.map((p) => (
            <details key={p.id}>
              <summary>
                Confluence · {p.title} · Page {p.id}
              </summary>
              <p>{p.excerpt || "Text unavailable"}</p>
            </details>
          ))}
          {report.incomplete && (
            <p>Showing a limited selection of accessible records.</p>
          )}
          <p>
            Visibility depends on your access. A link alone does not establish
            approval.
          </p>
          <aside>
            <small>Questions to rehearse</small>
            {report.questions.map((q) => (
              <p key={q}>{q}</p>
            ))}
          </aside>
        </>
      )}
    </>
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
