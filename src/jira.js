export function issueKey(key) {
  if (typeof key !== "string" || !/^[A-Z][A-Z0-9_]+-[1-9]\d*$/.test(key))
    throw Error("Enter a Jira key with a project code and issue number.");
  return key;
}
function required(value) {
  if (typeof value !== "string" || !value.trim() || value.length > 1500)
    throw Error("Supply a short step or instruction.");
  return value.trim();
}
export function plain(node) {
  if (!node) return "";
  return (
    node.text ??
    (node.content || []).map(plain).join("") +
      (["paragraph", "heading", "hardBreak"].includes(node.type) ? "\n" : "")
  );
}
const doc = (text) => ({
  type: "doc",
  version: 1,
  content: text
    .split("\n")
    .filter(Boolean)
    .map((text) => ({ type: "paragraph", content: [{ type: "text", text }] })),
});
export function snapshot(raw) {
  const fields = raw.fields;
  return {
    id: raw.id,
    self: raw.self,
    key: raw.key,
    title: fields.summary,
    owner: fields.assignee?.displayName,
    description: plain(fields.description),
    links: (fields.issuelinks || []).flatMap((link) => {
      const item = link.outwardIssue || link.inwardIssue;
      return item
        ? [
            {
              id: item.id,
              key: item.key,
              title: item.fields.summary,
              relation: link.outwardIssue
                ? link.type.outward
                : link.type.inward,
              status: item.fields.status?.name,
            },
          ]
        : [];
    }),
  };
}
export async function documentGap({ source, runbook, step }, io) {
  const work = await io.read(issueKey(source));
  if (!work.links.some((l) => l.key === issueKey(runbook)))
    throw Error("Choose a linked runbook.");
  const text = required(step);
  const task = await io.create({
    fields: {
      project: { key: work.key.split("-")[0] },
      issuetype: { name: "Task" },
      summary: ("Document handover step · " + text.replace(/\s+/g, " ")).slice(
        0,
        200,
      ),
      description: doc(
        "Rehearsal observation for " +
          work.key +
          " · Runbook " +
          runbook +
          "\n" +
          text,
      ),
    },
  });
  try {
    await io.link({
      type: { name: "Relates" },
      inwardIssue: { key: work.key },
      outwardIssue: { key: task.key },
    });
  } catch {
    return { key: task.key, linked: false };
  }
  return { key: task.key, linked: true };
}
export function commentBody({ step, note }) {
  return doc(
    "Handover instruction · " + required(step) + "\n" + required(note),
  );
}
export function comment(payload, io) {
  return io.comment(issueKey(payload.runbook), { body: commentBody(payload) });
}
