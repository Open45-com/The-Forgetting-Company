export const defaults = {
  owner: "Maya Chen",
  backup: "Leo Park",
  customer: "Northstar Studio",
  approver: "Finance Ops",
  amount: 480,
};
export const titles = [
  "Check the request",
  "Route the approval",
  "Record the adjustment",
];
export const reason =
  "Which queue and request type should receive the approval?";
export function instruction(c) {
  return (
    "Open " +
    c.approver +
    " → Billing exceptions. Attach the invoice and wait for written approval."
  );
}
export function fresh(config = defaults, control = false) {
  return {
    config,
    control,
    step: 0,
    phase: "play",
    help: 0,
    misses: 0,
    note: control ? instruction(config) : "",
    block: null,
    task: null,
    before: null,
  };
}
export function metrics(s) {
  return {
    completed: s.step === 3 ? 1 : 0,
    help: s.help,
    unresolved: s.block && s.step <= s.block.step ? 1 : 0,
  };
}
export function questions(c) {
  return [
    [
      "What should you check first?",
      ["The renewal date", "Invoice and account ID", "The sales forecast"],
      1,
    ],
    [
      "Where should the approval go?",
      [
        "Sales → Renewals",
        c.approver + " → Billing exceptions",
        "Support → Refunds",
      ],
      1,
    ],
    [
      "What goes in the case record?",
      [
        "Approval link and credit amount",
        "Customer name only",
        "Next renewal date",
      ],
      0,
    ],
  ];
}
export function advance(s, event, value) {
  if (event === "answer" && s.phase === "play") {
    if (s.step === 1 && !s.note) return s;
    if (value !== questions(s.config)[s.step][2])
      return { ...s, misses: s.misses + 1 };
    return {
      ...s,
      step: s.step + 1,
      phase: s.step === 2 ? "done" : "play",
      misses: 0,
    };
  }
  if (event === "help" && s.phase === "play") return { ...s, help: s.help + 1 };
  if (event === "block" && s.phase === "play" && s.step === 1 && !s.note) {
    const blocked = {
      ...s,
      phase: "blocked",
      block: { step: s.step, title: titles[s.step], question: reason },
    };
    return { ...blocked, before: metrics(blocked) };
  }
  if (event === "create" && s.phase === "blocked")
    return {
      ...s,
      phase: "edit",
      task: {
        key: "OPS-249",
        source: "OPS-248",
        type: "Relates",
        summary: "Document " + s.block.title.toLowerCase(),
      },
    };
  if (event === "repair" && s.phase === "edit" && hasPolicy(value, s.config))
    return {
      ...s,
      phase: "play",
      note: value.trim(),
      step: 0,
      help: 0,
      misses: 0,
    };
  return s;
}
export function valid(c) {
  return (
    ["owner", "backup", "customer", "approver"].every(
      (k) => typeof c[k] === "string" && c[k].trim(),
    ) &&
    c.owner.trim().toLowerCase() !== c.backup.trim().toLowerCase() &&
    Number.isInteger(c.amount) &&
    c.amount > 250 &&
    c.amount <= 99999
  );
}

export function hasPolicy(value, c) {
  return (
    typeof value === "string" &&
    [c.approver, "billing exceptions", "invoice", "written approval"].every(
      (v) => value.toLowerCase().includes(v.toLowerCase()),
    )
  );
}
