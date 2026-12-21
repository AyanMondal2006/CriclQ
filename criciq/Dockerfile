FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY client ./client
COPY vite.config.js ./
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production DATA_MODE=production PORT=4300
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY server ./server
COPY scripts ./scripts
COPY docs/openapi.json ./docs/openapi.json
COPY ml-service/*.json ./ml-service/
COPY data/historical ./data/historical
USER node
EXPOSE 4300
CMD ["node","server/start.js"]

