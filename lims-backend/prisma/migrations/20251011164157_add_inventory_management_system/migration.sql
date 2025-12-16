/*
  Warnings:

  - You are about to drop the column `chemicalCode` on the `inventory` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[itemCode]` on the table `inventory` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `category` to the `inventory` table without a default value. This is not possible if the table is not empty.
  - Added the required column `itemCode` to the `inventory` table without a default value. This is not possible if the table is not empty.
  - Added the required column `minimumStock` to the `inventory` table without a default value. This is not possible if the table is not empty.
  - Added the required column `reorderLevel` to the `inventory` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "public"."InventoryCategory" AS ENUM ('CHEMICAL', 'REAGENT', 'TEST_KIT', 'CONSUMABLE', 'EQUIPMENT', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."TransactionType" AS ENUM ('PURCHASE', 'USAGE', 'ADJUSTMENT', 'WASTE', 'EXPIRED');

-- CreateEnum
CREATE TYPE "public"."AlertType" AS ENUM ('LOW_STOCK', 'EXPIRING_SOON', 'EXPIRED');

-- DropForeignKey
ALTER TABLE "public"."test_type_inventory" DROP CONSTRAINT "test_type_inventory_inventoryId_fkey";

-- DropForeignKey
ALTER TABLE "public"."test_type_inventory" DROP CONSTRAINT "test_type_inventory_testTypeId_fkey";

-- DropIndex
DROP INDEX "public"."inventory_chemicalCode_key";

-- AlterTable
ALTER TABLE "public"."inventory" DROP COLUMN "chemicalCode",
ADD COLUMN     "batchNumber" TEXT,
ADD COLUMN     "catalogNumber" TEXT,
ADD COLUMN     "category" "public"."InventoryCategory" NOT NULL,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "itemCode" TEXT NOT NULL,
ADD COLUMN     "lotNumber" TEXT,
ADD COLUMN     "manufacturer" TEXT,
ADD COLUMN     "minimumStock" DECIMAL(10,3) NOT NULL,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "purchaseDate" TIMESTAMP(3),
ADD COLUMN     "reorderLevel" DECIMAL(10,3) NOT NULL,
ADD COLUMN     "storageConditions" TEXT,
ADD COLUMN     "storageLocation" TEXT,
ADD COLUMN     "supplierId" TEXT,
ADD COLUMN     "unitPrice" DECIMAL(10,2),
ALTER COLUMN "expiryDate" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."inventory_usage" ADD COLUMN     "loggedBy" TEXT,
ADD COLUMN     "notes" TEXT;

-- AlterTable
ALTER TABLE "public"."test_type_inventory" ADD COLUMN     "isRequired" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "notes" TEXT;

-- CreateTable
CREATE TABLE "public"."suppliers" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "contactPerson" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "website" TEXT,
    "notes" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "suppliers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."inventory_transactions" (
    "id" TEXT NOT NULL,
    "inventoryId" TEXT NOT NULL,
    "transactionType" "public"."TransactionType" NOT NULL,
    "quantity" DECIMAL(10,3) NOT NULL,
    "quantityBefore" DECIMAL(10,3) NOT NULL,
    "quantityAfter" DECIMAL(10,3) NOT NULL,
    "reference" TEXT,
    "notes" TEXT,
    "performedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inventory_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."inventory_alerts" (
    "id" TEXT NOT NULL,
    "inventoryId" TEXT NOT NULL,
    "alertType" "public"."AlertType" NOT NULL,
    "message" TEXT NOT NULL,
    "threshold" DECIMAL(10,3),
    "isResolved" BOOLEAN NOT NULL DEFAULT false,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inventory_alerts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "inventory_itemCode_key" ON "public"."inventory"("itemCode");

-- AddForeignKey
ALTER TABLE "public"."inventory" ADD CONSTRAINT "inventory_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "public"."suppliers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."test_type_inventory" ADD CONSTRAINT "test_type_inventory_testTypeId_fkey" FOREIGN KEY ("testTypeId") REFERENCES "public"."test_types"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."test_type_inventory" ADD CONSTRAINT "test_type_inventory_inventoryId_fkey" FOREIGN KEY ("inventoryId") REFERENCES "public"."inventory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."inventory_transactions" ADD CONSTRAINT "inventory_transactions_inventoryId_fkey" FOREIGN KEY ("inventoryId") REFERENCES "public"."inventory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."inventory_alerts" ADD CONSTRAINT "inventory_alerts_inventoryId_fkey" FOREIGN KEY ("inventoryId") REFERENCES "public"."inventory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
