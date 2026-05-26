import { redisStatus } from "../../cache/redisClient.js";
import { sendJson } from "../../http/response.js";

export async function getRedisStatus(_req, res) {
  const status = await redisStatus();
  sendJson(res, 200, status);
}
