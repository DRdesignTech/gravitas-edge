import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { OfferPricingMode, OfferType } from '@prisma/client';
import { OffersService } from './offers.service';
import { PrismaService } from '../prisma/prisma.service';
import { RazorpayService } from '../payments/razorpay.service';

describe('OffersService', () => {
  let service: OffersService;
  let prisma: any;
  let razorpay: any;

  const vaultA = {
    id: 'vault-a',
    name: 'Vault A',
    plans: [
      { plan: { id: 'p-a-30', price: 1999, currency: 'INR', durationDays: 30 } },
      { plan: { id: 'p-a-90', price: 4999, currency: 'INR', durationDays: 90 } },
    ],
  };

  const vaultB = {
    id: 'vault-b',
    name: 'Vault B',
    plans: [
      { plan: { id: 'p-b-30', price: 2900, currency: 'INR', durationDays: 30 } },
      { plan: { id: 'p-b-90', price: 7900, currency: 'INR', durationDays: 90 } },
    ],
  };

  const vaultC = {
    id: 'vault-c',
    name: 'Vault C',
    plans: [{ plan: { id: 'p-c-30', price: 1499, currency: 'INR', durationDays: 30 } }],
  };

  beforeEach(async () => {
    prisma = {
      bundleOffer: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
      },
      bundleOfferRedemption: {
        groupBy: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
      },
      payment: {
        create: jest.fn(),
        updateMany: jest.fn().mockResolvedValue({ count: 0 }),
      },
      $queryRaw: jest.fn(),
      $transaction: jest.fn(async (cb: (tx: any) => Promise<any>) => cb(prisma)),
    };

    razorpay = {
      createOrder: jest.fn().mockResolvedValue({ id: 'order_rzp_bundle_1' }),
      getKeyId: jest.fn().mockReturnValue('rzp_test_key'),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        OffersService,
        { provide: PrismaService, useValue: prisma },
        { provide: RazorpayService, useValue: razorpay },
      ],
    }).compile();

    service = moduleRef.get(OffersService);
  });

  describe('listPublicOffers', () => {
    it('returns empty array when no active offers exist in DB (no dummy fallback)', async () => {
      prisma.bundleOffer.findMany.mockResolvedValue([]);
      const result = await service.listPublicOffers();
      expect(result).toEqual([]);
      expect(prisma.bundleOfferRedemption.groupBy).not.toHaveBeenCalled();
    });

    it('filters out offers that reached their global usageLimit', async () => {
      prisma.bundleOffer.findMany.mockResolvedValue([
        {
          id: 'offer-full',
          title: 'Exhausted',
          code: 'FULL',
          subtitle: null,
          badgeText: null,
          type: OfferType.FIXED_BUNDLE,
          pricingMode: OfferPricingMode.FIXED_PRICE,
          bundlePrice: 4599,
          discountValue: null,
          currency: 'INR',
          durationDays: 30,
          minVaults: 2,
          maxVaults: 2,
          validFrom: null,
          validUntil: null,
          usageLimit: 10,
          perUserUsageLimit: 1,
          allowCouponStacking: false,
          isFeatured: false,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          vaults: [{ vaultId: 'vault-a' }, { vaultId: 'vault-b' }],
        },
        {
          id: 'offer-open',
          title: 'Available Duo',
          code: 'OPEN',
          subtitle: null,
          badgeText: null,
          type: OfferType.FIXED_BUNDLE,
          pricingMode: OfferPricingMode.FIXED_PRICE,
          bundlePrice: 4599,
          discountValue: null,
          currency: 'INR',
          durationDays: 30,
          minVaults: 2,
          maxVaults: 2,
          validFrom: null,
          validUntil: null,
          usageLimit: 10,
          perUserUsageLimit: 1,
          allowCouponStacking: false,
          isFeatured: true,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          vaults: [{ vaultId: 'vault-a' }, { vaultId: 'vault-b' }],
        },
      ]);
      prisma.bundleOfferRedemption.groupBy.mockResolvedValue([
        { offerId: 'offer-full', _count: { _all: 10 } },
        { offerId: 'offer-open', _count: { _all: 3 } },
      ]);

      const result = await service.listPublicOffers();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('offer-open');
      expect(result[0].remainingUsage).toBe(7);
    });
  });

  describe('purchaseBundle', () => {
    it('throws NotFoundException when offer does not exist', async () => {
      prisma.bundleOffer.findFirst.mockResolvedValue(null);
      await expect(service.purchaseBundle('user-1', { offerId: 'missing' })).rejects.toThrow(
        NotFoundException,
      );
    });

    it('creates fixed bundle order at authoritative fixed price and snapshots redemption', async () => {
      prisma.bundleOffer.findFirst.mockResolvedValueOnce({ id: 'offer-1' }).mockResolvedValueOnce({
        id: 'offer-1',
        title: 'A + B Duo',
        code: 'AB4599',
        type: OfferType.FIXED_BUNDLE,
        pricingMode: OfferPricingMode.FIXED_PRICE,
        bundlePrice: 4599,
        discountValue: null,
        currency: 'INR',
        durationDays: 30,
        minVaults: 2,
        maxVaults: 2,
        validFrom: null,
        validUntil: null,
        usageLimit: null,
        perUserUsageLimit: 1,
        allowCouponStacking: false,
        isActive: true,
        vaults: [
          { vaultId: 'vault-a', vault: vaultA },
          { vaultId: 'vault-b', vault: vaultB },
        ],
      });
      prisma.bundleOfferRedemption.count.mockResolvedValue(0);
      prisma.payment.create.mockImplementation(async ({ data }: any) => ({
        id: 'pay-bundle-1',
        amount: data.amount,
        currency: data.currency,
        status: data.status,
      }));
      prisma.bundleOfferRedemption.create.mockResolvedValue({ id: 'red-1' });

      const result = await service.purchaseBundle('user-1', {
        offerId: 'offer-1',
        durationDays: 30,
      });

      expect(result.amount).toBe(4599);
      expect(result.originalAmount).toBe(4899);
      expect(result.discountAmount).toBe(300);
      expect(result.vaultIds).toEqual(['vault-a', 'vault-b']);
      expect(razorpay.createOrder).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: 4599,
          currency: 'INR',
        }),
      );
    });

    it('validates PICK_N_BUNDLE vault selection bounds and computes percentage discount', async () => {
      const pickOffer = {
        id: 'offer-pick',
        title: 'Pick Any 2',
        code: 'PICK2',
        type: OfferType.PICK_N_BUNDLE,
        pricingMode: OfferPricingMode.PERCENTAGE_DISCOUNT,
        bundlePrice: null,
        discountValue: 15,
        currency: 'INR',
        durationDays: 30,
        minVaults: 2,
        maxVaults: 2,
        validFrom: null,
        validUntil: null,
        usageLimit: null,
        perUserUsageLimit: 2,
        allowCouponStacking: false,
        isActive: true,
        vaults: [
          { vaultId: 'vault-a', vault: vaultA },
          { vaultId: 'vault-b', vault: vaultB },
          { vaultId: 'vault-c', vault: vaultC },
        ],
      };

      prisma.bundleOffer.findFirst
        .mockResolvedValueOnce({ id: 'offer-pick' })
        .mockResolvedValueOnce(pickOffer);
      prisma.bundleOfferRedemption.count.mockResolvedValue(0);

      await expect(
        service.purchaseBundle('user-1', {
          offerId: 'offer-pick',
          selectedVaultIds: ['vault-a'],
        }),
      ).rejects.toThrow(BadRequestException);

      prisma.bundleOffer.findFirst
        .mockResolvedValueOnce({ id: 'offer-pick' })
        .mockResolvedValueOnce(pickOffer);
      prisma.payment.create.mockImplementation(async ({ data }: any) => ({
        id: 'pay-pick-1',
        amount: data.amount,
        currency: data.currency,
        status: data.status,
      }));
      prisma.bundleOfferRedemption.create.mockResolvedValue({ id: 'red-2' });

      const result = await service.purchaseBundle('user-1', {
        offerId: 'offer-pick',
        selectedVaultIds: ['vault-a', 'vault-c'],
      });

      // 1999 + 1499 = 3498; 15% off = 2973
      expect(result.originalAmount).toBe(3498);
      expect(result.amount).toBe(2973);
      expect(result.vaultIds).toEqual(['vault-a', 'vault-c']);
    });

    it('rejects when perUserUsageLimit is reached', async () => {
      prisma.bundleOffer.findFirst.mockResolvedValueOnce({ id: 'offer-1' }).mockResolvedValueOnce({
        id: 'offer-1',
        title: 'Limited Duo',
        code: 'LIM',
        type: OfferType.FIXED_BUNDLE,
        pricingMode: OfferPricingMode.FIXED_PRICE,
        bundlePrice: 4599,
        discountValue: null,
        currency: 'INR',
        durationDays: 30,
        minVaults: 2,
        maxVaults: 2,
        validFrom: null,
        validUntil: null,
        usageLimit: 100,
        perUserUsageLimit: 1,
        allowCouponStacking: false,
        isActive: true,
        vaults: [
          { vaultId: 'vault-a', vault: vaultA },
          { vaultId: 'vault-b', vault: vaultB },
        ],
      });
      prisma.bundleOfferRedemption.count.mockResolvedValueOnce(5).mockResolvedValueOnce(1);

      await expect(service.purchaseBundle('user-1', { offerId: 'offer-1' })).rejects.toThrow(
        ConflictException,
      );
    });

    it('closes superseded CREATED sessions and allows retrying when prior attempts never succeeded', async () => {
      prisma.bundleOffer.findFirst.mockResolvedValueOnce({ id: 'offer-1' }).mockResolvedValueOnce({
        id: 'offer-1',
        title: 'Retryable Duo',
        code: 'RETRY',
        type: OfferType.FIXED_BUNDLE,
        pricingMode: OfferPricingMode.FIXED_PRICE,
        bundlePrice: 4599,
        discountValue: null,
        currency: 'INR',
        durationDays: 30,
        minVaults: 2,
        maxVaults: 2,
        validFrom: null,
        validUntil: null,
        usageLimit: 100,
        perUserUsageLimit: 1,
        allowCouponStacking: false,
        isActive: true,
        vaults: [
          { vaultId: 'vault-a', vault: vaultA },
          { vaultId: 'vault-b', vault: vaultB },
        ],
      });
      // Simulate 0 SUCCESS redemptions even if prior CREATED/FAILED sessions existed
      prisma.bundleOfferRedemption.count.mockResolvedValue(0);
      prisma.payment.create.mockImplementation(async ({ data }: any) => ({
        id: 'pay-retry-2',
        amount: data.amount,
        currency: data.currency,
        status: data.status,
      }));
      prisma.bundleOfferRedemption.create.mockResolvedValue({ id: 'red-retry' });

      const result = await service.purchaseBundle('user-1', { offerId: 'offer-1' });
      expect(result.paymentId).toBe('pay-retry-2');
      expect(prisma.payment.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            userId: 'user-1',
            offerId: 'offer-1',
            status: 'CREATED',
          }),
          data: expect.objectContaining({ status: 'FAILED', webhookEvent: 'checkout.superseded' }),
        }),
      );
    });

    it('resolves currency-specific bundle price and vault plan prices when currency is requested', async () => {
      prisma.bundleOffer.findFirst.mockResolvedValueOnce({ id: 'offer-fx' }).mockResolvedValueOnce({
        id: 'offer-fx',
        title: 'Multi-Currency Duo',
        code: 'DUO-FX',
        type: OfferType.FIXED_BUNDLE,
        pricingMode: OfferPricingMode.FIXED_PRICE,
        bundlePrice: 4599,
        discountValue: null,
        currency: 'INR',
        currencyPrices: [
          { currency: 'INR', bundlePrice: 4599, discountValue: null },
          { currency: 'USD', bundlePrice: 55, discountValue: null },
        ],
        durationDays: 30,
        minVaults: 2,
        maxVaults: 2,
        validFrom: null,
        validUntil: null,
        usageLimit: null,
        perUserUsageLimit: 1,
        allowCouponStacking: false,
        isActive: true,
        vaults: [
          {
            vaultId: 'vault-a',
            vault: {
              id: 'vault-a',
              name: 'Vault A',
              plans: [
                {
                  plan: {
                    id: 'p-a-30',
                    price: 1999,
                    currency: 'INR',
                    durationDays: 30,
                    currencyPrices: [{ currency: 'USD', price: 25 }],
                  },
                },
              ],
            },
          },
          {
            vaultId: 'vault-b',
            vault: {
              id: 'vault-b',
              name: 'Vault B',
              plans: [
                {
                  plan: {
                    id: 'p-b-30',
                    price: 2900,
                    currency: 'INR',
                    durationDays: 30,
                    currencyPrices: [{ currency: 'USD', price: 39 }],
                  },
                },
              ],
            },
          },
        ],
      });
      prisma.bundleOfferRedemption.count.mockResolvedValue(0);
      prisma.payment.create.mockImplementation(async ({ data }: any) => ({
        id: 'pay-usd-1',
        amount: data.amount,
        currency: data.currency,
        status: data.status,
      }));
      prisma.bundleOfferRedemption.create.mockResolvedValue({ id: 'red-usd-1' });

      const result = await service.purchaseBundle('user-1', {
        offerId: 'offer-fx',
        currency: 'USD',
      });

      expect(result.currency).toBe('USD');
      expect(result.originalAmount).toBe(64);
      expect(result.amount).toBe(55);
      expect(result.discountAmount).toBe(9);
      expect(razorpay.createOrder).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: 55,
          currency: 'USD',
        }),
      );
    });

    it('resolves currency-specific bundle price and vault plan prices when currency is requested', async () => {
      prisma.bundleOffer.findFirst
        .mockResolvedValueOnce({ id: 'offer-fx' })
        .mockResolvedValueOnce({
          id: 'offer-fx',
          title: 'Multi-Currency Duo',
          code: 'DUO-FX',
          type: OfferType.FIXED_BUNDLE,
          pricingMode: OfferPricingMode.FIXED_PRICE,
          bundlePrice: 4599,
          discountValue: null,
          currency: 'INR',
          currencyPrices: [
            { currency: 'INR', bundlePrice: 4599, discountValue: null },
            { currency: 'USD', bundlePrice: 55, discountValue: null },
          ],
          durationDays: 30,
          minVaults: 2,
          maxVaults: 2,
          validFrom: null,
          validUntil: null,
          usageLimit: null,
          perUserUsageLimit: 1,
          allowCouponStacking: false,
          isActive: true,
          vaults: [
            {
              vaultId: 'vault-a',
              vault: {
                id: 'vault-a',
                name: 'Vault A',
                plans: [
                  {
                    plan: {
                      id: 'p-a-30',
                      price: 1999,
                      currency: 'INR',
                      durationDays: 30,
                      currencyPrices: [{ currency: 'USD', price: 25 }],
                    },
                  },
                ],
              },
            },
            {
              vaultId: 'vault-b',
              vault: {
                id: 'vault-b',
                name: 'Vault B',
                plans: [
                  {
                    plan: {
                      id: 'p-b-30',
                      price: 2900,
                      currency: 'INR',
                      durationDays: 30,
                      currencyPrices: [{ currency: 'USD', price: 39 }],
                    },
                  },
                ],
              },
            },
          ],
        });
      prisma.bundleOfferRedemption.count.mockResolvedValue(0);
      prisma.payment.create.mockImplementation(async ({ data }: any) => ({
        id: 'pay-usd-1',
        amount: data.amount,
        currency: data.currency,
        status: data.status,
      }));
      prisma.bundleOfferRedemption.create.mockResolvedValue({ id: 'red-usd-1' });

      const result = await service.purchaseBundle('user-1', {
        offerId: 'offer-fx',
        currency: 'USD',
      });

      expect(result.currency).toBe('USD');
      expect(result.originalAmount).toBe(64);
      expect(result.amount).toBe(55);
      expect(result.discountAmount).toBe(9);
      expect(razorpay.createOrder).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: 55,
          currency: 'USD',
        }),
      );
    });
  });
});
