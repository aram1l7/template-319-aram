FROM node:24-alpine

WORKDIR /app

RUN apk add --no-cache make

COPY package.json package-lock.json ./
ENV PRISMA_SKIP_POSTINSTALL_GENERATE=true
RUN npm ci

COPY . .
RUN npm run build

ENV NODE_ENV=production

EXPOSE 3917 4010 4011

CMD ["sh", "-c", "npx prisma migrate deploy && node dist/apps/wallet-ledger-service/apps/wallet-ledger-service/src/main.js"]
