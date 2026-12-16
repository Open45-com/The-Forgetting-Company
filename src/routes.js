// High-precision English patterns for a submission instruction plus a concrete destination.
// Never use labels, titles, assignees or inferred organizational knowledge as route evidence.
const unsafe =
  /\b(?:no|not|never|without|cannot|avoid|stop|ignore|except|unless|unknown|unclear|unconfirmed|unverified|unavailable|undocumented|unspecified|missing|unrecorded|unassigned|unidentified|undecided|tbd|tbc|pending|deprecated|retired|obsolete|disabled|closed|invalid|incorrect|wrong|former|previously|old|example|hypothetical|maybe|might|perhaps|possibly|could|should|if|whether|where|which|uncertain|unsure|unresolved|placeholder|unapproved|proposed|suggested|draft|unusable|inaccessible|forbidden|undetermined|omit|deny|revoked|inactive|discontinued|expired|unreliable|incorrectly|disallowed)\b|n['’]t\b|[?<>]|\[\s*(?:insert|name|queue|destination)/i;
const generic =
  /^(?:(?:a|an|the|any|some|this|that|your|our|their|its|right|correct|designated|appropriate|relevant|usual|named|specified|assigned|proper|same|available|intake|review|submission|approval|request|approvals|new|internal|shared|respective|dedicated|existing|applicable|provided|selected|target|configured|required|another|team|matching|specific|official|default|linked|above|below|current|preferred|normal|standard|approved)\s+)*(?:queue|portal|form|mailbox|inbox|channel|desk|board|folder|workflow|project)$/i;
const named =
  /^(?:the\s+)?((?:[\p{L}\d][\p{L}\d&'’_-]*\s+){1,6}(?:queue|portal|form|mailbox|inbox|channel|desk|board|folder|workflow|project))\b/iu;
const address =
  /^(?:https:\/\/[^\s,;<>]+|[\w.+-]+@[\w.-]+\.[a-z]{2,}|#[\w-]{2,})/i;
const action =
  /^(?:(?:step\s*)?\d+[.):\-]?\s*|[-*•]\s*)?(?:please\s+)?(?:(?:open|visit|use|access)\s+|(?:send|route|file|submit|post|forward|escalate|raise|lodge|upload|create|email)\b[^.,;!?]{0,100}?\b(?:to|in|via|through|at|into|using|on)\s+|email\s+)/i;

export function destination(line) {
  if (
    typeof line !== "string" ||
    line.length > 500 ||
    unsafe.test(line.replace(/@[\w.-]+\.[a-z]{2,}/gi, "@domain"))
  )
    return null;
  const clean = line
    .trim()
    .replace(/^(?:[A-Z][A-Z0-9_]+-\d+|Confluence \d+) · /, "");
  const prefix = clean.match(action)?.[0];
  if (!prefix) return null;
  const tail = clean.slice(prefix.length).replace(/^["“]/, "");
  const direct = tail.match(address)?.[0];
  if (direct) return direct.replace(/[.!)]+$/, "");
  const candidate = tail.match(named);
  if (
    !candidate ||
    generic.test(candidate[1]) ||
    /\b(?:for|via|from|and|to|using|through|with|or|in|on|is)\b/i.test(
      candidate[1],
    )
  )
    return null;
  const after = tail.slice(candidate[0].length);
  if (
    !/^(?:$|["”.,;:!]|\s+(?:and|to|for|with|then|using|before|after)\b)/i.test(
      after,
    )
  )
    return null;
  return candidate[1];
}

export function restrictedTo(line = "") {
  return (
    line
      .match(
        /\b(?:for\s+(?:rehearsal\s+)?|only\s+for\s+)([A-Z][A-Z0-9_]+-\d+)\s+only\b/i,
      )?.[1]
      ?.toUpperCase() ||
    line
      .match(/\bonly\s+for\s+(?:rehearsal\s+)?([A-Z][A-Z0-9_]+-\d+)\b/i)?.[1]
      ?.toUpperCase()
  );
}
export function routeLines(text) {
  if (!text) return [];
  const sentences = text.split(/\n+|(?<=[.!?])\s+(?=[A-Z0-9])/);
  if (text.length >= 600) sentences.pop();
  return sentences.map((v) => v.trim()).filter((line) => destination(line));
}
export function commentInstruction(text) {
  const trimmed = text?.trim() || "";
  if (!trimmed.startsWith("Handover instruction · ")) return trimmed;
  return trimmed.includes("\n") ? trimmed.split("\n").at(-1) : "";
}
export function routeEvidence(report) {
  const sources = [
    [report.source.key, report.source.excerpt],
    ...report.items.map((i) => [i.key, i.excerpt]),
    ...report.pages.map((p) => ["Confluence " + p.id, p.excerpt]),
  ];
  for (const item of report.items) {
    // The observation at the head of an app comment is not a proposed repair.
    const comment = item.instruction;
    if (comment?.id && comment.text?.length < 600) {
      sources.push([
        item.key + " comment " + comment.id,
        commentInstruction(comment.text),
      ]);
    }
  }
  const limited =
    report.incomplete ||
    report.items.some((i) => i.instruction?.text?.length >= 600) ||
    [report.graph, report.confluence].some(
      (s) => s === "partial" || s === "unavailable",
    ) ||
    report.pages.some((p) => !p.excerpt) ||
    sources.some(([, text]) => text?.length >= 600);
  const candidates = [],
    relatedOnly = [];
  for (const [source, text] of sources) {
    for (const excerpt of routeLines(text)) {
      const scope = restrictedTo(excerpt);
      const list =
        scope && scope !== report.source.key ? relatedOnly : candidates;
      if (!list.some((c) => c.source === source && c.excerpt === excerpt))
        list.push({
          source,
          excerpt,
          destination: destination(excerpt),
          ...(scope ? { scope } : {}),
        });
    }
  }
  return routeResult(candidates, limited, relatedOnly);
}
export function routeResult(candidates = [], limited = true, relatedOnly = []) {
  const state = candidates.length
    ? "candidate"
    : limited
      ? "incomplete"
      : "not_found";
  const summary = {
    candidate:
      "Explicit submission destination candidate. Verify it before use.",
    incomplete:
      "Incomplete access or coverage. Cannot verify a submission destination.",
    not_found: "No explicit submission destination found in visible evidence.",
  }[state];
  return {
    state,
    summary,
    limited: !!limited,
    candidates: candidates.slice(0, 4),
    relatedOnly: relatedOnly.slice(0, 2),
    guidance:
      "An approver is not a destination. Never say the route is known. Never transfer relatedOnly instructions to this request. Cite only returned candidates with their source and excerpt. Missing evidence does not prove absence.",
  };
}
