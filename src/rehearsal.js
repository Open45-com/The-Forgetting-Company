export const decisions = [
  [
    "Verify the request",
    "Which records would you match before acting?",
    "Name the request and the evidence you checked.",
  ],
  [
    "Route approval",
    "Where would you send this for approval?",
    "Name the queue, request type and required evidence.",
  ],
  [
    "Close the loop",
    "What would you record after approval?",
    "Describe the decision and the record you would update.",
  ],
];
export function start(work) {
  const book = work.links.find((l) =>
    /run[ -]?book|procedure|playbook|checklist|instructions/i.test(l.title),
  );
  const approval = work.links.find(
    (l) => l.key !== book?.key && /approv|authori[sz]/i.test(l.title),
  );
  return {
    phase: "attempt",
    index: 0,
    help: 0,
    answers: [],
    backup: "",
    runbook: book?.key || "",
    approval: approval?.key || "",
    note: "",
    answer: "",
    gap: "",
    before: null,
    task: null,
    comment: null,
    unresolved: 0,
  };
}
export function outcome(s) {
  return {
    completed: s.phase === "done" ? 1 : 0,
    help: s.help,
    unresolved: s.unresolved,
  };
}
export function transition(s, event, value) {
  const playing = ["attempt", "retry"].includes(s.phase);
  if (event === "help" && playing) return { ...s, help: s.help + 1 };
  if (event === "answer" && playing && s.backup.trim() && s.answer.trim()) {
    const answers = [...s.answers, { index: s.index, text: s.answer.trim() }];
    return {
      ...s,
      answers,
      index: s.index + 1,
      answer: "",
      phase: s.index === 2 ? "attest" : s.phase,
      unresolved: 0,
    };
  }
  if (event === "attest" && s.phase === "attest" && s.answers.length === 3)
    return { ...s, phase: "done" };
  if (event === "block" && playing && s.gap.trim()) {
    const step =
      "Step " +
      (s.index + 1) +
      " · " +
      decisions[s.index][0] +
      " — " +
      s.gap.trim();
    const archive =
      s.task && s.index !== s.blockIndex
        ? {
            previous: [
              ...(s.previous || []),
              { step: s.step, key: s.task.key, id: s.comment?.id },
            ],
            task: null,
            comment: null,
            note: "",
          }
        : {};
    return {
      ...s,
      ...archive,
      phase: "blocked",
      blockIndex: s.index,
      unresolved: 1,
      step,
      answer: "",
      before: s.before || { ...outcome(s), unresolved: 1, step },
    };
  }
  if (
    event === "task" &&
    s.phase === "blocked" &&
    s.runbook &&
    !s.task &&
    value?.key
  )
    return { ...s, task: value };
  if (event === "posted" && s.phase === "blocked" && s.task && value?.id)
    return { ...s, comment: value };
  if (event === "retry" && s.phase === "blocked")
    return {
      ...s,
      phase: "retry",
      help: s.retried ? s.help : 0,
      retried: true,
      gap: "",
      answer: "",
    };
  return s;
}
export function discoverRows(issues) {
  const unique = new Map();
  for (const item of issues) {
    if (!item?.fields?.summary || !item.key) continue;
    const labels = item.fields.labels || [];
    const scenario = labels.includes("handover-gap")
      ? "Leave rehearsal"
      : labels.includes("documented-control")
        ? "Documented control"
        : undefined;
    const count = item.fields.issuelinks?.length || 0;
    if (
      count ||
      scenario ||
      /handover|adjustment|credit|rehears/i.test(item.fields.summary)
    )
      unique.set(item.key, {
        key: item.key,
        title: item.fields.summary,
        count,
        scenario,
      });
  }
  return [...unique.values()]
    .sort(
      (a, b) =>
        Number(!!b.scenario) - Number(!!a.scenario) ||
        (a.scenario
          ? Number(a.scenario === "Documented control") -
            Number(b.scenario === "Documented control")
          : b.count - a.count),
    )
    .slice(0, 4);
}
