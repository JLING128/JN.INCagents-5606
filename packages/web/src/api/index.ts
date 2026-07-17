import { Hono } from "hono";
import { cors } from "hono/cors";
import { auth } from "./auth";
import type { Env } from "./types";
import { meetings } from "./routes/meetings";
import { graph } from "./routes/graph";
import { followUps } from "./routes/follow-ups";
import { chat } from "./routes/chat";

const app = new Hono<Env>()
  .use(cors({ origin: (origin) => origin ?? "*", credentials: true, exposeHeaders: ["set-auth-token"] }))
  .on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw))
  .basePath("api")
  .get("/ping", (c) => c.json({ message: `Pong! ${Date.now()}` }, 200))
  .get("/health", (c) => c.json({ status: "ok" }, 200))
  .route("/meetings", meetings)
  .route("/graph", graph)
  .route("/follow-ups", followUps)
  .route("/chat", chat);

export type AppType = typeof app;
export default app;
