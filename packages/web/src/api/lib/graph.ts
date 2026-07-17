import { eq, and } from "drizzle-orm";
import { db } from "../database";
import * as schema from "../database/schema";

const GRAPH_BASE = "https://graph.microsoft.com/v1.0";

/**
 * Returns a valid Microsoft Graph access token for the given app user, refreshing it
 * via the stored refresh_token if the current access token has expired. Returns null
 * if the user never connected their Microsoft account.
 */
export async function getGraphAccessToken(userId: string): Promise<string | null> {
  const [acct] = await db
    .select()
    .from(schema.account)
    .where(and(eq(schema.account.userId, userId), eq(schema.account.providerId, "microsoft")));

  if (!acct) return null;

  const isExpired =
    acct.accessTokenExpiresAt && acct.accessTokenExpiresAt.getTime() < Date.now() + 60_000;

  if (!isExpired && acct.accessToken) return acct.accessToken;

  if (!acct.refreshToken) return acct.accessToken ?? null;

  const tenant = process.env.AZURE_TENANT_ID || "common";
  const res = await fetch(`https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.AZURE_CLIENT_ID!,
      client_secret: process.env.AZURE_CLIENT_SECRET!,
      grant_type: "refresh_token",
      refresh_token: acct.refreshToken,
    }),
  });

  if (!res.ok) return acct.accessToken ?? null;
  const data = await res.json();

  await db
    .update(schema.account)
    .set({
      accessToken: data.access_token,
      refreshToken: data.refresh_token ?? acct.refreshToken,
      accessTokenExpiresAt: new Date(Date.now() + data.expires_in * 1000),
    })
    .where(eq(schema.account.id, acct.id));

  return data.access_token as string;
}

export async function graphFetch(userId: string, path: string, init?: RequestInit) {
  const token = await getGraphAccessToken(userId);
  if (!token) throw new Error("MICROSOFT_NOT_CONNECTED");
  const res = await fetch(`${GRAPH_BASE}${path}`, {
    ...init,
    headers: {
      ...(init?.headers || {}),
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Graph API error ${res.status}: ${text}`);
  }
  return res.status === 204 ? null : res.json();
}
