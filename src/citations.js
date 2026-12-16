import {
  destination,
  restrictedTo,
  routeLines,
  commentInstruction,
} from "./routes.js";
// Select verbatim excerpts, never infer a procedure from a label or an owner.
const cues = [
  /\b(check|verify|compare|confirm|match|validate|review|inspect)\b/i,
  /\b(approval|approve|approver|sign.off|send|route|submit|escalate|authorize|authorise|decision|notify|open|use|visit|access|file|upload|post)\b/i,
  /\b(record|save|attach|log|close|update|document|archive|store|capture)\b/i,
];
const uncertain =
  /\b(unknown|unrecorded|missing|undocumented|tbd|unspecified|unclear|not (?:yet )?(?:documented|specified|recorded|provided|known|available)|no (?:recorded )?(?:route|instructions?))\b|\?/i;
export function citations(work, s, repair = false) {
  const index = s.index;
  if (!cues[index]) return [];
  const items = work.report?.items || [];
  const book = items.find((i) => i.key === s.runbook);
  const approval = items.find((i) => i.key === s.approval);
  const sources = [
    [book?.key, book?.excerpt],
    [approval?.key, approval?.excerpt],
    ...(work.report?.pages || []).map((p) => ["Confluence " + p.id, p.excerpt]),
    [work.key, work.description],
    ...items
      .filter((i) => i !== book && i !== approval)
      .map((i) => [i.key, i.excerpt]),
  ];
  const refs = [];
  if (index === 1) {
    const routes = [
      ...(work.report?.route?.candidates || []),
      ...(work.report?.route?.relatedOnly || []),
    ];
    for (const item of items) {
      const c = item.instruction;
      if (c?.id && c.text?.length < 600) {
        for (const excerpt of routeLines(commentInstruction(c.text)))
          routes.push({ source: item.key + " comment " + c.id, excerpt });
      }
    }
    for (const { source, excerpt } of routes) {
      if (!destination(excerpt) || refs.some((r) => r.text === excerpt))
        continue;
      const scope = restrictedTo(excerpt);
      const related = scope && scope !== work.key;
      if (
        repair &&
        (related ||
          source === s.runbook ||
          source.startsWith(s.runbook + " comment "))
      )
        continue;
      refs.push({
        source,
        text: excerpt,
        ...(related ? { related: scope } : {}),
      });
    }
  }
  const other = [];
  if (
    s.comment &&
    s.blockIndex === index &&
    work.commentCheck === "matches" &&
    (!restrictedTo(s.note) || restrictedTo(s.note) === work.key) &&
    !repair
  )
    refs.push({ source: s.runbook + " comment " + s.comment.id, text: s.note });
  for (const [source, body] of sources) {
    if (!body || !source || (repair && source === s.runbook)) continue;
    const lines = body
      .split(/\n+|(?<=[.!?])\s+(?=[A-Z0-9])|\s+(?=\d+[.)]\s)/)
      .map((v) => v.trim())
      .filter(Boolean);
    for (const line of lines) {
      if (
        line.length > 360 ||
        line.length < 8 ||
        refs.some((r) => r.text === line)
      )
        continue;
      if (restrictedTo(line) && restrictedTo(line) !== work.key) {
        if (index === 1 && !repair && destination(line))
          refs.push({ source, text: line, related: restrictedTo(line) });
        continue;
      }
      if (!cues[index].test(line)) {
        if (!repair && !other.some((r) => r.source === source))
          other.push({ source, text: line, other: true });
        continue;
      }
      if (repair && (uncertain.test(line) || !/[.!]$/.test(line))) continue;
      if (repair && index === 1) {
        if (s.gapKind === "Route missing" && !destination(line)) continue;
        if (
          !destination(line) &&
          !/\b(?:notify|contact|escalate|send|obtain|refer|assign)\s+\S+/i.test(
            line,
          )
        )
          continue;
      }
      refs.push({ source, text: line });
    }
  }
  if (index === 1) {
    const priority = (r) => (r.related ? 1 : destination(r.text) ? 2 : 0);
    refs.sort((a, b) => priority(b) - priority(a));
  }
  return (refs.length ? refs : other).slice(0, 4);
}

export function retryEvidence(previous, next, s) {
  const book = (w) => w.report?.items.find((i) => i.key === s.runbook);
  const before = book(previous),
    after = book(next);
  const changes = [];
  if (s.task) {
    const was = previous.links.some((i) => i.key === s.task.key);
    const linked = next.links.some((i) => i.key === s.task.key);
    changes.push(
      s.task.key +
        (linked
          ? was
            ? " · link still visible"
            : " · newly visible Jira link"
          : " · link not verified"),
    );
  }
  if (s.comment) {
    changes.push(
      s.runbook +
        " · comment " +
        s.comment.id +
        " · " +
        ({
          matches: "saved text matches Jira",
          different: "Jira text differs from the draft",
        }[next.commentCheck] || "could not verify text"),
    );
  }
  if (before?.excerpt && after?.excerpt) {
    changes.push(
      s.runbook +
        (before.excerpt === after.excerpt
          ? " · runbook excerpt unchanged"
          : " · runbook excerpt changed"),
    );
  } else if (s.runbook)
    changes.push(s.runbook + " · excerpt comparison unavailable");
  for (const p of previous.report?.pages || []) {
    const fresh = next.report?.pages.find((f) => f.id === p.id);
    if (!fresh || !p.version || !fresh.version)
      changes.push("Page " + p.id + " · version unavailable");
    else
      changes.push(
        "Page " +
          p.id +
          " · v" +
          p.version +
          (p.version === fresh.version ? " unchanged" : " → v" + fresh.version),
      );
  }
  return changes.length ? changes : ["No comparable records were visible."];
}
