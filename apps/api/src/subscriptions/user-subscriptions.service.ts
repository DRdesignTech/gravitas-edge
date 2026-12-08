import { cleanupUnpaidAutoPay } from '../payments/autopay-cleanup';
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionAccessService } from '../access/subscription-access.service';
import { RazorpayService } from '../payments/razorpay.service';

export type ActivityToastKind = 'subscription' | 'offer' | 'vault' | 'opportunity';

export interface PublicActivityToastItem {
  id: string;
  kind: ActivityToastKind;
  title: string;
  location: string | null;
  subtitle: string | null;
  href: string;
  timestamp: string | null;
}

/**
 * Serializes a subscription for the owning user - never leaks internal/security
 * fields such as payment references or processor ids.
 */
function serializeUserSubscription(sub: any) {
  const paidPayment = sub.payments?.[0];
  const meta = (paidPayment?.metadata ?? {}) as {
    originalAmount?: number;
    durationDays?: number;
  };
  const fallbackDays =
    meta.durationDays ??
    sub.offer?.durationDays ??
    Math.max(
      1,
      Math.round(
        (new Date(sub.endDate).getTime() - new Date(sub.startDate).getTime()) / 86_400_000,
      ),
    );
  const paidPrice = paidPayment ? Number(paidPayment.amount) : Number(sub.offer?.bundlePrice ?? 0);
  const regularPrice = meta.originalAmount ? Number(meta.originalAmount) : paidPrice;
  const discountPct =
    regularPrice > paidPrice && regularPrice > 0
      ? Math.round(((regularPrice - paidPrice) / regularPrice) * 100)
      : 0;

  return {
    id: sub.id,
    plan: sub.plan
      ? {
          id: sub.plan.id,
          name: sub.plan.name,
          description: sub.plan.description,
          price: sub.plan.price,
          regularPrice: sub.plan.regularPrice,
          discountPercentage: sub.plan.discountPercentage,
          currency: sub.plan.currency,
          durationDays: sub.plan.durationDays,
        }
      : {
          id: sub.offer?.id,
          name: sub.offer?.title ?? 'Bundle Offer',
          description: sub.offer?.subtitle ?? null,
          price: paidPrice,
          regularPrice,
          discountPercentage: discountPct,
          currency: paidPayment?.currency ?? sub.offer?.currency ?? 'INR',
          durationDays: fallbackDays,
        },
    status: sub.status,
    startDate: sub.startDate,
    endDate: sub.endDate,
    createdAt: sub.createdAt,
    cancelledAt: sub.cancelledAt ?? null,
    vaultAccess: (sub.vaultAccess ?? []).map((va: any) => ({
      vaultId: va.vaultId,
      vaultName: va.vault?.name ?? null,
    })),
  };
}

