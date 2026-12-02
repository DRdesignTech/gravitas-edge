import { Module } from '@nestjs/common';
import { UserSubscriptionsController } from './user-subscriptions.controller';
import { UserSubscriptionsService } from './user-subscriptions.service';
import { PricingService } from './pricing.service';
import { OffersService } from './offers.service';
import { AccessModule } from '../access/access.module';
import { CouponsModule } from '../coupons/coupons.module';
import { PaymentsModule } from '../payments/payments.module';

@Module({
  imports: [AccessModule, CouponsModule, PaymentsModule],
  controllers: [UserSubscriptionsController],
  providers: [UserSubscriptionsService, PricingService, OffersService],
})
export class SubscriptionsModule {}
