FROM node:22-bookworm-slim

# OpenSSL es necesario para el motor de Prisma
RUN apt-get update -y && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1

# Dependencias (el schema de Prisma debe existir antes por el script postinstall)
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci

# Código fuente y build
COPY . .
RUN npx prisma generate && npm run build

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

# Sincroniza las tablas en la base de datos y levanta el sitio
CMD ["sh", "-c", "npx prisma db push --skip-generate && npm run start -- -p 3000"]
