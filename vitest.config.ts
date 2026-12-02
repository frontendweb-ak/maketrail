import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    coverage: {
      include: ["src/modules/**/*.ts"],
      exclude: ["src/**/*.test.ts"],
    },
  },
});
