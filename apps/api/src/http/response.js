export function sendJson(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": process.env.CORS_ORIGIN || "http://localhost:3000",
    "Access-Control-Allow-Headers": "Content-Type, X-Tenant-Id, X-Role, X-User-Id",
    "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS"
  });
  res.end(JSON.stringify(payload));
}

export function sendNoContent(res) {
  res.writeHead(204, {
    "Access-Control-Allow-Origin": process.env.CORS_ORIGIN || "http://localhost:3000",
    "Access-Control-Allow-Headers": "Content-Type, X-Tenant-Id, X-Role, X-User-Id",
    "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS"
  });
  res.end();
}

export function notFound(res) {
  sendJson(res, 404, { error: "NOT_FOUND", message: "Endpoint no encontrado." });
}
