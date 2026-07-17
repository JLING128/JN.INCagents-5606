import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { bearer } from "better-auth/plugins";
import { genericOAuth } from "better-auth/plugins";
import { expo } from "@better-auth/expo";
import { db } from "./database";

// Microsoft 365 (Azure AD) is wired via the Generic OAuth plugin so we can request
// Microsoft Graph scopes (Calendar, Teams meetings/transcripts) directly during login,
// not just identity. Requires AZURE_CLIENT_ID / AZURE_CLIENT_SECRET / AZURE_TENANT_ID.
const hasMicrosoftOAuth = Boolean(
  process.env.AZURE_CLIENT_ID && process.env.AZURE_CLIENT_SECRET
);

const MICROSOFT_SCOPES = [
  "openid",
  "profile",
  "email",
  "offline_access",
  "User.Read",
  "Calendars.Read",
  "OnlineMeetings.Read",
  "OnlineMeetingTranscript.Read.All",
];

export const auth = betterAuth({
  basePath: "/api/auth",
  baseURL: process.env.WEBSITE_URL,
  database: drizzleAdapter(db, { provider: "sqlite" }),
  emailAndPassword: { enabled: true },
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: (request) => {
    const origin = request?.headers.get("origin");
    return origin ? [origin] : ["*"];
  },
  plugins: [
    bearer(),
    expo(),
    ...(hasMicrosoftOAuth
      ? [
          genericOAuth({
            config: [
              {
                providerId: "microsoft",
                clientId: process.env.AZURE_CLIENT_ID!,
                clientSecret: process.env.AZURE_CLIENT_SECRET!,
                authorizationUrl: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID || "common"}/oauth2/v2.0/authorize`,
                tokenUrl: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID || "common"}/oauth2/v2.0/token`,
                userInfoUrl: "https://graph.microsoft.com/v1.0/me",
                scopes: MICROSOFT_SCOPES,
                accessType: "offline",
                prompt: "consent",
                getUserInfo: async (tokens) => {
                  const res = await fetch("https://graph.microsoft.com/v1.0/me", {
                    headers: { Authorization: `Bearer ${tokens.accessToken}` },
                  });
                  const profile = await res.json();
                  return {
                    id: profile.id,
                    email: profile.mail || profile.userPrincipalName,
                    name: profile.displayName,
                    emailVerified: true,
                  };
                },
              },
            ],
          }),
        ]
      : []),
  ],
});

export const microsoftOAuthEnabled = hasMicrosoftOAuth;
