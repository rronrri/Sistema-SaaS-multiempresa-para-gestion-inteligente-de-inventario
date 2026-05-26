import http from "node:http";
import { getRedis } from "./cache/redisClient.js";
import { loadEnv } from "./config/loadEnv.js";
import { runMigrations } from "./db/migrate.js";
import { router } from "./router.js";
import { sendJson } from "./http/response.js";

loadEnv();
const port = Number(process.env.PORT || 4000);

const server = http.createServer(async (req, res) => {
  try {
    await router(req, res);
  } catch (error) {
    console.error(error);
    sendJson(res, 500, { error: "INTERNAL_ERROR", message: "Error interno de API." });
  }
});

await runMigrations();
await getRedis();

server.listen(port, () => {
  console.log(`InventoryFlow API listening on http://localhost:${port}`);
});
