import { Coverage } from "./Coverage.jsx";
import React, { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  ArrowLeft,
  BookOpen,
  ShieldCheck,
  Flag,
  LifeBuoy,
  Link2,
  Check,
  Plane,
  FlaskConical,
  RefreshCw,
  Search,
  Users,
} from "lucide-react";
import { Observation } from "./Observation.jsx";
import {
  Coach,
  Connected,
  Confirm,
  RouteCheck,
  graphLabel,
} from "./Connected.jsx";
import { start, decisions, transition, outcome } from "./rehearsal.js";
import { citations, retryEvidence } from "./citations.js";
import "./live.css";

const hosted = window.parent !== window;
const invoke = async (name, payload) =>
  (await import("@forge/bridge")).invoke(name, payload);
function Sources({ refs, choose, repair = false }) {
  if (!refs.length)
    return (
      <p>
        {repair
          ? "No matching instruction was found outside this runbook. Enter an owner-confirmed instruction or retry without writing."
          : "No matching excerpt found. Check the evidence trail before responding."}
      </p>
    );
  return (
    <div className="quotes">
      <small>
        {repair
          ? "Reference excerpts · verify before sharing"
          : refs[0].other
            ? "Other excerpts · check relevance"
            : "Use a source or write your own response"}
      </small>
      {refs.map(({ source, text, related }) => (
        <button
          key={source + text}
          disabled={!!related}
          onClick={() => choose(source + " · " + text)}
        >
          <span>
            {source}
            {related ? " · " + related + " only · reference only" : ""}
          </span>
          {text}
        </button>
      ))}
    </div>
  );
}
function Metrics({ s }) {
  const current = outcome(s);
  return (
    <div className="outcomes">
      <small>
        Human report · {s.retried ? "Before → Retry" : "Current attempt"}
      </small>
      <div>
        {["completed", "help", "unresolved"].map((k, i) => (
          <div key={k}>
            <b>
              {s.retried && <>{s.before[k]} → </>}
              {current[k]}
            </b>
            <span>{["Completed", "Help requests", "Unresolved steps"][i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Discovery({
  coverage,
  setCoverage,
  art,
  site,
  rows,
  load,
  scan,
  sample,
  error,
  history,
}) {
  const [filter, select] = useState("All");
  const [limit, more] = useState(6);
  const filtered = (rows || []).filter(
    (r) => filter === "All" || (r.scenario || "Recent work") === filter,
  );
  if (filter !== "All")
    filtered.sort((a, b) =>
      a.key.localeCompare(b.key, "en", { numeric: true }),
    );

  return (
    <>
      <section className="hero">
        <div>
          <small>
            <Plane /> Leave simulation · Jira
          </small>
          <h1>Can the handover hold up?</h1>
          <p>
            Cover a colleague’s work. Find the first step you can’t finish,
            repair the instructions and try again.
          </p>
        </div>
        {art}
      </section>
      <div className="row listTitle">
        <div>
          <small>{site || "Jira workspace"}</small>
          <h2>Choose a handover</h2>
        </div>
        <button onClick={scan}>
          <RefreshCw />
          Refresh
        </button>
      </div>
      {rows?.length > 0 ? (
        <>
          <Coverage
            rows={rows}
            history={history}
            load={load}
            read={invoke}
            state={coverage}
            setState={setCoverage}
          />
          <div className="chips filters">
            {[
              "All",
              "Leave rehearsal",
              "Documented control",
              "Recent work",
            ].map((f) => {
              const count =
                f === "All"
                  ? rows.length
                  : rows.filter((r) => (r.scenario || "Recent work") === f)
                      .length;
              return count ? (
                <button
                  key={f}
                  aria-pressed={filter === f}
                  onClick={() => {
                    select(f);
                    more(6);
                  }}
                >
                  {f} · {count}
                </button>
              ) : null;
            })}
          </div>
          <div className="cases">
            {filtered.slice(0, limit).map((w) => (
              <button
                key={w.key}
                className={
                  "case card " +
                  (w.scenario === "Documented control" ? "control" : "")
                }
                onClick={() => load(w.key)}
              >
                <small>
                  {w.scenario === "Documented control" ? (
                    <ShieldCheck />
                  ) : (
                    <BookOpen />
                  )}
                  {w.scenario || "Recent work"} · {w.key}
                </small>
                <b>{w.title}</b>
                <div className="row">
                  <span>
                    {w.count} Jira {w.count === 1 ? "link" : "links"}
                  </span>
                  <strong>
                    {history[w.key] ? "Resume" : "Start rehearsal"}{" "}
                    <ArrowRight />
                  </strong>
                </div>
              </button>
            ))}
          </div>
          {limit < filtered.length && (
            <button className="help" onClick={() => more(limit + 6)}>
              Show more · {filtered.length - limit} remaining
            </button>
          )}
        </>
      ) : (
        <section className="card welcome">
          <h2>
            {rows === null
              ? "Looking for visible Jira work…"
              : error
                ? "Recent work unavailable"
                : "Start with a practice handover"}
          </h2>
          <p>
            Use a Jira key below or play a three-step subscription adjustment
            using fictional records. Sample mode never writes to Jira.
          </p>
          <button className="primary" onClick={sample}>
            <FlaskConical />
            Try sample handover
          </button>
        </section>
      )}
      <section className="card lookup">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(e.target.issue.value.trim().toUpperCase());
          }}
        >
          <label htmlFor="issue">Open another Jira work item</label>
          <div className="row">
            <input
              id="issue"
              name="issue"
              required
              placeholder="Enter work item key"
              aria-label="Work item key"
            />
            <button className="primary">
              <Search />
              Read work item
            </button>
          </div>
        </form>
        <p>
          Reads use your access. Creating a task or posting a comment requires
          your confirmation.
        </p>
      </section>
      {rows?.length > 0 && (
        <button className="help" onClick={sample}>
          <FlaskConical />
          Practice with sample data
        </button>
      )}
    </>
  );
}

function LinkChoice({ title, work, value, exclude, change, locked }) {
  return (
    <>
      <label>
        {title}
        <select
          disabled={locked}
          value={value}
          onChange={(e) => change(e.target.value)}
        >
          <option value="">Unknown</option>
          {work.links.map((l) => (
            <option
              key={l.key + l.relation}
              value={l.key}
              disabled={l.key === exclude}
            >
              {l.key} · {l.title}
            </option>
          ))}
        </select>
      </label>
      {!value && (
        <div className="chips">
          {work.links
            .filter((l) => l.key !== exclude)
            .map((l) => (
              <button
                key={l.key + l.relation}
                disabled={locked}
                onClick={() => change(l.key)}
              >
                {l.key} · {l.title}
              </button>
            ))}
        </div>
      )}
    </>
  );
}

function Run({ work, s, patch, send, review, back, sample, retry }) {
  const [blocking, show] = useState(false);
  const [full, showFull] = useState(null);
  const [loading, reading] = useState(false);
  const book = work.report?.items.find((i) => i.key === s.runbook);
  const backups = [
    ...new Set(
      (work.report?.items || [])
        .map((i) => i.owner)
        .filter((n) => n && n !== work.owner),
    ),
  ];
  const question = decisions[s.index];
  const attempt = s.phase === "attempt" || s.phase === "retry";
  const reviewed = !!s.task || s.phase === "done";
  const refs = citations(work, s);
  const repairs = citations(work, s, true);
  const [editing, edit] = useState(false);
  const target = useRef(null);
  const screen = [
    s.phase,
    s.index,
    blocking,
    editing,
    s.task?.key,
    s.comment?.id,
  ].join("/");
  const previous = useRef(screen);
  useEffect(() => {
    if (previous.current === screen) return;
    previous.current = screen;
    const frame = requestAnimationFrame(() => {
      const heading = target.current;
      if (!heading) return;
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({
        block: "start",
        inline: "nearest",
        behavior: "instant",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [screen]);
  const anchor = { ref: target, tabIndex: -1, className: "decisionAnchor" };
  function record(gap, gapKind, gapRef) {
    patch(
      transition(
        { ...s, gap, gapKind, gapRef },
        editing ? "revise" : "block",
        work,
      ),
    );
    show(false);
    edit(false);
  }
  async function readBook() {
    reading(true);
    try {
      const b = await invoke("read", { key: s.runbook });
      showFull({
        key: s.runbook,
        available: !!b.description,
        text: b.description || "No visible description.",
      });
    } catch {
      showFull({
        key: s.runbook,
        text: "The full text could not be read. Check access in Jira.",
      });
    } finally {
      reading(false);
    }
  }
  return (
    <>
      <div className="row liveBack">
        <button onClick={back}>
          <ArrowLeft />
          All handovers
        </button>
        <small>Jira · {work.key} · Simulated leave</small>
      </div>
      <div className="caseTitle">
        <h1>{work.title}</h1>
        <p>
          Covering for {work.owner || "an unknown assignee"} · Existing
          assignments stay unchanged
        </p>
      </div>
      <Coach work={work} retry={!!s.comment} />
      <div className="evidenceBar">
        <span>Jira REST · {work.links.length} links</span>
        <span>Teamwork Graph · {graphLabel(work.report)}</span>
        <span>Confluence · {work.report?.confluence || "unavailable"}</span>
        <button
          onClick={() =>
            document
              .querySelector(".live .evidence")
              ?.scrollIntoView({ block: "start" })
          }
        >
          View evidence ↓
        </button>
      </div>
      <RouteCheck route={work.report?.route} />
      <div className="livegrid">
        <div>
          <section className="card dossier">
            <small>
              <Users />
              Coverage · simulation only
            </small>
            <div className="chips">
              {["Me", ...backups].map((n) => (
                <button
                  key={n}
                  disabled={s.phase === "done"}
                  aria-pressed={s.backup === n}
                  onClick={() => patch({ backup: n })}
                >
                  {n}
                </button>
              ))}
            </div>
            <input
              aria-label="Backup owner"
              placeholder="Or enter the acting backup"
              disabled={s.phase === "done"}
              value={s.backup}
              onChange={(e) => patch({ backup: e.target.value })}
            />
            <details open={s.index === 0}>
              <summary>Request · {work.key}</summary>
              <p>{work.description || "No recorded description"}</p>
            </details>
            <LinkChoice
              title="Runbook · check the suggested link"
              work={work}
              value={s.runbook}
              exclude={s.approval}
              locked={reviewed}
              change={(runbook) => patch({ runbook })}
            />
            {s.runbook && (
              <div className="procedure">
                <small>
                  <BookOpen />
                  {s.runbook} · Jira{" "}
                  {full?.key === s.runbook ? "description" : "excerpt"}
                </small>
                <p>
                  {full?.key === s.runbook
                    ? full.text
                    : book?.excerpt ||
                      "Open the full description to inspect this record."}
                </p>
                {book?.instruction && (
                  <p>
                    Comment {book.instruction.id} · {book.instruction.text}
                  </p>
                )}
                {full?.key !== s.runbook && (
                  <button
                    className="help"
                    disabled={loading}
                    onClick={readBook}
                  >
                    Read full runbook
                  </button>
                )}
              </div>
            )}
            <LinkChoice
              title="Approval reference · verify before use"
              work={work}
              value={s.approval}
              exclude={s.runbook}
              locked={reviewed}
              change={(approval) => patch({ approval })}
            />
            {!work.links.length && (
              <button className="help" onClick={sample}>
                Try sample handover
              </button>
            )}
          </section>
          <Connected work={work} report={work.report} />
        </div>
        <div className="rightlane">
          <section className="card exercise" aria-live="polite">
            <small>
              {s.phase === "done"
                ? "Outcome"
                : s.phase === "blocked"
                  ? "Blocked step"
                  : s.before
                    ? "Retry"
                    : "First attempt"}{" "}
              · {s.backup || "Choose a backup"}
            </small>
            <div className="steps">
              {["Verify", "Decide", "Record"].map((v, i) => (
                <span
                  key={v}
                  className={
                    s.index > i ? "passed" : s.index === i ? "currentStep" : ""
                  }
                >
                  {s.index > i ? <Check /> : i + 1} {v}
                </span>
              ))}
            </div>
            {s.before && !editing && s.phase !== "blocked" && (
              <div className="notice">
                <Flag />
                {s.before.step}
              </div>
            )}
            {s.previous?.map((r, i) => (
              <p key={i} className="receipt">
                Earlier step · {r.step} · Task {r.key}
                {r.id ? " · Comment " + r.id : ""}
              </p>
            ))}
            {s.task && (
              <p className="receipt">
                <Link2 />
                {s.task.key} ·{" "}
                {s.task.linked
                  ? "Linked to " + work.key
                  : "Created, link failed. Link manually in Jira."}
              </p>
            )}
            {s.comment && (
              <p className="receipt">
                Comment {s.comment.id} on {s.runbook} · {s.note}
              </p>
            )}
            {s.checks && (
              <section className="checks">
                <small>Evidence on retry · read back from Jira</small>
                {s.checks.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                <p>
                  These checks cover records only. Completion is self-reported.
                </p>
              </section>
            )}
            {attempt && (
              <>
                <h2 {...anchor}>
                  {blocking ? "What blocked you?" : question[1]}
                </h2>
                {!blocking && (
                  <p>
                    {question[2]} Cite a record or describe your action. An
                    excerpt alone does not establish a decision.
                  </p>
                )}
                {!blocking ? (
                  <>
                    <label>
                      Your response
                      <textarea
                        rows="2"
                        maxLength={1700}
                        value={s.answer}
                        onChange={(e) => patch({ answer: e.target.value })}
                        placeholder="Describe what you would do…"
                      />
                    </label>
                    <Sources
                      refs={refs}
                      choose={(answer) => patch({ answer })}
                    />
                    <button
                      className="primary"
                      disabled={!s.answer.trim() || !s.backup.trim()}
                      onClick={() => send("answer")}
                    >
                      Record my response <ArrowRight />
                    </button>
                    {!s.backup.trim() && (
                      <p>Choose “Me” or another backup to continue.</p>
                    )}
                    <button className="flag" onClick={() => show(true)}>
                      <Flag />
                      I’m blocked here
                    </button>
                  </>
                ) : (
                  <Observation
                    {...{ work, s, refs }}
                    save={record}
                    cancel={() => show(false)}
                  />
                )}
                <button className="help" onClick={() => send("help")}>
                  <LifeBuoy />
                  Log a help request
                </button>
              </>
            )}
            {s.phase === "blocked" && editing && (
              <>
                <h2 {...anchor}>Edit your observation</h2>
                <Observation
                  {...{ work, s, refs }}
                  editing
                  save={record}
                  cancel={() => edit(false)}
                />
              </>
            )}
            {s.phase === "blocked" && !editing && (
              <>
                <h2 {...anchor}>
                  {s.comment
                    ? "Test the instruction"
                    : s.task
                      ? "Review a proposed instruction"
                      : "Make the gap actionable"}
                </h2>
                <div className="notice">
                  <Flag />
                  {s.step}
                </div>
                {!s.task && (
                  <>
                    <p>
                      Only your observation is recorded here. Review a
                      documentation task before sharing it in Jira.
                    </p>
                    <button className="help" onClick={() => edit(true)}>
                      Edit observation
                    </button>
                    {!s.runbook && (
                      <p>Choose a linked Jira runbook to enable write-back.</p>
                    )}
                    <button
                      className="primary"
                      disabled={!s.runbook}
                      onClick={() =>
                        review({
                          name: "gap",
                          payload: {
                            source: work.key,
                            runbook: s.runbook,
                            step: s.step,
                          },
                        })
                      }
                    >
                      Review linked Jira task
                    </button>
                  </>
                )}
                {s.task && !s.comment && (
                  <>
                    <label>
                      Instruction for {s.runbook}
                      <textarea
                        rows="3"
                        value={s.note}
                        maxLength={1500}
                        onChange={(e) => patch({ note: e.target.value })}
                      />
                    </label>
                    <Sources
                      repair
                      refs={repairs}
                      choose={(note) => patch({ note })}
                    />
                    <p>
                      Check the source and audience. An excerpt is not proof
                      that the process owner approved this instruction.
                    </p>
                    <button
                      className="primary"
                      disabled={!s.note.trim()}
                      onClick={() =>
                        review({
                          name: "instruction",
                          payload: {
                            source: work.key,
                            runbook: s.runbook,
                            step: s.step,
                            note: s.note,
                          },
                        })
                      }
                    >
                      Review comment on {s.runbook}
                    </button>
                  </>
                )}
                <button
                  className={s.comment ? "primary" : "help"}
                  onClick={() => {
                    showFull(null);
                    retry();
                  }}
                >
                  {s.comment
                    ? "Retry blocked step"
                    : "Retry without another write"}
                  <ArrowRight />
                </button>
              </>
            )}
            {s.answers.length > 0 && (
              <details open={!question}>
                <summary>Recorded responses · {s.answers.length}/3</summary>
                {s.answers.map((a) => (
                  <p key={a.index}>
                    <b>{decisions[a.index][0]}</b> · {a.text}
                  </p>
                ))}
              </details>
            )}
            {s.phase === "attest" && (
              <>
                <p {...anchor}>
                  Confirm only if you could complete the simulated work using
                  this evidence. No operational decision has been executed.
                </p>
                <button className="primary" onClick={() => send("attest")}>
                  I completed this rehearsal
                </button>
                <button
                  onClick={() =>
                    patch({
                      phase: s.before ? "retry" : "attempt",
                      index: 2,
                      answers: s.answers.slice(0, 2),
                      answer: s.answers[2].text,
                    })
                  }
                >
                  Revise final step
                </button>
              </>
            )}
            {s.phase === "done" && (
              <>
                <h2 {...anchor}>Completion self-reported</h2>
                <p>
                  Recorded by the backup. Jira evidence and Rovo responses do
                  not independently verify completion.
                </p>
                <button className="primary" onClick={back}>
                  Compare another handover <ArrowRight />
                </button>
              </>
            )}
            <Metrics s={s} />
          </section>
        </div>
      </div>
    </>
  );
}

export default function Jira({ sample, art }) {
  const [coverage, setCoverage] = useState({});
  const [rows, list] = useState(null),
    [site, identify] = useState(""),
    [pending, review] = useState(),
    [history, save] = useState({}),
    [work, set] = useState(),
    [error, fail] = useState(""),
    [busy, lock] = useState(false);
  const latch = useRef(false);
  async function scan() {
    setCoverage({});
    list(null);
    fail("");
    try {
      list(await invoke("discover", {}));
    } catch {
      list([]);
      fail("Jira search is unavailable. Try a key or sample mode.");
    }
  }
  useEffect(() => {
    if (hosted) {
      import("@forge/bridge")
        .then(({ view }) => view.getContext())
        .then((ctx) => identify(ctx.siteUrl || "Jira Cloud"))
        .catch(() => identify("Jira Cloud"));
      scan();
    }
  }, []);
  const s = history[work?.key];
  function patch(changes) {
    save((prev) => ({
      ...prev,
      [work.key]: { ...prev[work.key], ...changes },
    }));
  }
  function send(event, value) {
    patch(transition(s, event, value));
  }
  async function request(name, payload) {
    if (latch.current) return;
    latch.current = true;
    lock(name);
    fail("");
    review(null);
    try {
      const result = await invoke(
        name === "retry" ? "workspace" : name,
        payload,
      );
      if (name === "retry") {
        if (result.key !== work.key) throw Error("Work item changed");
        const checks = retryEvidence(s.baseline || work, result, s);
        set(result);
        patch({ ...transition(s, "retry"), checks });
      } else if (name === "workspace") {
        set(result);
        save((prev) => ({
          ...prev,
          [result.key]: prev[result.key] || start(result),
        }));
      } else send(name === "gap" ? "task" : "posted", result);
    } catch {
      fail(
        name === "retry"
          ? "Could not reread Jira. The step remains blocked. Check access and try again."
          : name === "workspace"
            ? "Unable to read that item. Check its key and your Jira access."
            : "Write status uncertain. Check Jira for an existing task or comment before retrying.",
      );
    } finally {
      latch.current = false;
      lock(false);
    }
  }
  return (
    <main className="jira live">
      {!hosted ? (
        <section className="card">
          <h2>
            <Link2 />
            Open inside Jira
          </h2>
          <p>
            Use Apps → The Forgetting Company to rehearse real work with Rovo.
            Local mode is disconnected.
          </p>
          <button className="primary" onClick={sample}>
            Try sample handover
          </button>
        </section>
      ) : (
        <>
          {pending && (
            <Confirm
              action={pending}
              close={() => review(null)}
              submit={() => request(pending.name, pending.payload)}
            />
          )}
          {error && (
            <p role="alert" className="notice">
              {error}
            </p>
          )}
          {busy && (
            <p role="status">
              {busy === "retry"
                ? "Checking the latest Jira links, runbook and page versions…"
                : work
                  ? "Sending your confirmed Jira change…"
                  : "Reading Jira and connected evidence…"}
            </p>
          )}
          <fieldset disabled={busy}>
            {work ? (
              <Run
                key={work.key}
                {...{ work, s, patch, send, review, sample }}
                retry={() =>
                  request("retry", {
                    key: work.key,
                    ...(s.comment
                      ? {
                          check: {
                            id: s.comment.id,
                            runbook: s.runbook,
                            note: s.note,
                            step: s.step,
                          },
                        }
                      : {}),
                  })
                }
                back={() => {
                  set(null);
                  fail("");
                }}
              />
            ) : (
              <>
                <Discovery
                  {...{
                    coverage,
                    setCoverage,
                    art,
                    site,
                    rows,
                    scan,
                    sample,
                    error,
                    history,
                  }}
                  load={(key) => request("workspace", { key })}
                />
                {Object.keys(history).length > 0 && (
                  <section className="card history">
                    <h2>This session</h2>
                    {Object.entries(history).map(([k, v]) => (
                      <div key={k}>
                        <button
                          onClick={() => request("workspace", { key: k })}
                        >
                          {k} ·{" "}
                          {v.phase === "done"
                            ? "Self-reported complete"
                            : "Resume"}{" "}
                          <ArrowRight />
                        </button>
                        <Metrics s={v} />
                      </div>
                    ))}
                  </section>
                )}
              </>
            )}
          </fieldset>
        </>
      )}
    </main>
  );
}
