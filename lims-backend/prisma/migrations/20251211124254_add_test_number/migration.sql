/*
  Warnings:

  - A unique constraint covering the columns `[testNumber]` on the table `patient_tests` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "public"."patient_tests" DROP CONSTRAINT "patient_tests_patientId_fkey";

-- DropForeignKey
ALTER TABLE "public"."payments" DROP CONSTRAINT "payments_patientId_fkey";

-- DropForeignKey
ALTER TABLE "public"."payments" DROP CONSTRAINT "payments_patientTestId_fkey";

-- DropForeignKey
ALTER TABLE "public"."samples" DROP CONSTRAINT "samples_patientId_fkey";

-- AlterTable
ALTER TABLE "public"."patient_tests" ADD COLUMN     "testNumber" TEXT;

-- CreateTable
CREATE TABLE "public"."id_counters" (
    "id" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "lastNumber" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "id_counters_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "id_counters_entityType_key" ON "public"."id_counters"("entityType");

-- CreateIndex
CREATE UNIQUE INDEX "patient_tests_testNumber_key" ON "public"."patient_tests"("testNumber");

-- AddForeignKey
ALTER TABLE "public"."patient_tests" ADD CONSTRAINT "patient_tests_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "public"."patients"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."samples" ADD CONSTRAINT "samples_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "public"."patients"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payments" ADD CONSTRAINT "payments_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "public"."patients"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payments" ADD CONSTRAINT "payments_patientTestId_fkey" FOREIGN KEY ("patientTestId") REFERENCES "public"."patient_tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
