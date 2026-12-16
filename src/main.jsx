import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  ArrowRight,
  ArrowUpRight,
  RotateCcw,
  SlidersHorizontal,
  Check,
  LifeBuoy,
  Flag,
  Layers,
  Link2,
  ShieldCheck,
  Plane,
  X,
  FlaskConical,
  ChevronRight,
  CircleHelp,
} from "lucide-react";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/jetbrains-mono/index.css";
import "./style.css";
import {
  fresh,
  advance,
  hasPolicy,
  metrics,
  valid,
  titles,
  questions,
  instruction,
  reason,
} from "./model";
import Jira from "./JiraPanel.jsx";
const key = "tfc.sample.v2";
function session(c) {
  return { active: 0, runs: [fresh(c), fresh(c, true)] };
}
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (
      [0, 1].includes(data?.active) &&
      data.runs.length === 2 &&
      data.runs.every(
        (s) =>
          valid(s.config) &&
          ["play", "blocked", "edit", "done"].includes(s.phase) &&
          s.step >= 0 &&
          s.step <= 3,
      )
    )
      return data;
  } catch {}
  return session();
}
function Landscape() {
  return (
    <svg className="sky" viewBox="0 0 520 180" aria-hidden="true">
      <circle cx="390" cy="91" r="61" fill="#ffbf79" />
      <path
        fill="#515296"
        d="M0 183L118 137 173 153 274 94 338 120 389 103 423 115 520 66V183Z"
      />
      <path
        fill="#7776c7"
        d="M85 184L246 131 284 141 349 112 422 145 520 94V184Z"
      />
      <path fill="#a39ae7" d="M210 184L330 147 403 162 520 115V184Z" />
      <path fill="#383969" d="M319 182L418 154 442 157 520 132V182Z" />
      <path
        d="M18 114C100 141 154 61 125 60S106 148 270 69"
        fill="none"
        stroke="#d4d1ff"
        strokeWidth="1.8"
        strokeDasharray="5 6"
      />
      <g transform="translate(253 44) rotate(-12)">
        <path fill="#fff" d="M0 12L92 0 26 32Z" />
        <path fill="#b0a7ff" d="M26 32L92 0 39 52Z" />
        <path fill="#eceaff" d="M33 29L92 0 57 48Z" />
        <path fill="#8580c9" d="M33 29L39 52 44 38Z" />
      </g>
      <path
        stroke="#b7b4ea"
        strokeWidth="2"
        d="M188 35h12m-6-6v12m257 8h10m-5-5v10M218 93h7m-3-4v8"
      />
    </svg>
  );
}
function Person({ name, away }) {
  return (
    <div className="person">
      <span className={away ? "avatar" : "avatar mint"}>
        {name
          .split(/\s+/)
          .slice(0, 2)
          .map((n) => n[0])
          .join("")
          .toUpperCase()}
      </span>
      <div>
        <small>{away ? "On leave" : "Backup · You"}</small>
        <b>{name}</b>
      </div>
    </div>
  );
}
function Score({ s }) {
  const m = metrics(s);
  return (
    <section className="score">
      <div>
        <small>Observed results</small>
        <b>{s.before ? "Retry" : "This attempt"}</b>
      </div>
      {["completed", "help", "unresolved"].map((k, i) => (
        <div key={k}>
          <small>
            {["Tasks completed", "Help requests", "Unresolved steps"][i]}
          </small>
          <b>
            {s.before && <span>{s.before[k]} → </span>}
            {m[k]}
            {i === 0 ? " / 1" : ""}
          </b>
        </div>
      ))}
    </section>
  );
}
function Settings({ s, close, save }) {
  const [c, set] = useState(s.config);
  return (
    <dialog
      ref={(d) => {
        if (d && !d.open) d.showModal();
      }}
      onCancel={close}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (valid(c)) save(fresh(c, s.control));
        }}
      >
        <div className="row">
          <h2>Edit scenario</h2>
          <button type="button" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        <p>Saving restarts both sample attempts. Jira stays untouched.</p>
        {Object.entries({
          owner: "On leave",
          backup: "Backup",
          customer: "Customer",
          approver: "Approval team",
          amount: "Credit in USD ($251–99,999)",
        }).map(([k, v]) => (
          <label key={k}>
            {v}
            <input
              required
              maxLength="32"
              type={k === "amount" ? "number" : "text"}
              value={c[k]}
              onChange={(e) =>
                set({
                  ...c,
                  [k]: k === "amount" ? Number(e.target.value) : e.target.value,
                })
              }
            />
          </label>
        ))}
        {!valid(c) && (
          <p role="alert">
            Use distinct owners, fill every field and keep the credit in range.
          </p>
        )}
        <button className="primary" disabled={!valid(c)}>
          Save and restart
        </button>
      </form>
    </dialog>
  );
}
function Play({ s, send, restart }) {
  const [hint, show] = useState(false),
    [draft, write] = useState("");
  const c = s.config;
  const q = questions(c)[s.step],
    gap = s.step === 1 && !s.note;
  return (
    <section className="card play" aria-live="polite">
      <div className="row">
        <small className="purple">
          {s.phase === "done"
            ? "Result"
            : s.phase !== "play"
              ? "Documentation gap"
              : "Your turn · " + (s.before ? "Retry" : "Backup")}
        </small>
        <div className="dots">
          {titles.map((t, i) => (
            <i
              key={t}
              className={i < s.step ? "ok" : i === s.step ? "now" : ""}
            />
          ))}
        </div>
      </div>
      {s.phase === "play" ? (
        <>
          <h2>{q[0]}</h2>
          <p>
            {gap
              ? "The runbook calls for approval but gives no routing instructions. Record where you got stuck."
              : "Use the runbook to choose one action."}
          </p>
          {gap ? (
            <>
              <div className="notice">
                <CircleHelp />
                {reason}
              </div>
              <button className="primary" onClick={() => send("block")}>
                <Flag /> Record blocked step
              </button>
            </>
          ) : (
            q[1].map((a, i) => (
              <button
                className="option"
                key={a}
                onClick={() => send("answer", i)}
              >
                <span>{"ABC"[i]}</span>
                {a}
                <ChevronRight />
              </button>
            ))
          )}
          {s.misses > 0 && (
            <p role="alert">
              That action doesn’t match step {s.step + 1}. Check the runbook and
              try again.
            </p>
          )}
          {hint ? (
            <p className="hint">
              {gap
                ? "No route is recorded. Flag the gap to ask for an instruction."
                : "Look for “" +
                  q[1][q[2]] +
                  "” in the instructions for this step."}
            </p>
          ) : (
            <button
              className="help"
              onClick={() => {
                show(true);
                send("help");
              }}
            >
              <LifeBuoy /> Ask for help
            </button>
          )}
        </>
      ) : s.phase === "blocked" ? (
        <>
          <h2>Blocked at step 2</h2>
          <p>{s.block.title} · Your observation</p>
          <div className="notice">{s.block.question}</div>
          <p>
            Link a documentation task to OPS-248. This sample stays in your
            browser.
          </p>
          <button className="primary" onClick={() => send("create")}>
            <Link2 />
            Create linked sample task
          </button>
        </>
      ) : s.phase === "edit" ? (
        <>
          <h2>Repair the runbook</h2>
          <p>
            {s.task.key} relates to {s.task.source} · Sample Jira task
          </p>
          <label>
            Step 2 instruction
            <textarea
              rows="3"
              value={draft}
              onChange={(e) => write(e.target.value)}
              placeholder="Add the queue, request type and approval rule…"
            />
          </label>
          <button className="help" onClick={() => write(instruction(c))}>
            Insert sample policy <ArrowUpRight />
          </button>
          <p>
            Include {c.approver}, Billing exceptions, the invoice and written
            approval.
          </p>
          <button
            className="primary"
            disabled={!hasPolicy(draft, c)}
            onClick={() => send("repair", draft)}
          >
            Save and retry <ArrowRight />
          </button>
        </>
      ) : (
        <>
          <h2>Handover complete</h2>
          <p>
            {s.before
              ? "You cleared the blocked approval step with the updated runbook."
              : s.control
                ? "You completed all three steps with the full runbook."
                : "All three steps completed."}
          </p>
          <Score s={s} />
          <button className="primary" onClick={() => restart(!s.control)}>
            {s.control ? "View leave rehearsal" : "View documented control"}
            <ArrowRight />
          </button>
        </>
      )}
    </section>
  );
}

