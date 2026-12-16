import React, { useState } from "react";

export function Coverage({ rows, history, load, read, state, setState }) {
  const [busy, setBusy] = useState(false);
  const owners = new Map(
    rows.filter((r) => r.ownerId).map((r) => [r.ownerId, r.owner]),
  );
  const owner = owners.has(state.owner) ? state.owner : "";
  const visible = rows.filter((r) => !owner || r.ownerId === owner);
  const batch = visible.slice(0, 6);
  const current = batch.map((r) => ({ ...r, route: state.routes?.[r.key] }));
  const changed = current.filter(
    (r) =>
      r.route && state.before?.[r.key] && state.before[r.key] !== r.route.state,
  );
  const checked = current.filter((r) => r.route);
  const candidates = checked.filter((r) => r.route.state === "candidate");
  const gaps = checked.filter((r) => r.route.state === "not_found");
  const complete = current.filter((r) => history[r.key]?.phase === "done");
  async function run() {
    setBusy(true);
    const before = Object.fromEntries(
      checked.map((r) => [r.key, r.route.state]),
    );
    const routes = {};
    for (const r of batch) {
      try {
        const work = await read("workspace", { key: r.key });
        if (work.key === r.key) routes[r.key] = work.report?.route;
      } catch {}
      routes[r.key] ||= { state: "incomplete" };
      setState((prev) => ({ ...prev, owner, before, routes: { ...routes } }));
    }
    setBusy(false);
  }
  return (
    <details
      className="card coverage"
      open={!!state.open}
      onToggle={(e) => {
        const open = e.currentTarget.open;
        setState((prev) => (prev.open === open ? prev : { ...prev, open }));
      }}
    >
      <summary>Plan leave cover · {rows.length} visible work items</summary>
      <p>
        Check submission instructions across up to six visible items. A named
        queue still needs a backup to verify it.
      </p>
      <div className="coverTools">
        <label>
          Work to cover
          <select
            disabled={busy}
            value={owner}
            onChange={(e) => setState({ owner: e.target.value, open: true })}
          >
            <option value="">All visible assignees</option>
            {[...owners].map(([id, name]) => (
              <option key={id} value={id}>
                {name} ({rows.filter((r) => r.ownerId === id).length})
              </option>
            ))}
          </select>
        </label>
        <button className="primary" disabled={busy} onClick={run}>
          {busy
            ? "Reading evidence…"
            : checked.length
              ? "Recheck evidence"
              : "Check " + batch.length + " handovers"}
        </button>
      </div>
      {visible.length > 6 && (
        <p>
          Showing the first six of {visible.length} items in discovery order.
        </p>
      )}
      <div className="coverageCounts" aria-live="polite">
        <strong>
          {candidates.length} {candidates.length === 1 ? "route" : "routes"} to
          verify
        </strong>
        <strong>{gaps.length} without a route in view</strong>
        <strong>
          {checked.length - candidates.length - gaps.length} incomplete
        </strong>
        <strong>
          {complete.length}/{batch.length} rehearsed to completion
        </strong>
      </div>
      {!busy && Object.keys(state.before || {}).length > 0 && (
        <p role="status">
          {changed.length
            ? "Evidence status changed for " +
              changed.map((r) => r.key).join(", ") +
              ". Open each handover to verify the new evidence."
            : "No change in route status since the previous check."}
        </p>
      )}
      {current.map((r) => (
        <button
          className="coverRow"
          key={r.key}
          disabled={busy}
          onClick={() => load(r.key)}
        >
          <span>
            <b>
              {r.key} · {r.title}
            </b>
            <small>
              {r.owner || "No visible assignee"} ·{" "}
              {history[r.key]?.phase === "done"
                ? "Backup confirmed"
                : history[r.key]?.unresolved
                  ? "Backup blocked"
                  : "Rehearse"}
            </small>
          </span>
          <span className={r.route?.state}>
            {!r.route
              ? "Unchecked"
              : r.route.state === "candidate"
                ? "Verify " + (r.route.candidates?.[0]?.destination || "route")
                : r.route.state === "not_found"
                  ? "No route found"
                  : "Incomplete evidence"}
          </span>
        </button>
      ))}
      <p>
        Read-only check. Missing evidence can reflect limited access. Completion
        is self-reported this session.
      </p>
    </details>
  );
}
