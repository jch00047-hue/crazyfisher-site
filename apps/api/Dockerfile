FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY shared/package.json shared/
COPY prisma ./prisma
RUN npm install --workspaces --include-workspace-root --legacy-peer-deps

FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate --schema=prisma/schema.prisma
RUN npm run build -w @crazyfisher/shared
RUN npm run build -w @crazyfisher/api

FROM node:20-alpine
WORKDIR /app
COPY --from=build /app /app
WORKDIR /app/apps/api
EXPOSE 3001
CMD ["sh", "-c", "npx prisma migrate deploy --schema=../../prisma/schema.prisma && node dist/index.js"]
