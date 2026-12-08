import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserSubscriptionsService } from './user-subscriptions.service';
import { PricingService } from './pricing.service';
import { OffersService } from './offers.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { AuthenticatedUser } from '../common/types/auth.types';
import { PurchasePlanDto } from './dto/purchase-plan.dto';
import { PurchaseBundleDto } from './dto/purchase-bundle.dto';
import { ConfirmPurchaseDto } from './dto/confirm-purchase.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
import { VerifySubscriptionDto } from './dto/verify-subscription.dto';

@ApiTags('subscriptions')
@ApiBearerAuth()
@Controller('subscriptions')
export class UserSubscriptionsController {
  constructor(
    private readonly userSubscriptionsService: UserSubscriptionsService,
    private readonly pricingService: PricingService,
    private readonly offersService: OffersService,
  ) {}

  @Public()
  @Get('offers')
  @ApiOperation({ summary: 'Public catalog of active multi-vault bundle offers' })
  listPublicOffers() {
    return this.offersService.listPublicOffers();
  }

  @Post('offers/purchase')
  @ApiOperation({
    summary: 'Start a bundle offer checkout (server-authoritative price), creating a payment session',
  })
  purchaseBundle(@CurrentUser() user: AuthenticatedUser, @Body() dto: PurchaseBundleDto) {
    return this.offersService.purchaseBundle(user.id, dto);
  }

  @Public()
  @Get('recent-activity')
  @ApiOperation({
    summary: 'Public live platform activity (subscriptions, offers, vaults, opportunities)',
  })
  listPublicRecentActivity() {
    return this.userSubscriptionsService.listPublicRecentActivity();
  }

  @Public()
  @Get('plans')
  @ApiOperation({ summary: 'Public catalog of active subscription plans' })
  listPublicPlans() {
    return this.userSubscriptionsService.listPublicPlans();
  }

  @Public()
  @Get('pricing')
  @ApiOperation({ summary: 'Public vault pricing matrix (6 vaults x 3 durations)' })
  getPublicPricing() {
    return this.pricingService.getPublicPricing();
  }

  @Post('purchase')
  @ApiOperation({
    summary:
      'Start a purchase for an active plan (server-authoritative price), creating a payment session',
  })
  purchase(@CurrentUser() user: AuthenticatedUser, @Body() dto: PurchasePlanDto) {
    return this.pricingService.purchase(user.id, dto);
  }

  @Post('purchase/verify')
  @ApiOperation({ summary: 'Verify Razorpay payment and activate subscription' })
  verifyPayment(@CurrentUser() user: AuthenticatedUser, @Body() dto: VerifyPaymentDto) {
    return this.pricingService.verifyPayment(user.id, dto);
  }

  @Post('purchase/verify-subscription')
  @ApiOperation({
    summary: 'Verify Razorpay AutoPay subscription payment and activate subscription',
  })
  verifySubscriptionPayment(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: VerifySubscriptionDto,
  ) {
    return this.pricingService.verifySubscriptionPayment(user.id, dto);
  }

  @Post('purchase/confirm')
  @ApiOperation({
    summary: 'Read an already verified purchase; unpaid sessions require gateway verification',
  })
  confirmPurchase(@CurrentUser() user: AuthenticatedUser, @Body() dto: ConfirmPurchaseDto) {
    return this.pricingService.confirmPurchase(user.id, dto);
  }

  @Post('purchase/fail')
  @ApiOperation({
    summary: 'Cancel an owned unpaid checkout after confirming gateway cleanup',
  })
  failPurchase(@CurrentUser() user: AuthenticatedUser, @Body() dto: ConfirmPurchaseDto) {
    return this.pricingService.failPayment(user.id, dto.paymentId);
  }

  @Get('payments/:id')
  @ApiOperation({ summary: 'Fetch an owned payment session for checkout rendering' })
  paymentSession(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.pricingService.getPaymentSession(user.id, id);
  }

  @Get('me')
  @ApiOperation({ summary: "List the authenticated user's own subscriptions" })
  listMine(@CurrentUser() user: AuthenticatedUser) {
    return this.userSubscriptionsService.listMine(user.id);
  }

  @Get('me/active')
  @ApiOperation({ summary: "Get the authenticated user's currently active subscriptions" })
  listActive(@CurrentUser() user: AuthenticatedUser) {
    return this.userSubscriptionsService.listActive(user.id);
  }

  @Get('me/:id')
  @ApiOperation({ summary: 'Get a specific subscription belonging to the authenticated user' })
  findMine(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.userSubscriptionsService.findMine(user.id, id);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancel AutoPay subscription (preserves paid access until end date)' })
  async cancelSubscription(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.userSubscriptionsService.cancelSubscription(user.id, id);
  }
}
