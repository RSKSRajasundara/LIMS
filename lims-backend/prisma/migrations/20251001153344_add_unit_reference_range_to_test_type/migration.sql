-- AlterTable
ALTER TABLE "public"."test_types" ADD COLUMN     "referenceRange" TEXT NOT NULL DEFAULT 'TBD',
ADD COLUMN     "unit" TEXT NOT NULL DEFAULT 'units';
