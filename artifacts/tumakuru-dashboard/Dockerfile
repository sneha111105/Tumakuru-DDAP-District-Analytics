# ── Tumakuru DDAP — React Frontend ───────────────────────────────────────────
# Stage 1: build
FROM node:20-slim AS builder

WORKDIR /workspace

# Install pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

# Copy workspace manifests first for better layer caching
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY tsconfig.base.json ./

# Copy shared lib packages (required by the dashboard)
COPY lib/ ./lib/

# Copy the artifact
COPY artifacts/tumakuru-dashboard/ ./artifacts/tumakuru-dashboard/

# Install all workspace deps
RUN pnpm install --frozen-lockfile

# Build the dashboard
ENV NODE_ENV=production \
    BASE_PATH=/ \
    PORT=3000

RUN pnpm --filter @workspace/tumakuru-dashboard run build

# Stage 2: serve with nginx
FROM nginx:1.27-alpine AS runner

# Remove default nginx config
RUN rm /etc/nginx/conf.d/default.conf

COPY --from=builder /workspace/artifacts/tumakuru-dashboard/dist/public /usr/share/nginx/html

# SPA routing: all paths → index.html; proxy /api → backend
COPY artifacts/tumakuru-dashboard/nginx.conf /etc/nginx/conf.d/app.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s \
    CMD wget -qO- http://localhost/index.html || exit 1

CMD ["nginx", "-g", "daemon off;"]
