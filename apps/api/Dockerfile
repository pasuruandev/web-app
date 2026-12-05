# Build context: repository root
ARG BUN_VERSION=1.4.3

# ============================================
# Stage 1: Build API
# ============================================
FROM oven/bun:${BUN_VERSION} AS build

WORKDIR /app

# Copy root workspace configuration
COPY package.json bun.lock ./

# Copy all workspaces
COPY apps ./apps
COPY packages ./packages

# Install dependencies
RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --frozen-lockfile

# Build API
WORKDIR /app/apps/api

ENV NODE_ENV=production

RUN bun build \
    --compile \
    --minify-whitespace \
    --minify-syntax \
    --target=bun \
    --outfile /app/server \
    src/index.ts

# ============================================
# Stage 2: Runtime
# ============================================
FROM gcr.io/distroless/base:latest

WORKDIR /app

COPY --from=build /app/server ./server

ENV NODE_ENV=production
ENV TZ=Asia/Jakarta
ENV APP_TIMEZONE=Asia/Jakarta

EXPOSE 3010

CMD ["./server"]