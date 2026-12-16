import React, { useState } from "react";
import { gaps, observationDraft } from "./observations.js";

export function Observation({
  work,
  s,
  refs: suggestions,
  save,
  cancel,
  editing = false,
}) {
  const refs = suggestions.filter((r) => !r.related);
  const [selected, select] = useState(editing ? s.gapKind || "" : "");
  const [draft, write] = useState(editing ? s.gap : "");
  const [source, pick] = useState(
    Math.max(
      0,
      refs.findIndex((r) =>
        editing
          ? s.gapRef === r.source + " · " + r.text
          : s.answer === r.source + " · " + r.text,
      ),
    ),
  );
  const ref = refs[source];
  function choose(label, index = source) {
    select(label);
    write(observationDraft(work, s, label, refs[index]));
  }
  return (
    <div className="observation">
      <div className="chips" role="group" aria-label="What blocked you?">
        {[...gaps[s.index].map(([name]) => name), "Other"].map((label) => (
          <button
            key={label}
            aria-pressed={selected === label}
            onClick={() => choose(label)}
          >
            {label}
          </button>
        ))}
      </div>
      {ref && (
        <details className="reference">
          <summary>
            Evidence · {ref.source} ·{" "}
            {ref.text.length > 75 ? ref.text.slice(0, 74) + "…" : ref.text}
          </summary>
          {refs.map((r, i) => (
            <button
              key={r.source + r.text}
              aria-pressed={i === source}
              onClick={() => {
                pick(i);
                if (
                  selected &&
                  draft === observationDraft(work, s, selected, ref)
                )
                  choose(selected, i);
              }}
            >
              {r.source} · {r.text}
            </button>
          ))}
        </details>
      )}
      <label>
        Observed blocker · step {s.index + 1}
        <textarea
          rows="5"
          maxLength={1200}
          value={draft}
          placeholder="Choose a gap above or describe what you could not verify."
          onChange={(e) => {
            write(e.target.value);
          }}
        />
      </label>
      <p>Review the wording and references. This saves to your session only.</p>
      <button
        className="primary"
        disabled={!draft.trim()}
        onClick={() =>
          save(
            draft.trim(),
            selected,
            ref ? ref.source + " · " + ref.text : null,
          )
        }
      >
        {editing ? "Save observation" : "Record blocker locally"}
      </button>
      <button onClick={cancel}>
        {editing ? "Cancel edit" : "Back to response"}
      </button>
    </div>
  );
}
