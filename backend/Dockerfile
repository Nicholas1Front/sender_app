FROM node:24-alpine

WORKDIR /app

# Dependências de compilação para bcrypt em Alpine.
RUN apk add --no-cache python3 make g++

COPY package*.json ./

# Prisma Client pode ser gerado durante o postinstall; esta URL é apenas de build.
RUN DATABASE_URL="postgresql://sender:sender_dev_password@localhost:5432/sender_app?schema=public" npm ci

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]