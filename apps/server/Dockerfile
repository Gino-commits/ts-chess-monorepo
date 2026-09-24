FROM node:24.14.1-alpine3.23 AS base

RUN corepack enable

WORKDIR /app

COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY apps/server/package.json ./apps/server/package.json
COPY apps/client/package.json ./apps/client/package.json
COPY packages/shared/package.json ./packages/shared/package.json

RUN pnpm install --frozen-lockfile

FROM base AS dev

COPY . .

USER node

CMD ["pnpm", "--dir", "apps/server", "run", "dev"]

FROM base AS builder 

COPY . .

RUN pnpm --dir packages/shared run build
RUN pnpm --dir apps/server run build

FROM node:24.14.1-alpine3.23 AS prod 

RUN corepack enable

WORKDIR /app 

ENV NODE_ENV=production

COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY apps/server/package.json ./apps/server/package.json
COPY packages/shared/package.json ./packages/shared/package.json

RUN pnpm install --frozen-lockfile --prod --filter server...

COPY --from=builder --chown=node:node /app/apps/server/dist ./apps/server/dist
COPY --from=builder --chown=node:node /app/packages/shared/dist ./packages/shared/dist

EXPOSE 3000

USER node

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3000/health', res => process.exit(res.statusCode === 204 ? 0 : 1))"

CMD ["node", "apps/server/dist/index.js"]