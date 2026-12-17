/* global process */
import { loadEnv } from "vite";

// Runs api/chat.js inside `npm run dev`, so `vercel dev` isn't needed locally
export default function localApi() {
  return {
    name: "local-api",
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.root, "");
      process.env.GEMINI_API_KEY ||= env.GEMINI_API_KEY || env.GEMINI_KEY;

      server.middlewares.use("/api/chat", async (req, res) => {
        res.status = (code) => ((res.statusCode = code), res);
        res.json = (data) => {
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(data));
        };

        try {
          let body = "";
          for await (const chunk of req) body += chunk;
          req.body = body ? JSON.parse(body) : {};
          const { default: handler } = await server.ssrLoadModule("/api/chat.js");
          await handler(req, res);
        } catch (err) {
          console.error(err);
          res.status(500).json({ error: String(err.message || err) });
        }
      });
    },
  };
}
