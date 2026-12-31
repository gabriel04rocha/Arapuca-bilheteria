/*
  Warnings:

  - Made the column `invoice_id` on table `Ticket` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Invoice" ADD COLUMN     "selected_ticket_type" TEXT;

-- AlterTable
ALTER TABLE "Ticket" ALTER COLUMN "invoice_id" SET NOT NULL;
