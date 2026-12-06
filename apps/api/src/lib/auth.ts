import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { betterAuth } from 'better-auth';
import { customSession } from 'better-auth/plugins';
import { db } from '@/db';
import * as authSchema from '@/db/auth-schema';
import { resolveAvatarUrl } from '@/lib/s3';

const webUrl = process.env.WEB_URL ?? 'http://localhost:3010';
export const allowedOrigins = Array.from(
  new Set([
    webUrl,
    ...(webUrl.includes('localhost')
      ? [webUrl.replace('localhost', '127.0.0.1')]
      : []),
  ]),
);
const cookieDomain = process.env.COOKIE_DOMAIN;

/**
 * Better Auth instance for the PasuruanDev web app. Google is the only
 * sign-in method: the first Google sign-in creates the user, later ones
 * sign into it. Separate from the JWT auth in `common/middleware/auth.ts`,
 * which keeps using the `users` table.
 *
 * `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` are read from the environment.
 */
export const auth = betterAuth({
  appName: process.env.APP_NAME ?? 'PasuruanDev',
  database: drizzleAdapter(db, { provider: 'mysql', schema: authSchema }),
  // The web app runs on its own origin and calls these endpoints directly.
  trustedOrigins: allowedOrigins,
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  user: {
    additionalFields: {
      // False until the member finishes the onboarding (`/onboarding` on the
      // web app). `input: false` keeps it out of reach of the client: it is
      // not accepted on sign-up or `updateUser`, so only server code (the
      // save-profile endpoint) can flip it.
      isOnboard: {
        type: 'boolean',
        required: true,
        defaultValue: false,
        input: false,
      },
      isMentor: {
        type: 'boolean',
        required: true,
        defaultValue: false,
        input: false,
      },
    },
  },
  account: {
    // Google access/refresh/ID tokens are stored on the account row.
    encryptOAuthTokens: true,
  },
  advanced: {
    defaultCookieAttributes: {
      sameSite: 'lax',
      secure: process.env.NODE_ENV !== 'local',
    },
    // Production: web and API live on subdomains of one parent domain
    // (e.g. pasuruan.dev and api.pasuruan.dev), so the session cookie must
    // be readable by both. Set `COOKIE_DOMAIN` to that parent domain
    // (e.g. "pasuruan.dev"). Unset locally: cookies on `localhost` are
    // shared across ports already.
    ...(cookieDomain
      ? { crossSubDomainCookies: { enabled: true, domain: cookieDomain } }
      : {}),
  },
  plugins: [
    customSession(async ({ user, session }) => ({
      user: {
        ...user,
        image: resolveAvatarUrl(user.image),
      },
      session,
    })),
  ],
});

export type AuthSession = typeof auth.$Infer.Session;
