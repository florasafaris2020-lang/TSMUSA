// Local dev-only Postgres-compatible server (PGlite) for machines without Postgres.
// Data is persisted in ./.pglite-data
import { PGlite } from "@electric-sql/pglite";
import { createServer } from "pglite-server";

const db = new PGlite("./.pglite-data");
await db.waitReady;

const port = Number(process.env.PGLITE_PORT ?? 5432);
const server = createServer(db);
server.listen(port, "127.0.0.1", () => {
  console.log(`dev-postgres listening on 127.0.0.1:${port}`);
});
