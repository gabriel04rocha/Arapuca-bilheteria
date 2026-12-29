/*
  Warnings:

  - A unique constraint covering the columns `[voucher_id]` on the table `Ticket` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Invoice" ADD COLUMN     "special_ticket_type_id" TEXT;

-- AlterTable
ALTER TABLE "Ticket" ADD COLUMN     "voucher_id" TEXT;

-- CreateTable
CREATE TABLE "Voucher" (
    "id" TEXT NOT NULL,
    "complimentary_code" TEXT NOT NULL,
    "used_at" TIMESTAMP(3),
    "used_by_invoice_id" TEXT NOT NULL,
    "special_ticket_type_id" TEXT NOT NULL,

    CONSTRAINT "Voucher_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpecialTicketType" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "percentage_discount" INTEGER,

    CONSTRAINT "SpecialTicketType_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Voucher_used_by_invoice_id_key" ON "Voucher"("used_by_invoice_id");

-- CreateIndex
CREATE UNIQUE INDEX "SpecialTicketType_slug_key" ON "SpecialTicketType"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Ticket_voucher_id_key" ON "Ticket"("voucher_id");

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_special_ticket_type_id_fkey" FOREIGN KEY ("special_ticket_type_id") REFERENCES "SpecialTicketType"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_voucher_id_fkey" FOREIGN KEY ("voucher_id") REFERENCES "Voucher"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Voucher" ADD CONSTRAINT "Voucher_used_by_invoice_id_fkey" FOREIGN KEY ("used_by_invoice_id") REFERENCES "Invoice"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Voucher" ADD CONSTRAINT "Voucher_special_ticket_type_id_fkey" FOREIGN KEY ("special_ticket_type_id") REFERENCES "SpecialTicketType"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
