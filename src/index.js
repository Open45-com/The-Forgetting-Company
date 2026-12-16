import { makeResolver } from "@forge/resolver";
import { asUser, route } from "@forge/api";
import { snapshot, documentGap, issueKey, comment } from "./jira.js";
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
  create: (body) => request(route`/rest/api/3/issue`, body),
  link: (body) => request(route`/rest/api/3/issueLink`, body),
  comment: (key, body) =>
    request(route`/rest/api/3/issue/${key}/comment`, body),
};
export const handler = makeResolver({
  read: ({ payload }) => io.read(payload.key),
  gap: ({ payload }) => documentGap(payload, io),
  instruction: async ({ payload }) => ({ id: (await comment(payload, io)).id }),
});
