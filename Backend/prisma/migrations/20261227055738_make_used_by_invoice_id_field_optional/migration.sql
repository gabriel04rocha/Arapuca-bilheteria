-- DropForeignKey
ALTER TABLE "Voucher" DROP CONSTRAINT "Voucher_used_by_invoice_id_fkey";

-- AlterTable
ALTER TABLE "Voucher" ALTER COLUMN "used_by_invoice_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Voucher" ADD CONSTRAINT "Voucher_used_by_invoice_id_fkey" FOREIGN KEY ("used_by_invoice_id") REFERENCES "Invoice"("id") ON DELETE SET NULL ON UPDATE CASCADE;
