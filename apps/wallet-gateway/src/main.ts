import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { WalletGatewayModule } from './wallet-gateway.module.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(WalletGatewayModule);
  app.enableShutdownHooks();
  const port = Number(process.env.PORT ?? 3917);
  await app.listen(port, '0.0.0.0');
  console.log(`Wallet GraphQL gateway listening on port ${port}`);
}

await bootstrap();
