export async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (chunks.length === 0) return {};

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return null;
  }
}

export function getRequestContext(req) {
  const tenantId = req.headers["x-tenant-id"];
  const role = req.headers["x-role"] || "VIEWER";
  const userId = req.headers["x-user-id"];
  return { tenantId, role, userId };
}
