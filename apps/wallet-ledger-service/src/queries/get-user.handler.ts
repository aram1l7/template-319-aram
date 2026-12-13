import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { WalletUser } from '../../../../libs/wallet-contracts/src/wallet-contracts.js';
import { WalletReadService } from '../wallet/wallet-read.service.js';
import { GetUserQuery } from './get-user.query.js';

@QueryHandler(GetUserQuery)
export class GetUserHandler implements IQueryHandler<GetUserQuery> {
  constructor(private readonly walletReadService: WalletReadService) {}

  execute(query: GetUserQuery): Promise<WalletUser | null> {
    return this.walletReadService.getUser(query.name);
  }
}
