FROM node:22-alpine AS deps
WORKDIR /app
COPY FE/package.json ./FE/
COPY package.json package-lock.json* ./
RUN npm ci --workspace=@team-website/fe --include-workspace-root=false

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY FE ./FE
ENV NEXT_TELEMETRY_DISABLED=1
ARG BACKEND_URL=http://be:4000
ENV BACKEND_URL=$BACKEND_URL
RUN npm --prefix FE run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 nextjs

COPY --from=builder /app/FE/public ./FE/public
COPY --from=builder --chown=nextjs:nodejs /app/FE/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/FE/.next/static ./FE/.next/static

USER nextjs
EXPOSE 3000
CMD ["node", "FE/server.js"]
