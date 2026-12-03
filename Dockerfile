# Monolith: Vite frontend + Express API. Build from repo root.
# -- Stage 1: Build the SPA (VITE) --
FROM node:22-bookworm-slim AS frontend-build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --include=dev --no-audit --no-fund --legacy-peer-deps
COPY frontend/ ./

# EMPTY = browser calls /api on the same host as the page.
ENV VITE_API_URL=
# The Clerk publishable key is injected at runtime by the Express server
# (from CLERK_PUBLISHABLE_KEY), so no build-time secret is required here.
RUN npm run build

# -- Stage 2: Install production dependencies for the API (Express) --
# The backend is plain ESM JavaScript, so there is no build step. Only its
# runtime dependencies are needed.
FROM node:22-bookworm-slim AS backend-deps
WORKDIR /app
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund --legacy-peer-deps

# -- Stage 3: Final image --
FROM node:22-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
# Vercel routes container traffic to port 80 by default. Override this with a
# PORT environment variable in the Vercel project if you need a different port.
ENV PORT=80

COPY --from=backend-deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node backend/package.json ./
COPY --chown=node:node backend/src ./src
COPY --from=frontend-build --chown=node:node /app/frontend/dist ./public

EXPOSE 80
USER node

CMD ["node", "src/server.js"]
