/*
  Warnings:

  - You are about to drop the column `paimentPurchaseId` on the `purchases` table. All the data in the column will be lost.
  - You are about to drop the `paiment_purchases` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."purchases" DROP CONSTRAINT "purchases_paimentPurchaseId_fkey";

-- AlterTable
ALTER TABLE "public"."purchases" DROP COLUMN "paimentPurchaseId",
ADD COLUMN     "description" TEXT,
ADD COLUMN     "isInstallment" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "parentPurchaseId" TEXT;

-- DropTable
DROP TABLE "public"."paiment_purchases";

-- AddForeignKey
ALTER TABLE "public"."purchases" ADD CONSTRAINT "purchases_parentPurchaseId_fkey" FOREIGN KEY ("parentPurchaseId") REFERENCES "public"."purchases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
