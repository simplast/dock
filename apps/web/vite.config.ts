import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const BOARD_SERVER = process.env.DOCK_BOARD_SERVER ?? "http://127.0.0.1:5173";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5174,
    proxy: {
      // Persist to data/board.json via tools/board-server.mjs when it is running.
      "/api/board": {
        target: BOARD_SERVER,
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: "node",
  },
});
