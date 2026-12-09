import express from "express";
import cors from "cors";
import { getSectorRotation } from "./coingecko";
import { INDEX_HTML } from "./ui";

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/", (_req, res) => {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(INDEX_HTML);
  });

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "solrotate",
      coingeckoTier:
        process.env.COINGECKO_API_KEY || process.env.CG_API_KEY
          ? "analyst-pro"
          : "public-fallback",
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/api/rotation", async (req, res) => {
    try {
      const force = req.query.force === "1";
      const data = await getSectorRotation(force);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err?.message || "Failed to load rotation" });
    }
  });

  app.get("/api/brief.md", async (_req, res) => {
    try {
      const data = await getSectorRotation(false);
      res.setHeader("Content-Type", "text/markdown; charset=utf-8");
      res.send(data.markdownBrief);
    } catch (err: any) {
      res.status(500).send(`Error: ${err?.message || "Failed"}`);
    }
  });

  return app;
}

export default createApp();
