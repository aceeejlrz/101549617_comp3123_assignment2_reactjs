# COMP3123 Assignment 2 - backend API image
FROM node:22-alpine

ENV NODE_ENV=production
WORKDIR /app

# Install production dependencies first so this layer is cached between builds.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY server.js ./
COPY src ./src
COPY scripts ./scripts

# Folders for uploaded pictures and log files, owned by the unprivileged "node" user.
# docker-compose mounts named volumes here so their data survives container restarts.
RUN mkdir -p uploads logs && chown -R node:node uploads logs

USER node

EXPOSE 3000

# Uses Node's built-in fetch, so no curl/wget is needed in the image.
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=5 \
  CMD node -e "fetch('http://localhost:' + (process.env.PORT || 3000) + '/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server.js"]
