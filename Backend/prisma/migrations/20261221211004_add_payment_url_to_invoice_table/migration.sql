/*
  Warnings:

  - A unique constraint covering the columns `[payment_url]` on the table `Invoice` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `payment_url` to the `Invoice` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Invoice" ADD COLUMN     "payment_url" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Invoice_payment_url_key" ON "Invoice"("payment_url");
