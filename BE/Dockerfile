FROM node:22-alpine AS deps
WORKDIR /app
COPY BE/package.json ./BE/
COPY package.json package-lock.json* ./
RUN npm ci --workspace=@team-website/be --include-workspace-root=false

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY BE ./BE
RUN npm --prefix BE run build

FROM node:22-alpine AS runner
WORKDIR /app/BE
ENV NODE_ENV=production
ENV PORT=4000
ENV HOST=0.0.0.0

COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/BE/dist ./dist
COPY --from=builder /app/BE/data ./data
COPY --from=builder /app/BE/package.json ./package.json

EXPOSE 4000
CMD ["node", "dist/server.js"]
