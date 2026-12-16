-- CreateTable
CREATE TABLE "RecruitmentVendorPlanPrice" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "currency" TEXT NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "regularPrice" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "discountPercentage" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RecruitmentVendorPlanPrice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RecruitmentVendorPlanPrice_planId_idx" ON "RecruitmentVendorPlanPrice"("planId");

-- CreateIndex
CREATE INDEX "RecruitmentVendorPlanPrice_currency_idx" ON "RecruitmentVendorPlanPrice"("currency");

-- CreateIndex
CREATE UNIQUE INDEX "RecruitmentVendorPlanPrice_planId_currency_key" ON "RecruitmentVendorPlanPrice"("planId", "currency");

-- AddForeignKey
ALTER TABLE "RecruitmentVendorPlanPrice" ADD CONSTRAINT "RecruitmentVendorPlanPrice_planId_fkey" FOREIGN KEY ("planId") REFERENCES "RecruitmentVendorPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Backfill existing RVA plan base prices into RecruitmentVendorPlanPrice
INSERT INTO "RecruitmentVendorPlanPrice" ("id", "planId", "currency", "price", "regularPrice", "discountPercentage", "createdAt", "updatedAt")
SELECT
    md5("id" || ':' || UPPER("currency")),
    "id",
    UPPER("currency"),
    "price",
    "regularPrice",
    "discountPercentage",
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "RecruitmentVendorPlan"
ON CONFLICT ("planId", "currency") DO NOTHING;
