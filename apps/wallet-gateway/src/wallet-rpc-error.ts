import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { WalletServiceError } from '../../../libs/wallet-contracts/src/wallet-contracts.js';
import { Observable, throwError } from 'rxjs';

function isWalletServiceError(error: unknown): error is WalletServiceError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error.code === 'BAD_REQUEST' || error.code === 'NOT_FOUND') &&
    'message' in error &&
    typeof error.message === 'string'
  );
}

export function forwardWalletRpcError(error: unknown): Observable<never> {
  if (!isWalletServiceError(error)) {
    return throwError(() => error);
  }
  if (error.code === 'NOT_FOUND') {
    return throwError(() => new NotFoundException(error.message));
  }
  return throwError(() => new BadRequestException(error.message));
}
