import { defineConfig, loadEnv } from "vite";
import cmsHandler from "./backend/cms.js";
import bookingHandler from "./backend/booking.js";
import checkoutHandler from "./backend/checkout.js";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    fs: { deny: [".env", ".env.*", "**/*.{crt,pem}", "**/.git/**", "**/.cms-data/**", "**/backend/**"] },
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), {
    name: "server-api",
    configureServer(server) {
      // Server-only values are deliberately never passed through Vite's define/envPrefix.
      Object.assign(process.env, loadEnv(mode, process.cwd(), ""));
      server.middlewares.use("/api/cms", (req, res) => { void cmsHandler(req, res); });
      // Connect strips the mount path from req.url; restore it so the handler sees /api/booking?action=…
      server.middlewares.use("/api/booking", (req, res) => { req.url = "/api/booking" + (req.url || ""); void bookingHandler(req, res); });
      server.middlewares.use("/api/checkout", (req, res) => { req.url = "/api/checkout" + (req.url || ""); void checkoutHandler(req, res); });
    },
  }],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
