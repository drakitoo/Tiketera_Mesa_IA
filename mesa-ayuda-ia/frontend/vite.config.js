import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const backendTarget = env.VITE_API_PROXY_TARGET || "http://localhost:8000";
  const proxy = Object.fromEntries(
    ["/users", "/auth", "/db-test", "/api/v1"].map((path) => [
      path,
      { target: backendTarget, changeOrigin: true },
    ]),
  );

  return {
    plugins: [react()],
    server: { host: "0.0.0.0", port: 5173, proxy },
  };
});
