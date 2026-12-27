# syntax=docker/dockerfile:1

FROM node:22-alpine AS build
WORKDIR /app

# VITE_* é embutido no bundle durante o build: a URL da API é fixada aqui.
ARG VITE_API_URL
RUN test -n "$VITE_API_URL" || { echo "VITE_API_URL é obrigatório: use --build-arg VITE_API_URL=..." >&2; exit 1; }
ENV VITE_API_URL=$VITE_API_URL \
    YARN_CACHE_FOLDER=/yarn-cache

# Yarn 1.22.22 vem do campo packageManager do package.json.
RUN corepack enable

COPY package.json yarn.lock ./
RUN --mount=type=cache,target=/yarn-cache \
    yarn install --frozen-lockfile

COPY . .
RUN yarn build

FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
