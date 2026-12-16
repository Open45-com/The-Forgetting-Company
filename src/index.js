import { makeResolver } from "@forge/resolver";
import { asUser, route, getAppContext } from "@forge/api";
import { plain, snapshot, documentGap, issueKey, comment } from "./jira.js";
import { inspect, tool } from "./evidence.js";
async function request(path, body) {
  const response = await asUser().requestJira(path, {
    method: body ? "POST" : "GET",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!response.ok)
    throw Error(
      "Jira returned " +
        response.status +
        ". Check access, required fields and project settings.",
    );
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}
const io = {
  read: async (key) =>
    snapshot(
      await request(
        route`/rest/api/3/issue/${issueKey(key)}?fields=summary,description,assignee,issuelinks`,
      ),
    ),
  related: async (id) => {
    const raw = await request(
      route`/rest/api/3/issue/${id}?fields=summary,description,assignee,status`,
    );
    return { ...snapshot(raw), status: raw.fields.status?.name };
  },
  cloud: () => {
    const ids = new Set(
      getAppContext()
        .installation?.contexts.map((c) => c.cloudId)
        .filter(Boolean),
    );
    return ids.size === 1 ? [...ids][0] : undefined;
  },
  latest: async (key) => {
    const result = await request(
      route`/rest/api/3/issue/${issueKey(key)}/comment?orderBy=-created&maxResults=5`,
    );
    for (const comment of result.comments) {
      const text = plain(comment.body);
      if (text.startsWith("Handover instruction · "))
        return { id: comment.id, text: text.slice(0, 600) };
    }
  },
  graph: (query, variables) =>
    asUser().requestTeamworkGraph(query, variables, "tfc_handover"),
  remote: (key) => request(route`/rest/api/3/issue/${key}/remotelink`),
  page: async (id) => {
    const response = await asUser().requestConfluence(
      route`/wiki/api/v2/pages/${id}?body-format=atlas_doc_format`,
    );
    if (!response.ok) throw Error("Page unavailable");
    return response.json();
  },
  create: (body) => request(route`/rest/api/3/issue`, body),
  link: (body) => request(route`/rest/api/3/issueLink`, body),
  comment: (key, body) =>
    request(route`/rest/api/3/issue/${key}/comment`, body),
};
export const inspectHandover = (payload) => tool(payload, io);
export const handler = makeResolver({
  read: ({ payload }) => io.read(payload.key),
  workspace: async ({ payload }) => {
    const work = await io.read(payload.key);
    const report = await inspect(work.key, {
      ...io,
      read: async () => work,
    }).catch(() => null);
    return { ...work, report };
  },
  gap: ({ payload }) => documentGap(payload, io),
  instruction: async ({ payload }) => {
    const source = await io.read(payload.source);
    if (!source.links.some((l) => l.key === payload.runbook))
      throw Error("Runbook link no longer visible.");
    return { id: (await comment(payload, io)).id };
  },
});
