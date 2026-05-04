# Build stage
FROM node:22-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm install

# Copy source
COPY . .

# 🔥 KRİTİK: Prisma config dosyasını kopyala
COPY prisma.config.ts ./prisma.config.ts

# Generate Prisma client and build
RUN npx prisma generate
RUN npm run build

# List dist folder for debugging
RUN ls -R dist

# Production stage
FROM node:22-alpine

WORKDIR /app

# 🔥 KRİTİK: Production stage'e de config dosyasını kopyala
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

EXPOSE 5000

# Using a shell to check if main is in dist/ or dist/src/
CMD ["sh", "-c", "if [ -f dist/src/main.js ]; then node dist/src/main.js; else node dist/main.js; fi"]