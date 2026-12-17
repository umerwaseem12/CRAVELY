// Turns a raw database error into a short code plus a fix. The raw message can
// contain the connection string, so it never leaves the server logs.

const HINTS = [
  {
    pattern: /could not locate the Query Engine/i,
    code: "PRISMA_ENGINE_MISSING",
    fix: "The Prisma query engine is missing from the deployment. Run `npx prisma generate` in the build (npm run build or postinstall) and redeploy.",
  },
  {
    pattern: /P1001|Can't reach database server/i,
    code: "DB_UNREACHABLE",
    fix: "The database server did not answer. Check that the database is running and that DATABASE_URL has the correct host and port.",
  },
  {
    pattern: /P1000|Authentication failed/i,
    code: "DB_AUTH_FAILED",
    fix: "The database rejected the login. Check the user name and password in DATABASE_URL.",
  },
  {
    pattern: /P1003|database .* does not exist/i,
    code: "DB_NOT_FOUND",
    fix: "The named database does not exist. Check the database name at the end of DATABASE_URL.",
  },
  {
    pattern: /P1002|timed out|timeout/i,
    code: "DB_TIMEOUT",
    fix: "The database did not answer in time. Check that it is not paused, asleep or out of quota.",
  },
  {
    pattern: /self.signed certificate|SSL|TLS/i,
    code: "DB_SSL",
    fix: "The secure connection failed. Add ?sslmode=require to the end of DATABASE_URL.",
  },
  {
    pattern: /too many connections|max clients/i,
    code: "DB_TOO_MANY_CONNECTIONS",
    fix: "The database is out of connections. Use the pooled connection string from the provider (for Neon, the host with -pooler).",
  },
  {
    pattern: /Environment variable not found/i,
    code: "DB_URL_MISSING",
    fix: "DATABASE_URL is not set for this environment. Add it for Production and Preview.",
  },
  {
    pattern: /Authentication failed against database server|password authentication failed/i,
    code: "DB_AUTH_FAILED",
    fix: "The database rejected the login. Reset the database password and update DATABASE_URL.",
  },
];

export function describeDatabaseError(error) {
  const message = String(error?.message || "");

  const match = HINTS.find((hint) => hint.pattern.test(message));
  if (match) return { code: match.code, fix: match.fix };

  return {
    code: "DB_UNKNOWN",
    fix: "The database check failed for another reason. Read the server log line that starts with [health].",
  };
}
