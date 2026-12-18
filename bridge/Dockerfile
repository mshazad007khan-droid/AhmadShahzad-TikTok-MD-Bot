# AhmadShahzad TikTok DM Bridge — Playwright Chromium ke saath
FROM mcr.microsoft.com/playwright:v1.49.1-noble
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY index.js README.md .env.example ./
ENV NODE_ENV=production \
    PLAYWRIGHT_BROWSERS_PATH=/ms-playwright \
    SESSION_DIR=/data \
    PORT=8080
EXPOSE 8080
CMD ["node", "index.js"]
