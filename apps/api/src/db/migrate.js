import fs from "node:fs/promises";
import path from "node:path";
import { query } from "./pool.js";

export async function runMigrations() {
  const candidates = [
    path.resolve("/infra/postgres/001_schema.sql"),
    path.resolve(process.cwd(), "../../infra/postgres/001_schema.sql")
  ];

  let filePath;
  for (const candidate of candidates) {
    try {
      await fs.access(candidate);
      filePath = candidate;
      break;
    } catch {
      // Try next candidate.
    }
  }

  if (!filePath) {
    throw new Error("No se encontro infra/postgres/001_schema.sql dentro del contenedor API.");
  }

  const sql = await fs.readFile(filePath, "utf8");
  await query(sql);
}
