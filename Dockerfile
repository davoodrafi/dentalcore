# مرحله 1: Build Frontend
FROM node:20-alpine AS frontend-builder

WORKDIR /app

# کپی کردن package files
COPY package*.json ./
COPY tsconfig.json ./
COPY vite.config.ts ./
COPY index.html ./

# نصب dependencies
RUN npm install --legacy-peer-deps

# کپی کردن source code
COPY src ./src
COPY public ./public 2>/dev/null || true

# Build React app
RUN npm run build

# مرحله 2: Runtime - API و Frontend serving
FROM node:20-alpine

WORKDIR /app

# نصب dependencies برای production
COPY package*.json ./
RUN npm install --legacy-peer-deps --production

# کپی کردن backend code
COPY backend ./backend
COPY tsconfig.json ./

# کپی کردن built frontend از مرحله اول
COPY --from=frontend-builder /app/dist ./dist

# متغیرهای محیطی پیش‌فرض
ENV NODE_ENV=production
ENV PORT=10000

# Expose port (Render از 10000 استفاده میکند)
EXPOSE 10000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:10000/api/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# شروع API server
CMD ["npm", "run", "start:api"]
