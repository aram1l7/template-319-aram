import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { WalletLedgerModule } from './wallet-ledger.module.js';

async function bootstrap(): Promise<void> {
  const port = Number(process.env.PORT ?? 4010);
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    WalletLedgerModule,
    {
      transport: Transport.TCP,
      options: { host: '0.0.0.0', port },
    },
  );
  app.enableShutdownHooks();
  await app.listen();
  console.log(`Wallet ledger service listening on port ${port}`);
}

await bootstrap();
