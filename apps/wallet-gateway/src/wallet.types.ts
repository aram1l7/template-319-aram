import {
  Field,
  Float,
  GraphQLISODateTime,
  Int,
  ObjectType,
} from '@nestjs/graphql';

@ObjectType()
export class WalletTransactionType {
  @Field(() => Float)
  amount!: number;

  @Field(() => GraphQLISODateTime)
  createdAt!: Date;
}

@ObjectType()
export class WalletAccountType {
  @Field(() => Int)
  id!: number;

  @Field()
  currency!: string;

  @Field(() => Float)
  balance!: number;

  @Field(() => Float)
  available!: number;

  @Field(() => [WalletTransactionType])
  transactions!: WalletTransactionType[];
}

@ObjectType()
export class MonthlyStatType {
  @Field()
  month!: string;

  @Field(() => Float)
  income!: number;

  @Field(() => Float)
  expense!: number;

  @Field(() => Int)
  count!: number;
}

@ObjectType()
export class WalletUserType {
  @Field()
  name!: string;

  @Field(() => [WalletAccountType])
  accounts!: WalletAccountType[];

  @Field(() => [MonthlyStatType])
  monthlyStats!: MonthlyStatType[];
}

@ObjectType()
export class WalletMutationResultType {
  @Field(() => Int)
  id!: number;

  @Field(() => Float)
  amount!: number;

  @Field(() => GraphQLISODateTime)
  createdAt!: Date;

  @Field()
  status!: string;
}
