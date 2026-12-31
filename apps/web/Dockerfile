FROM node:22-slim AS builder

RUN corepack enable && corepack prepare pnpm@12.30.1 --activate

WORKDIR /app

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/api/package.json apps/api/package.json
COPY apps/bot/package.json apps/bot/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/utils/package.json packages/utils/package.json

RUN pnpm install --frozen-lockfile

COPY apps/web apps/web

RUN pnpm -C apps/web run build-only

FROM nginx:1.27-alpine AS runner

COPY --from=builder /app/apps/web/dist /usr/share/nginx/html
COPY apps/web/nginx.conf.template /etc/nginx/templates/default.conf.template

ENV API_UPSTREAM=http://api:3000
ENV NGINX_ENVSUBST_FILTER=^API_UPSTREAM$

EXPOSE 80