function App() {
  const [data, update] = useState(load),
    [edit, editing] = useState(false),
    [jira, connect] = useState(window.parent !== window),
    [saved, persist] = useState(true);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      persist(false);
    }
  }, [data]);
  const s = data.runs[data.active],
    c = s.config;
  function set(next) {
    update({
      ...data,
      runs: data.runs.map((run, i) => (i === data.active ? next : run)),
    });
  }
  function restart(control) {
    update({ ...data, active: Number(control) });
  }
  return (
    <>
      <header>
        <nav>
          <strong>
            <span className="logo">
              <Layers />
            </span>
            The Forgetting Company
          </strong>
          <div className="tools">
            <button
              className={!jira ? "active" : ""}
              onClick={() => connect(false)}
            >
              <FlaskConical />
              Sample mode
            </button>
            <button
              className={jira ? "active" : ""}
              onClick={() => connect(true)}
            >
              <Link2 />
              Jira
            </button>
          </div>
        </nav>
      </header>
      <main hidden={jira}>
        <div className="row title">
          <h1>Handover rehearsal</h1>
          <div className="tools">
            <button onClick={() => editing(true)}>
              <SlidersHorizontal />
              Edit scenario
            </button>
            <button
              onClick={() => {
                if (
                  confirm(
                    "Reset both sample ownership and progress to the defaults?",
                  )
                )
                  update(session());
              }}
            >
              <RotateCcw />
              Reset
            </button>
          </div>
        </div>
        {!saved && <p>Storage unavailable. Progress lasts until reload.</p>}
        <section className="hero">
          <Landscape />
          <div>
            <small>
              <Plane /> Simulated leave · OPS-248
            </small>
            <h2>Subscription adjustment</h2>
            <p>
              Cover for {c.owner} and process a ${c.amount} credit for{" "}
              {c.customer}.
            </p>
          </div>
        </section>
        <section className="people">
          <Person name={c.owner} away />
          <ArrowRight />
          <Person name={c.backup} />
          <div className="team">
            <ShieldCheck />
            <div>
              <small>Approval required</small>
              <b>{c.approver} · FIN-36</b>
            </div>
          </div>
        </section>
        <div className="row tabs">
          <div className="tools">
            {["Leave rehearsal", "Documented control"].map((t, i) => (
              <button
                key={t}
                className={s.control === !!i ? "selected" : ""}
                onClick={() => {
                  if (s.control !== !!i) restart(!!i);
                }}
              >
                {t}
              </button>
            ))}
          </div>
          <span>
            {s.phase === "done" ? (
              <button onClick={() => set(fresh(c, s.control))}>
                <RotateCcw />
                Run again
              </button>
            ) : (
              "Step " + (s.step + 1) + " of 3"
            )}
          </span>
        </div>
        <div className="grid">
          <section className="card book">
            <div className="row">
              <h2>
                <BookOpen />
                Runbook
              </h2>
              <small>DOC-17 · v{s.note ? "2" : "1"}</small>
            </div>
            {titles.map((t, i) => (
              <article key={t} className={i === s.step ? "current" : ""}>
                <span className="num">
                  {i < s.step ? <Check /> : "0" + (i + 1)}
                </span>
                <div>
                  <b>{t}</b>
                  <p>
                    {
                      [
                        "Match the invoice and account ID to the original request.",
                        s.note ||
                          "Credits over $250 need approval. The route is unrecorded.",
                        "Log the approval link and credit amount in the case.",
                      ][i]
                    }
                  </p>
                </div>
              </article>
            ))}
            {s.task && (
              <small>
                <Link2 />
                {s.task.key} · {s.note ? "Instruction added" : "Open"} · Sample
              </small>
            )}
          </section>
          <Play
            key={[
              s.step,
              s.phase,
              s.control,
              !!s.before,
              c.owner,
              c.backup,
              c.amount,
              c.customer,
              c.approver,
            ].join("/")}
            s={s}
            send={(e, v) => set(advance(s, e, v))}
            restart={restart}
          />
        </div>
        {s.phase !== "done" && (
          <Score s={{ ...s, before: s.note ? s.before : null }} />
        )}
        <footer>
          Sample data · No account, permission or assignment changes. Unrecorded
          knowledge is unknown.
        </footer>
        {edit && (
          <Settings
            s={s}
            close={() => editing(false)}
            save={(v) => {
              update({ ...session(v.config), active: data.active });
              editing(false);
            }}
          />
        )}
      </main>
      <div hidden={!jira}>
        <Jira sample={() => connect(false)} art={<Landscape />} />
      </div>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