@Injectable()
export class UserSubscriptionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: SubscriptionAccessService,
    private readonly razorpayService: RazorpayService,
  ) {}

  private baseInclude() {
    return {
      plan: {
        select: {
          id: true,
          name: true,
          description: true,
          price: true,
          regularPrice: true,
          discountPercentage: true,
          currency: true,
          durationDays: true,
        },
      },
      offer: {
        select: {
          id: true,
          title: true,
          subtitle: true,
          bundlePrice: true,
          currency: true,
          durationDays: true,
        },
      },
      payments: {
        where: { status: 'SUCCESS' as const },
        select: { amount: true, currency: true, metadata: true },
        orderBy: { createdAt: 'desc' as const },
        take: 1,
      },
      vaultAccess: {
        select: { vaultId: true, vault: { select: { id: true, name: true } } },
      },
    };
  }

  /** List the authenticated user's own subscriptions (no security fields). */
  async listMine(userId: string) {
    const subs = await this.prisma.subscription.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: this.baseInclude(),
    });
    return subs.map(serializeUserSubscription);
  }

  /** Get one of the user's own subscriptions. Enforces ownership (no IDOR). */
  async findMine(userId: string, subscriptionId: string) {
    const sub = await this.prisma.subscription.findFirst({
      where: { id: subscriptionId, userId },
      include: this.baseInclude(),
    });
    if (!sub) {
      throw new NotFoundException('Subscription not found');
    }
    return serializeUserSubscription(sub);
  }

  /**
   * Public subscription-plan catalog: active plans with the vaults they grant.
   * Used by the website pricing page. Exposes only safe public fields.
   */
  async listPublicPlans() {
    const plans = await this.prisma.subscriptionPlan.findMany({
      where: { deletedAt: null, isActive: true },
      orderBy: { price: 'asc' },
      include: {
        vaults: {
          where: { vault: { deletedAt: null } },
          include: { vault: { select: { id: true, name: true } } },
        },
      },
    });
    return plans.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      price: p.price,
      regularPrice: p.regularPrice,
      discountPercentage: p.discountPercentage,
      currency: p.currency,
      durationDays: p.durationDays,
      vaults: p.vaults.map((v) => v.vault),
    }));
  }

  /**
   * Public, privacy-safe live activity feed for homepage toast notifications.
   * Built strictly from active database records (subscriptions, offers, vaults,
   * and published opportunities) — never injects synthetic or static items.
   */
  async listPublicRecentActivity(): Promise<PublicActivityToastItem[]> {
    const now = new Date();

    const [recentSubs, activeOffers, activeVaults, recentOpportunities] = await Promise.all([
      this.prisma.subscription.findMany({
        where: {
          status: 'ACTIVE',
          endDate: { gte: now },
          user: {
            deletedAt: null,
            NOT: { email: { endsWith: '@example.com' } },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          id: true,
          createdAt: true,
          offerId: true,
          plan: { select: { name: true } },
          offer: { select: { title: true } },
          vaultAccess: {
            take: 1,
            select: { vault: { select: { name: true } } },
          },
          user: {
            select: {
              profile: { select: { location: true } },
            },
          },
        },
      }),
      this.prisma.bundleOffer.findMany({
        where: {
          deletedAt: null,
          isActive: true,
          AND: [
            { OR: [{ validFrom: null }, { validFrom: { lte: now } }] },
            { OR: [{ validUntil: null }, { validUntil: { gte: now } }] },
          ],
        },
        orderBy: [{ isFeatured: 'desc' }, { updatedAt: 'desc' }],
        take: 4,
        select: {
          id: true,
          title: true,
          badgeText: true,
          durationDays: true,
          usageLimit: true,
          updatedAt: true,
          vaults: {
            where: { vault: { deletedAt: null, status: 'ACTIVE' } },
            select: { vault: { select: { name: true } } },
          },
        },
      }),
      this.prisma.vault.findMany({
        where: { deletedAt: null, status: 'ACTIVE' },
        orderBy: { sortOrder: 'asc' },
        select: {
          id: true,
          name: true,
          _count: {
            select: {
              opportunities: {
                where: {
                  opportunity: {
                    status: 'PUBLISHED',
                    deletedAt: null,
                    OR: [{ expiryDate: null }, { expiryDate: { gt: now } }],
                  },
                },
              },
            },
          },
        },
      }),
      this.prisma.opportunity.findMany({
        where: {
          status: 'PUBLISHED',
          deletedAt: null,
          OR: [{ expiryDate: null }, { expiryDate: { gt: now } }],
        },
        orderBy: [{ publishedDate: 'desc' }, { createdAt: 'desc' }],
        take: 4,
        select: {
          id: true,
          title: true,
          location: true,
          country: true,
          publishedDate: true,
          createdAt: true,
          vaults: {
            take: 1,
            select: { vault: { select: { name: true } } },
          },
        },
      }),
    ]);

    // Filter out bundle offers whose global usage limit is reached
    const offerIds = activeOffers.map((o) => o.id);
    const offerUsageCounts = new Map<string, number>();
    if (offerIds.length > 0) {
      const grouped = await this.prisma.bundleOfferRedemption.groupBy({
        by: ['offerId'],
        where: {
          offerId: { in: offerIds },
          payment: { status: 'SUCCESS' },
        },
        _count: { _all: true },
      });
      for (const row of grouped) {
        offerUsageCounts.set(row.offerId, row._count._all);
      }
    }

    const subItems: PublicActivityToastItem[] = [];
    for (const s of recentSubs) {
      const title = s.offer?.title ?? s.plan?.name ?? s.vaultAccess[0]?.vault?.name ?? '';
      if (!title) continue;
      subItems.push({
        id: `sub-${s.id}`,
        kind: 'subscription',
        title,
        location: s.user?.profile?.location?.trim() || null,
        subtitle: s.vaultAccess[0]?.vault?.name ?? null,
        href: s.offerId ? '/bundles' : '/plans',
        timestamp: s.createdAt.toISOString(),
      });
    }

    const offerItems: PublicActivityToastItem[] = activeOffers
      .filter((o) => o.usageLimit == null || (offerUsageCounts.get(o.id) ?? 0) < o.usageLimit)
      .map((o) => ({
        id: `offer-${o.id}`,
        kind: 'offer' as const,
        title: o.title,
        location: null,
        subtitle:
          o.badgeText?.trim() ||
          (o.vaults.length > 0
            ? `${o.vaults.length} vaults · ${o.durationDays} days`
            : `${o.durationDays} days`),
        href: '/bundles',
        timestamp: o.updatedAt.toISOString(),
      }));

    const vaultItems: PublicActivityToastItem[] = activeVaults
      .filter((v) => v._count.opportunities > 0)
      .map((v) => ({
        id: `vault-${v.id}`,
        kind: 'vault' as const,
        title: v.name,
        location: null,
        subtitle: `${v._count.opportunities} live ${
          v._count.opportunities === 1 ? 'opportunity' : 'opportunities'
        }`,
        href: `/vaults/${v.id}`,
        timestamp: null,
      }));

    const oppItems: PublicActivityToastItem[] = recentOpportunities.map((opp) => ({
      id: `opp-${opp.id}`,
      kind: 'opportunity' as const,
      title: opp.title,
      location: [opp.location, opp.country].filter(Boolean).join(', ') || null,
      subtitle: opp.vaults[0]?.vault?.name ?? null,
      href: `/opportunities/${opp.id}`,
      timestamp: (opp.publishedDate ?? opp.createdAt).toISOString(),
    }));

    // Interleave queues so consecutive toasts cover live subscriptions, offers, opportunities, and vaults
    const buckets = [subItems, offerItems, oppItems, vaultItems];
    const maxLen = Math.max(...buckets.map((b) => b.length), 0);
    const interleaved: PublicActivityToastItem[] = [];
    for (let i = 0; i < maxLen; i += 1) {
      for (const bucket of buckets) {
        if (i < bucket.length) {
          interleaved.push(bucket[i]);
        }
      }
    }
    return interleaved.slice(0, 12);
  }

  /**
   * Return the user's currently active subscriptions, determined server-side.
   * A subscription whose stored status is ACTIVE but whose endDate has passed
   * is reported with effective status EXPIRED and excluded.
   */
  async listActive(userId: string) {
    const now = new Date();
    const subs = await this.prisma.subscription.findMany({
      where: { userId, status: 'ACTIVE' },
      orderBy: { endDate: 'asc' },
      include: this.baseInclude(),
    });

    return subs
      .map((s) => ({
        // effectiveStatus never mutates the row - it only computes for this response.
        ...serializeUserSubscription(s),
        effectiveStatus: this.access.effectiveStatus(s),
        isActive: this.access.effectiveStatus(s) === 'ACTIVE',
      }))
      .filter((s) => s.isActive && s.startDate <= now && s.endDate >= now);
  }

  async cancelSubscription(userId: string, subscriptionId: string) {
    const sub = await this.prisma.subscription.findFirst({
      where: { id: subscriptionId, userId },
    });
    if (!sub) {
      throw new NotFoundException('Subscription not found');
    }
    if (sub.razorpaySubscriptionId) {
      if (sub.status !== 'ACTIVE') {
        await cleanupUnpaidAutoPay(this.prisma, this.razorpayService, sub.id);
      } else if (sub.autoRenew) {
        // Stop future billing without revoking the already-paid term. Gateway
        // failure is surfaced so callers can retry instead of assuming success.
        const remote = await this.razorpayService.fetchSubscription(sub.razorpaySubscriptionId);
        if (!['cancelled', 'completed', 'expired'].includes(remote.status)) {
          await this.razorpayService.cancelSubscription(sub.razorpaySubscriptionId, true);
        }
        await this.prisma.subscription.updateMany({
          where: { id: sub.id, status: 'ACTIVE' },
          data: { autoRenew: false, nextBillingDate: null },
        });
      }
    } else {
      await this.access.cancelSubscription(sub.id, 'Cancelled by user');
    }
    return { success: true, message: 'Subscription cancelled. Access remains until end date.' };
  }
}
