import { cors } from '@elysiajs/cors';
import { swagger } from '@elysiajs/swagger';
import { Elysia } from 'elysia';
import { errorHandlerPlugin } from '@/common/errors/error-handler';
import { betterAuthPlugin } from '@/common/middleware/better-auth';
import { httpLogger } from '@/config/http_logger';
import { articleHandler } from '@/internal/http/handler/article_handler';
import { eventRegistrationHandler } from '@/internal/http/handler/event_registration_handler';
import { onboardingHandler } from '@/internal/http/handler/onboarding_handler';
import { profileHandler } from '@/internal/http/handler/profile_handler';
import { authHandler } from '@/internal/http/handler/public/auth_handler';
import { eventHandler } from '@/internal/http/handler/public/event_handler';
import { memberHandler } from '@/internal/http/handler/public/member_handler';
import { toolHandler } from '@/internal/http/handler/public/tool_handler';
import { userHandler } from '@/internal/http/handler/user_handler';
import { allowedOrigins } from '@/lib/auth';

export const app = new Elysia()
  .use(
    // The web app (another origin) calls the API with cookies, e.g. the
    // Better Auth session cookie.
    cors({
      origin: allowedOrigins,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      credentials: true,
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  )
  .use(
    swagger({
      path: '/swagger',
      documentation: {
        info: {
          title: process.env.APP_NAME || 'Elysia Starter Kit API',
          version: '1.0.0',
          description:
            'API Documentation built with ElysiaJS Clean Architecture & JWT Authorization',
        },
        tags: [
          {
            name: 'Authentication',
            description: 'Authentication & token management endpoints',
          },
          { name: 'Users', description: 'User management endpoints' },
          {
            name: 'Onboarding',
            description:
              'Member onboarding after sign-in (needs the Better Auth session cookie)',
          },
          {
            name: 'Profile',
            description:
              "The signed-in member's own profile (needs the Better Auth session cookie)",
          },
          {
            name: 'Members',
            description:
              "Members' public profiles, by username (no sign-in needed)",
          },
          {
            name: 'Events',
            description: 'Public community events (no sign-in needed)',
          },
          {
            name: 'Tools',
            description: 'Public open source tools catalog (no sign-in needed)',
          },
          {
            name: 'Articles',
            description:
              'Community member articles (public read, member-authenticated write)',
          },
        ],
        components: {
          securitySchemes: {
            BearerAuth: {
              type: 'http',
              scheme: 'bearer',
              bearerFormat: 'JWT',
              description: 'Enter your JWT access token',
            },
          },
        },
      },
    }),
  )
  .use(httpLogger)
  .use(errorHandlerPlugin)
  .get('/', () => ({
    success: true,
    message: `Starting service - ${process.env.APP_PORT ?? 3011}`,
  }))
  .use(betterAuthPlugin)
  .use(authHandler)
  .use(userHandler)
  .use(onboardingHandler)
  .use(profileHandler)
  .use(memberHandler)
  .use(eventHandler)
  .use(eventRegistrationHandler)
  .use(toolHandler)
  .use(articleHandler)
  .listen(process.env.APP_PORT ?? 3011);

console.log(
  `🦊 [${process.env.NODE_ENV}] ${process.env.APP_NAME} is running at ${app.server?.hostname}:${app.server?.port}`,
);
console.log(
  `📚 Swagger documentation available at http://${app.server?.hostname}:${app.server?.port}/swagger`,
);

export type App = typeof app;
