// These are human observations. A label, missing link or selected approver never chooses one.
export const gaps = [
  [
    [
      "Request unclear",
      "I could not determine what change the request calls for.",
    ],
    [
      "Record unclear",
      "I could not identify which record to check against the request.",
    ],
    [
      "Verification criteria unclear",
      "I could not determine what must match before proceeding.",
    ],
  ],
  [
    [
      "Route missing",
      "I could not find where to submit the request for sign-off. Please document the submission location.",
    ],
    [
      "Approver unclear",
      "I could not identify who can approve this request. Please specify the approving role.",
    ],
    [
      "Required evidence unclear",
      "I could not determine what evidence to include when requesting approval.",
    ],
  ],
  [
    ["Destination unclear", "I could not find where to record the outcome."],
    [
      "Details unclear",
      "I could not determine which details to record with the outcome.",
    ],
    [
      "Handoff unclear",
      "I could not determine who should receive the completed record.",
    ],
  ],
];

export function observationDraft(work, state, label, ref) {
  const finding = gaps[state.index]?.find(([name]) => name === label)?.[1];
  if (!finding) return "";
  const evidence = ref?.source || state.runbook || work.key;
  return (
    finding +
    "\nSource: " +
    work.key +
    " · Evidence: " +
    evidence +
    (state.index === 1 && state.approval && state.approval !== evidence
      ? " · Approval reference: " + state.approval
      : "")
  );
}
