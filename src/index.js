import { makeResolver } from "@forge/resolver";
import { asUser, route, getAppContext } from "@forge/api";
import {
  commentBody,
  plain,
  snapshot,
  documentGap,
  issueKey,
  comment,
} from "./jira.js";
import { discoverRows } from "./rehearsal.js";
import { routeLines, commentInstruction } from "./routes.js";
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
function pageLog(entry) {
  console.info("handover.confluence", JSON.stringify(entry));
}
async function readEvidence(kind, fetch) {
  let response;
  try {
    response = await fetch();
  } catch {
    pageLog({ reason: kind + "-transport" });
    throw Error("Evidence unavailable");
  }
  const status = response.status;
  pageLog({
    reason: kind + (response.ok ? "-response" : "-denied-or-failed"),
    status:
      Number.isInteger(status) && status >= 100 && status <= 599
        ? status
        : null,
  });
  if (!response.ok) throw Error("Evidence unavailable");
  return response.json();
}
const io = {
  pageLog,
  site: async () =>
    (
      await readEvidence("server-info", () =>
        asUser().requestJira(route`/rest/api/3/serverInfo`),
      )
    ).baseUrl,
  diagnose: (entry) => console.info("handover.graph", JSON.stringify(entry)),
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
    let latest;
    for (const comment of result.comments) {
      const text = plain(comment.body);
      const visible = text.trim().slice(0, 600);
      if (visible.startsWith("Handover instruction · ")) {
        latest ??= { id: comment.id, text: visible };
        if (
          visible.length < 600 &&
          routeLines(commentInstruction(visible)).length
        )
          return { id: comment.id, text: visible };
      } else {
        const lines = routeLines(visible);
        if (lines.length) return { id: comment.id, text: lines[0] };
      }
    }
    return latest;
  },
  graph: (query, variables) =>
    asUser().requestTeamworkGraph(query, variables, "tfc_handover"),
  objects: (query, variables) =>
    asUser().requestTeamworkGraph(query, variables, "Tfc_CheckTitles"),
  remote: (key) =>
    readEvidence("remote-links", () =>
      asUser().requestJira(route`/rest/api/3/issue/${key}/remotelink`),
    ),
  page: (id) =>
    readEvidence("page", () =>
      asUser().requestConfluence(
        route`/wiki/api/v2/pages/${id}?body-format=atlas_doc_format`,
      ),
    ),
  create: (body) => request(route`/rest/api/3/issue`, body),
  link: (body) => request(route`/rest/api/3/issueLink`, body),
  comment: (key, body) =>
    request(route`/rest/api/3/issue/${key}/comment`, body),
};
export const inspectHandover = (payload) => tool(payload, io);
export const handler = makeResolver({
  discover: async () => {
    const recent = request(
      route`/rest/api/3/search/jql?jql=${"updated >= -90d ORDER BY updated DESC"}&maxResults=30&fields=summary,issuelinks,labels,assignee`,
    );
    const queries = [
      recent,
      ...["handover-gap", "documented-control"].map((label) =>
        request(
          route`/rest/api/3/search/jql?jql=${'labels = "' + label + '" ORDER BY key ASC'}&maxResults=100&fields=summary,issuelinks,labels,assignee`,
        ),
      ),
    ];
    const results = await Promise.allSettled(queries);
    if (results.every((r) => r.status === "rejected"))
      throw Error("Search unavailable");
    return discoverRows(results.flatMap((r) => r.value?.issues || []));
  },
  read: ({ payload }) => io.read(payload.key),
  workspace: async ({ payload, context }) => {
    const work = await io.read(payload.key);
    const report = await inspect(work.key, {
      ...io,
      cloud: () => io.cloud() || context?.cloudId,
      read: async () => work,
    }).catch(() => null);
    let commentCheck;
    const check = payload.check;
    if (check?.id) {
      commentCheck = "unverified";
      if (
        /^\d{1,24}$/.test(check.id) &&
        work.links.some((l) => l.key === check.runbook)
      ) {
        try {
          const row = await request(
            route`/rest/api/3/issue/${issueKey(check.runbook)}/comment/${check.id}`,
          );
          const expected = commentBody(check);
          if (String(row.id) === String(check.id))
            commentCheck =
              plain(row.body) === plain(expected) ? "matches" : "different";
        } catch {
          /* The caller may no longer have access to the comment. */
        }
      }
    }
    return { ...work, report, commentCheck };
  },
  gap: ({ payload }) => documentGap(payload, io),
  instruction: async ({ payload }) => {
    const source = await io.read(payload.source);
    if (!source.links.some((l) => l.key === payload.runbook))
      throw Error("Runbook link no longer visible.");
    return { id: (await comment(payload, io)).id };
  },
});
