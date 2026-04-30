FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
COPY apps/web/package.json apps/web/
COPY apps/api/package.json apps/api/
COPY shared/package.json shared/
RUN npm install --workspaces --include-workspace-root --legacy-peer-deps
COPY . .
WORKDIR /app/apps/web
EXPOSE 5173
CMD ["npm", "run", "dev"]
