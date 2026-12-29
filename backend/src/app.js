import express from "express";
import cors from "cors";
import helmet from "helmet";
import apiRoutes from "./routes/api.js";
import { apiLimiter } from "./middleware/rateLimit.js";
import { notFound, errorHandler } from "./middleware/error.js";

export function createApp() {
  const app = express();

  // ── Security & parsing ──────────────────────────────────────
  app.use(helmet());
  app.set("trust proxy", 1);

  const origins = (process.env.CORS_ORIGINS ?? "http://localhost:3000")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, cb) => {
        // Allow non-browser clients (no Origin header) and configured origins.
        if (!origin || origins.includes(origin)) return cb(null, true);
        cb(new Error("Not allowed by CORS"));
      },
      methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
      credentials: true,
    }),
  );

  app.use(express.json({ limit: "100kb" }));
  app.use(express.urlencoded({ extended: false, limit: "100kb" }));

  // Reject path-normalization tricks (e.g. /api/review/./login) before routing
  app.use((req, res, next) => {
    const rawPath = (req.originalUrl || req.url || "").split("?")[0];
    if (/(?:^|\/)\.\.?(?:\/|$)|\/\//.test(rawPath) || /%2e/i.test(rawPath)) {
      return res.status(400).json({ error: "Invalid request path." });
    }
    next();
  });

  // ── Routes ──────────────────────────────────────────────────
  app.use("/api", apiLimiter, apiRoutes);

  app.get("/", (_req, res) => {
    res.json({ status: "ok" });
  });

  // ── Errors ──────────────────────────────────────────────────
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
