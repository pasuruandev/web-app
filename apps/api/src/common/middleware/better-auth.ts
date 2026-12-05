import { Elysia } from 'elysia';
import { UnauthorizedError } from '@/common/errors/app-error';
import { auth } from '@/lib/auth';

const forwardToBetterAuth = ({ request }: { request: Request }) =>
  auth.handler(request);

/**
 * Serves the Better Auth endpoints under `/api/auth/*` (Google sign-in,
 * OAuth callback, get-session, sign-out) and adds the `auth` macro for
 * routes that need a signed-in Better Auth user:
 *
 *   .use(betterAuthPlugin)
 *   .get('/me', ({ user }) => user, { auth: true })
 *
 * Better Auth endpoints only use GET and POST, so only those are routed.
 * `.mount(auth.handler)` would register a catch-all `ALL /*` instead, which
 * swallows the JSON 404 for unknown routes and the CORS preflight (OPTIONS).
 * `parse: 'none'` leaves the request body unread for Better Auth.
 */
export const betterAuthPlugin = new Elysia({ name: 'better-auth' })
  .get('/api/auth/*', forwardToBetterAuth, {
    parse: 'none',
    detail: { hide: true },
  })
  .post('/api/auth/*', forwardToBetterAuth, {
    parse: 'none',
    detail: { hide: true },
  })
  .macro({
    auth: {
      async resolve({ request: { headers } }) {
        const session = await auth.api.getSession({ headers });
        if (!session) {
          throw new UnauthorizedError('Authentication required');
        }
        return { user: session.user, session: session.session };
      },
    },
  });
