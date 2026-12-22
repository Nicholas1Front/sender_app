FROM node:24-alpine

WORKDIR /app

# bcrypt pode precisar compilar o binário nativo em ambientes Alpine.
RUN apk add --no-cache python3 make g++

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]