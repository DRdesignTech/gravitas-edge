-- CreateEnum
CREATE TYPE "OfferType" AS ENUM ('FIXED_BUNDLE', 'PICK_N_BUNDLE', 'PROMO_DISCOUNT');

-- CreateEnum
CREATE TYPE "OfferPricingMode" AS ENUM ('FIXED_PRICE', 'PERCENTAGE_DISCOUNT', 'FIXED_DISCOUNT');

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "offerId" TEXT;

-- AlterTable
ALTER TABLE "Subscription" ADD COLUMN     "offerId" TEXT,
ALTER COLUMN "planId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "BundleOffer" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "code" TEXT,
    "subtitle" TEXT,
    "badgeText" TEXT,
    "type" "OfferType" NOT NULL,
    "pricingMode" "OfferPricingMode" NOT NULL,
    "bundlePrice" DECIMAL(10,2),
    "discountValue" DECIMAL(10,2),
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "durationDays" INTEGER NOT NULL DEFAULT 30,
    "minVaults" INTEGER NOT NULL DEFAULT 2,
    "maxVaults" INTEGER,
    "validFrom" TIMESTAMP(3),
    "validUntil" TIMESTAMP(3),
    "usageLimit" INTEGER,
    "perUserUsageLimit" INTEGER NOT NULL DEFAULT 1,
    "allowCouponStacking" BOOLEAN NOT NULL DEFAULT false,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "BundleOffer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BundleOfferVault" (
    "id" TEXT NOT NULL,
    "offerId" TEXT NOT NULL,
    "vaultId" TEXT NOT NULL,

    CONSTRAINT "BundleOfferVault_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BundleOfferRedemption" (
    "id" TEXT NOT NULL,
    "offerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "paymentId" TEXT NOT NULL,
    "subscriptionId" TEXT,
    "selectedVaultIds" JSONB NOT NULL,
    "durationDays" INTEGER NOT NULL,
    "originalAmount" DECIMAL(12,2) NOT NULL,
    "discountAmount" DECIMAL(12,2) NOT NULL,
    "finalAmount" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "redeemedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BundleOfferRedemption_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BundleOffer_code_key" ON "BundleOffer"("code");

-- CreateIndex
CREATE INDEX "BundleOffer_isActive_idx" ON "BundleOffer"("isActive");

-- CreateIndex
CREATE INDEX "BundleOffer_type_idx" ON "BundleOffer"("type");

-- CreateIndex
CREATE INDEX "BundleOffer_deletedAt_idx" ON "BundleOffer"("deletedAt");

-- CreateIndex
CREATE INDEX "BundleOffer_validFrom_validUntil_idx" ON "BundleOffer"("validFrom", "validUntil");

-- CreateIndex
CREATE INDEX "BundleOfferVault_vaultId_idx" ON "BundleOfferVault"("vaultId");

-- CreateIndex
CREATE UNIQUE INDEX "BundleOfferVault_offerId_vaultId_key" ON "BundleOfferVault"("offerId", "vaultId");

-- CreateIndex
CREATE UNIQUE INDEX "BundleOfferRedemption_paymentId_key" ON "BundleOfferRedemption"("paymentId");

-- CreateIndex
CREATE UNIQUE INDEX "BundleOfferRedemption_subscriptionId_key" ON "BundleOfferRedemption"("subscriptionId");

-- CreateIndex
CREATE INDEX "BundleOfferRedemption_offerId_idx" ON "BundleOfferRedemption"("offerId");

-- CreateIndex
CREATE INDEX "BundleOfferRedemption_userId_idx" ON "BundleOfferRedemption"("userId");

-- CreateIndex
CREATE INDEX "BundleOfferRedemption_offerId_userId_idx" ON "BundleOfferRedemption"("offerId", "userId");

-- CreateIndex
CREATE INDEX "BundleOfferRedemption_redeemedAt_idx" ON "BundleOfferRedemption"("redeemedAt");

-- CreateIndex
CREATE INDEX "Payment_offerId_idx" ON "Payment"("offerId");

-- CreateIndex
CREATE INDEX "Subscription_offerId_idx" ON "Subscription"("offerId");

-- AddForeignKey
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "BundleOffer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "BundleOffer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BundleOfferVault" ADD CONSTRAINT "BundleOfferVault_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "BundleOffer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BundleOfferVault" ADD CONSTRAINT "BundleOfferVault_vaultId_fkey" FOREIGN KEY ("vaultId") REFERENCES "Vault"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BundleOfferRedemption" ADD CONSTRAINT "BundleOfferRedemption_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "BundleOffer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BundleOfferRedemption" ADD CONSTRAINT "BundleOfferRedemption_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BundleOfferRedemption" ADD CONSTRAINT "BundleOfferRedemption_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BundleOfferRedemption" ADD CONSTRAINT "BundleOfferRedemption_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "Subscription"("id") ON DELETE SET NULL ON UPDATE CASCADE;
