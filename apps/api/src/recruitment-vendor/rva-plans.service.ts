import { RVA_AUTOPAY_PLANS } from '../payments/rva-autopay';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { durationLabel } from '../subscriptions/pricing-catalog';
import { normalizeRvaCurrencyPrices } from './rva-plan-pricing.util';

/**
 * Public RVA catalog with multi-currency pricing plus Razorpay AutoPay metadata.
 */
@Injectable()
export class RvaPlansService {
  constructor(private readonly prisma: PrismaService) {}

  async listPublicPlans() {
    const plans = await this.prisma.recruitmentVendorPlan.findMany({
      where: { deletedAt: null, isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { durationDays: 'asc' }, { price: 'asc' }],
      include: {
        currencyPrices: {
          orderBy: { currency: 'asc' },
        },
      },
    });

    return plans.map((p) => this.serialize(p));
  }

  async findPublicPlan(id: string) {
    const plan = await this.prisma.recruitmentVendorPlan.findFirst({
      where: { id, deletedAt: null, isActive: true },
      include: {
        currencyPrices: {
          orderBy: { currency: 'asc' },
        },
      },
    });
    return plan ? this.serialize(plan) : null;
  }

  private serialize(plan: {
    id: string;
    name: string;
    description: string | null;
    price: unknown;
    regularPrice: unknown;
    discountPercentage: number;
    currency: string;
    durationDays: number;
    sortOrder: number;
    currencyPrices?: Array<{
      id?: string;
      currency: string;
      price: unknown;
      regularPrice?: unknown;
      discountPercentage?: number;
    }>;
  }) {
    const currencyPrices = normalizeRvaCurrencyPrices(plan.currencyPrices);
    return {
      id: plan.id,
      name: plan.name,
      description: plan.description,
      price: Number(plan.price),
      autoPayAmount:
        plan.currency === 'INR' ? (RVA_AUTOPAY_PLANS[plan.durationDays]?.amount ?? null) : null,
      regularPrice: Number(plan.regularPrice),
      discountedPrice: Number(plan.price),
      discountPercentage: plan.discountPercentage,
      currency: plan.currency,
      ...(currencyPrices.length > 0 ? { currencyPrices } : {}),
      durationDays: plan.durationDays,
      durationLabel: durationLabel(plan.durationDays),
      vault: 'recruitment-vendor-access',
    };
  }
}
