import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode || "test", process.cwd(), "");

  return {
    test: {
      environment: "node",
      env: {
        ...env,
        NODE_ENV: "test",
      },
      include: ["src/**/*.test.ts", "tests/**/*.test.js"],
      passWithNoTests: true,
      fileParallelism: false,
    },
  };
});
