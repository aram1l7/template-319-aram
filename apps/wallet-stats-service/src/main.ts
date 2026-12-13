import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { WalletStatsModule } from './wallet-stats.module.js';

async function bootstrap(): Promise<void> {
  const port = Number(process.env.PORT ?? 4011);
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    WalletStatsModule,
    {
      transport: Transport.TCP,
      options: { host: '0.0.0.0', port },
    },
  );
  app.enableShutdownHooks();
  await app.listen();
  console.log(`Wallet stats service listening on port ${port}`);
}

await bootstrap();
