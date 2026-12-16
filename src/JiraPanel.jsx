import { Connected, Confirm } from "./Connected.jsx";
import React, { useState, useEffect } from "react";
import { Link2 } from "lucide-react";
export default function Jira() {
  const [pending, review] = useState(),
    [site, identify] = useState(""),
    [backup, assign] = useState(""),
    [approval, selectApproval] = useState(""),
    [busy, lock] = useState(false),
    [error, fail] = useState(""),
    [work, set] = useState(),
    [book, choose] = useState(),
    [task, created] = useState(),
    [note, write] = useState(""),
    [step, record] = useState(""),
    [posted, saved] = useState(),
    [done, finish] = useState(false),
    [help, ask] = useState(0);
  useEffect(() => {
    if (window.parent !== window)
      import("@forge/bridge")
        .then(({ view }) => view.getContext())
        .then((ctx) => identify(ctx.siteUrl || "Jira Cloud"))
        .catch(() => identify("Site context unavailable"));
  }, []);
  async function call(name, payload, then, confirmed = false) {
    if (["gap", "instruction"].includes(name) && !confirmed) {
      review({ name, payload, then });
      return;
    }
    lock(true);
    fail("");
    try {
      const { invoke } = await import("@forge/bridge");
      then(await invoke(name, payload));
    } catch (e) {
      fail(
        e.message + (confirmed ? " Check Jira before retrying a write." : ""),
      );
    } finally {
      lock(false);
    }
  }
  return (
    <main className="jira">
      {site && <small>Jira workspace · {site}</small>}
      <h1>Handover rehearsal</h1>
      {pending && (
        <Confirm
          action={pending}
          close={() => review(null)}
          submit={() => {
            review(null);
            call(pending.name, pending.payload, pending.then, true);
          }}
        />
      )}
      {window.parent === window ? (
        <section className="card">
          <h2>
            <Link2 />
            Open inside Jira
          </h2>
          <p>
            Local mode has no Jira connection. The Forge global page reads
            linked issues and can create a documentation task or post an
            instruction as you.
          </p>
        </section>
      ) : (
        <>
          <p>
            Simulate the assignee’s leave. Reads use your Jira access. Only the
            two labeled write actions change Jira.
          </p>
          <fieldset disabled={busy}>
            <form
              className="row"
              onSubmit={(e) => {
                e.preventDefault();
                set(null);
                choose(null);
                call(
                  "workspace",
                  { key: e.target.issue.value.trim().toUpperCase() },
                  (w) => {
                    set(w);
                    assign("");
                    selectApproval("");
                    choose(null);
                    created(null);
                    saved(null);
                    record("");
                    write("");
                    finish(false);
                    ask(0);
                  },
                );
              }}
            >
              <input
                name="issue"
                required
                aria-label="Work item key"
                placeholder="OPS-248"
              />
              <button className="primary">
                {busy ? "Working…" : "Read work item"}
              </button>
            </form>
            {work && (
              <section className="card">
                <small>Jira facts · {work.key}</small>
                <h2>{work.title}</h2>
                <p>Assignee · {work.owner || "Unknown"}</p>
                <p>{work.description}</p>
                <Connected key={work.key} work={work} report={work.report} />
                <h3>Jira links</h3>
                <p>
                  Inspect linked approvals and procedures. Select the runbook to
                  rehearse. Unrecorded relationships are unknown.
                </p>
                <label>
                  Approval evidence · your selection
                  <select
                    value={approval}
                    onChange={(e) => selectApproval(e.target.value)}
                  >
                    <option value="">Unknown</option>
                    {work.links.map((l) => (
                      <option
                        disabled={l.key === book?.key}
                        key={l.key + l.relation}
                        value={l.key}
                      >
                        {l.key} · {l.title} · {l.status}
                      </option>
                    ))}
                  </select>
                </label>
                <h3>Choose a linked runbook</h3>
                {work.links.map((l) => (
                  <button
                    className="option"
                    key={l.key + l.relation}
                    disabled={!!task || l.key === approval}
                    onClick={() =>
                      call("read", { key: l.key }, (b) => {
                        choose(b);
                        record("");
                        ask(0);
                        finish(false);
                      })
                    }
                  >
                    {l.relation} · {l.key} · {l.title} · {l.status}
                  </button>
                ))}
                {!work.links.length && (
                  <p>No visible links. Link a runbook in Jira to rehearse.</p>
                )}
              </section>
            )}
            {book && (
              <section className="card">
                <small>Selected runbook · {book.key}</small>
                <h2>{book.title}</h2>
                <p>{book.description || "No recorded description"}</p>
                <label>
                  Acting backup · simulation only
                  <input
                    placeholder="Backup owner"
                    value={backup}
                    onChange={(e) => assign(e.target.value)}
                    disabled={done}
                  />
                </label>
                <p>
                  Rehearsing as {backup.trim() || "an unnamed backup"} ·
                  Approval reference {approval || "unknown"}
                </p>
                {!done && (
                  <button onClick={() => ask(help + 1)}>
                    Log a help request ({help})
                  </button>
                )}
                {!task && !done && (
                  <>
                    <label>
                      Observed blocker · exact step and missing detail
                      <textarea
                        required
                        maxLength="1500"
                        value={step}
                        onChange={(e) => record(e.target.value)}
                      />
                    </label>
                    <button
                      className="primary"
                      disabled={!step.trim()}
                      onClick={() =>
                        call(
                          "gap",
                          { source: work.key, runbook: book.key, step },
                          created,
                        )
                      }
                    >
                      Create Jira Task and link to {work.key}
                    </button>
                  </>
                )}
                {task && (
                  <p>
                    {task.key} ·{" "}
                    {task.linked
                      ? "Linked to " + work.key
                      : "Created but linking failed. Link manually in Jira. Do not recreate."}
                  </p>
                )}
                {task && !posted && (
                  <>
                    <label>
                      Instruction for {book.key}
                      <textarea
                        value={note}
                        maxLength="1500"
                        onChange={(e) => write(e.target.value)}
                      />
                    </label>
                    <button
                      className="primary"
                      disabled={!note.trim()}
                      onClick={() =>
                        call(
                          "instruction",
                          { source: work.key, runbook: book.key, step, note },
                          saved,
                        )
                      }
                    >
                      Post Jira comment on {book.key}
                    </button>
                  </>
                )}
                {posted && (
                  <p>
                    Comment {posted.id} added. Retry “{step}” using the new
                    instruction — {note}
                  </p>
                )}
                {!done && ((!task && !step.trim()) || posted) && (
                  <button className="option" onClick={() => finish(true)}>
                    Record successful {posted ? "retry" : "rehearsal"}
                  </button>
                )}
                <p>
                  Self-reported · Completed {Number(done)}/1 · Help requests{" "}
                  {help} · Unresolved steps {Number(!!step.trim() && !done)}
                </p>
              </section>
            )}
          </fieldset>
          {error && <p role="alert">{error}</p>}
        </>
      )}
    </main>
  );
}
