import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { GraphQLModule } from '@nestjs/graphql';
import {
  WALLET_LEDGER,
  WALLET_STATS,
} from '../../../libs/wallet-contracts/src/wallet-contracts.js';
import { CreateDepositHandler } from './commands/create-deposit.handler.js';
import { CreateTransferHandler } from './commands/create-transfer.handler.js';
import { CreateWithdrawalHandler } from './commands/create-withdrawal.handler.js';
import { GetUserHandler } from './queries/get-user.handler.js';
import { WalletResolver } from './wallet.resolver.js';

const queryHandlers = [GetUserHandler];
const commandHandlers = [
  CreateDepositHandler,
  CreateWithdrawalHandler,
  CreateTransferHandler,
];

@Module({
  imports: [
    CqrsModule,
    ClientsModule.register([
      {
        name: WALLET_LEDGER,
        transport: Transport.TCP,
        options: {
          host: process.env.LEDGER_HOST ?? '127.0.0.1',
          port: Number(process.env.LEDGER_PORT ?? 4010),
        },
      },
      {
        name: WALLET_STATS,
        transport: Transport.TCP,
        options: {
          host: process.env.STATS_HOST ?? '127.0.0.1',
          port: Number(process.env.STATS_PORT ?? 4011),
        },
      },
    ]),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      buildSchemaOptions: { numberScalarMode: 'integer' },
      playground: false,
      plugins: [ApolloServerPluginLandingPageLocalDefault()],
    }),
  ],
  providers: [WalletResolver, ...queryHandlers, ...commandHandlers],
})
export class WalletGatewayModule {}
