import { hc } from "hono/client";
import type { AppType } from "../../api";

const client = hc<AppType>("/", {
  fetch: (input: RequestInfo | URL, init?: RequestInit) =>
    fetch(input, { ...init, credentials: "include" }),
});

export const api = client.api;
