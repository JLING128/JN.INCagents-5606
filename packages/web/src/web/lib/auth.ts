import { createAuthClient } from "better-auth/react";
import { genericOAuthClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: window.location.origin,
  basePath: "/api/auth",
  plugins: [genericOAuthClient()],
});

export function signInWithMicrosoft() {
  return authClient.signIn.oauth2({
    providerId: "microsoft",
    callbackURL: "/dashboard",
    errorCallbackURL: "/sign-in?error=microsoft",
  });
}
