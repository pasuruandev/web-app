# syntax=docker/dockerfile:1

ARG BUN_VERSION=1.4.3

# 1. Build frontend assets (Inertia + React + Vite)
FROM oven/bun:${BUN_VERSION}-alpine AS frontend-builder
WORKDIR /app

COPY package.json bun.lock ./
RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --frozen-lockfile

COPY vite.config.ts tsconfig.json components.json ./
COPY resources ./resources
COPY public ./public

RUN rm -f public/hot && bun run build

# 2. Build Go binary (embeds views, migrations, seeders, and schema)
FROM golang:1.27-alpine AS backend-builder
WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /app/bin/app .

# 3. Minimal production runtime image
FROM alpine:3.21 AS runtime

RUN apk add --no-cache ca-certificates tzdata \
    && addgroup -S appgroup \
    && adduser -S appuser -G appgroup

WORKDIR /app

COPY --from=backend-builder /app/bin/app /app/app
COPY --from=frontend-builder /app/public /app/public

RUN mkdir -p \
        storage/app/private \
        storage/app/public \
        storage/framework/sessions \
        storage/logs \
    && chown -R appuser:appgroup /app

ENV APP_ENV=production \
    APP_DEBUG=false \
    SERVER_HOST=0.0.0.0 \
    SERVER_PORT=8000 \
    LOG_CHANNEL=stderr

USER appuser

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
    CMD wget -qO- "http://127.0.0.1:${SERVER_PORT:-8000}/up" >/dev/null || exit 1

CMD ["./app"]
