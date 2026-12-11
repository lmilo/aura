# Construccion en dos etapas: la imagen final no arrastra ni el codigo fuente
# ni las dependencias de desarrollo, que son la mayor parte del peso.
FROM node:24-alpine AS build
WORKDIR /app
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build
RUN pnpm build

FROM node:24-alpine AS runtime
WORKDIR /app

RUN addgroup -S aura && adduser -S aura -G aura

ENV NODE_ENV=production
ENV NITRO_PORT=3000
ENV NITRO_HOST=0.0.0.0

COPY --from=build --chown=aura:aura /app/.output ./.output

USER aura
EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
