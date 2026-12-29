/*
  Warnings:

  - A unique constraint covering the columns `[complimentary_code]` on the table `Voucher` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Voucher_complimentary_code_key" ON "Voucher"("complimentary_code");
