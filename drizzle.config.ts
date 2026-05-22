import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./drizzle",
  schema: "./schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    // intentionally fake — `drizzle-kit check` does not open a connection
    url: "postgres://fake:fake@localhost:5432/fake",
  },
});
