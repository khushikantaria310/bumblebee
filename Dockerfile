# Dedicated-IP deployment for bumblebee.
# The bot only needs the Discord gateway (outbound), Supabase and the CF API.
# The bundled Express server stays internal.

FROM node:22-alpine

WORKDIR /app

# Install production deps first for better layer caching.
COPY package.json ./
RUN npm install --omit=dev && npm cache clean --force

COPY src ./src

ENV NODE_ENV=production \
    PORT=10000

# Never run as root.
USER node

EXPOSE 10000

HEALTHCHECK --interval=60s --timeout=10s --start-period=90s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:10000/health').then(r=>r.json()).then(j=>process.exit(j.bot==='online'?0:1)).catch(()=>process.exit(1))"

CMD ["node", "src/index.js"]
