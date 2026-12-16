export const decisions = [
  [
    "Verify the request",
    "Which records would you match before acting?",
    "Name the request and the evidence you checked.",
  ],
  [
    "Check the decision",
    "What decision or approval is needed?",
    "Identify the decision maker and supporting evidence, if approval applies.",
  ],
  [
    "Close the loop",
    "What would you record when finished?",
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
  const revising = event === "revise" && s.phase === "blocked" && !s.task;
  if (((event === "block" && playing) || revising) && s.gap.trim()) {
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
      baseline:
        s.blockIndex === s.index && s.baseline
          ? s.baseline
          : value && {
              links: value.links.map(({ key }) => ({ key })),
              report: {
                items:
                  value.report?.items
                    .filter((i) => i.key === s.runbook)
                    .map(({ key, excerpt }) => ({ key, excerpt })) || [],
                pages:
                  value.report?.pages.map(({ id, version }) => ({
                    id,
                    version,
                  })) || [],
              },
            },
      unresolved: 1,
      step,
      answer: "",
      before:
        revising && !s.retried
          ? { ...s.before, step }
          : s.before || { ...outcome(s), unresolved: 1, step },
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
      /handover|renewal|rehears|purchase order|adjustment|credit/i.test(
        item.fields.summary,
      )
    )
      unique.set(item.key, {
        key: item.key,
        title: item.fields.summary,
        ...(item.fields.assignee?.accountId
          ? {
              ownerId: item.fields.assignee.accountId,
              owner: item.fields.assignee.displayName || "Assigned",
            }
          : {}),
        count,
        scenario,
      });
  }
  const byKey = (a, b) => a.key.localeCompare(b.key, "en", { numeric: true });
  const rows = [...unique.values()].sort(byKey);
  const featured = ["Leave rehearsal", "Documented control"]
    .map((type) => rows.find((r) => r.scenario === type))
    .filter(Boolean);
  return [
    ...featured,
    ...rows.filter((r) => !featured.includes(r) && r.scenario),
    ...rows.filter((r) => !r.scenario),
  ];
}
