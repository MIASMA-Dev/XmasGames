# Multi-stage build: compila el frontend Angular (esbuild) y sirve con Node.js
# ponytail: Dockerfile actualizado para usar esbuild en vez de webpack (más rápido, menor footprint)
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/package*.json ./
RUN npm ci --only=production
# Copiar solo lo necesario para servir (no public/ que está vacío o innecesario)
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.js ./
EXPOSE 3001
CMD ["node", "server.js"]