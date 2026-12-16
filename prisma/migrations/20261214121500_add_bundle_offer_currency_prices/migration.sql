-- CreateTable
CREATE TABLE "BundleOfferPrice" (
    "id" TEXT NOT NULL,
    "offerId" TEXT NOT NULL,
    "currency" TEXT NOT NULL,
    "bundlePrice" DECIMAL(10,2),
    "discountValue" DECIMAL(10,2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BundleOfferPrice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BundleOfferPrice_offerId_idx" ON "BundleOfferPrice"("offerId");

-- CreateIndex
CREATE INDEX "BundleOfferPrice_currency_idx" ON "BundleOfferPrice"("currency");

-- CreateIndex
CREATE UNIQUE INDEX "BundleOfferPrice_offerId_currency_key" ON "BundleOfferPrice"("offerId", "currency");

-- AddForeignKey
ALTER TABLE "BundleOfferPrice" ADD CONSTRAINT "BundleOfferPrice_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "BundleOffer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
