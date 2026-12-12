# Build context: repo root (apps/web depends on packages/ui and the root bun.lock).
# NEXT_PUBLIC_* values are inlined into the client bundle at build time, so
# they are build args and cannot be changed by runtime env vars.
#   docker build -f apps/web/Dockerfile \
#     --build-arg NEXT_PUBLIC_API_URL=https://api.example.com \
#     --build-arg NEXT_PUBLIC_SITE_URL=https://example.com \
#     --build-arg S3_ENDPOINT=https://s3.example.com \
#     -t pasuruan-web .

ARG BUN_VERSION=1.4.3

# ============================================
# Stage 1: Install dependencies
# ============================================
FROM oven/bun:${BUN_VERSION} AS dependencies
WORKDIR /app

# Every workspace manifest must be present for --frozen-lockfile to validate
# against the root bun.lock.
COPY package.json bun.lock ./
COPY apps/api/package.json apps/api/package.json
COPY apps/portal-admin-go/package.json apps/portal-admin-go/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/eslint-config/package.json packages/eslint-config/package.json
COPY packages/typescript-config/package.json packages/typescript-config/package.json
COPY packages/ui/package.json packages/ui/package.json

# --filter web installs apps/web and the workspace packages it uses, not apps/api.
RUN --mount=type=cache,target=/root/.bun/install/cache \
	bun install --frozen-lockfile --filter web

# ============================================
# Stage 2: Build Next.js in standalone mode
# ============================================
FROM dependencies AS builder

COPY packages ./packages
COPY apps/web ./apps/web

ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_SITE_URL
ARG S3_ENDPOINT
RUN if [ -z "$NEXT_PUBLIC_API_URL" ] || [ -z "$NEXT_PUBLIC_SITE_URL" ]; then \
		echo "Set --build-arg NEXT_PUBLIC_API_URL and NEXT_PUBLIC_SITE_URL" >&2; \
		exit 1; \
	fi
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV S3_ENDPOINT=$S3_ENDPOINT
# Makes next.config.ts emit .next/standalone
ENV NEXT_OUTPUT=standalone
ENV NEXT_TELEMETRY_DISABLED=1

# The oven/bun image has no Node.js, so `next build` runs on Bun.
WORKDIR /app/apps/web
RUN bun run build

# ============================================
# Stage 3: Run Next.js
# ============================================
FROM oven/bun:${BUN_VERSION} AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3010
# Docker sets HOSTNAME to the container id; bind to all interfaces instead.
ENV HOSTNAME=0.0.0.0

# Standalone keeps the monorepo layout: the server is at apps/web/server.js.
COPY --from=builder --chown=bun:bun /app/apps/web/.next/standalone ./
COPY --from=builder --chown=bun:bun /app/apps/web/.next/static ./apps/web/.next/static
# apps/web has no public/ directory. If one is added, also copy it:
# COPY --from=builder --chown=bun:bun /app/apps/web/public ./apps/web/public

USER bun
EXPOSE 3010
CMD ["bun", "apps/web/server.js"]
