/*
  Warnings:

  - You are about to drop the column `createdAt` on the `Invoice` table. All the data in the column will be lost.
  - You are about to drop the column `customerCPF` on the `Invoice` table. All the data in the column will be lost.
  - You are about to drop the column `customerEmail` on the `Invoice` table. All the data in the column will be lost.
  - You are about to drop the column `customerName` on the `Invoice` table. All the data in the column will be lost.
  - You are about to drop the column `customerPhoneNumber` on the `Invoice` table. All the data in the column will be lost.
  - You are about to drop the column `invoiceSlug` on the `Invoice` table. All the data in the column will be lost.
  - You are about to drop the column `orderNsu` on the `Invoice` table. All the data in the column will be lost.
  - You are about to drop the column `paymentConfirmed` on the `Invoice` table. All the data in the column will be lost.
  - You are about to drop the column `receiptUrl` on the `Invoice` table. All the data in the column will be lost.
  - You are about to drop the column `transactionNsu` on the `Invoice` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Invoice` table. All the data in the column will be lost.
  - You are about to drop the column `confirmationId` on the `Ticket` table. All the data in the column will be lost.
  - You are about to drop the column `customerCPF` on the `Ticket` table. All the data in the column will be lost.
  - You are about to drop the column `invoiceId` on the `Ticket` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[order_nsu]` on the table `Invoice` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[invoice_slug]` on the table `Invoice` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[transaction_nsu]` on the table `Invoice` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[user_id]` on the table `Ticket` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[confirmation_id]` on the table `Ticket` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[customer_cpf]` on the table `Ticket` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[invoice_id]` on the table `Ticket` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `customer_cpf` to the `Invoice` table without a default value. This is not possible if the table is not empty.
  - Added the required column `customer_email` to the `Invoice` table without a default value. This is not possible if the table is not empty.
  - Added the required column `customer_name` to the `Invoice` table without a default value. This is not possible if the table is not empty.
  - Added the required column `customer_phone_number` to the `Invoice` table without a default value. This is not possible if the table is not empty.
  - Added the required column `order_nsu` to the `Invoice` table without a default value. This is not possible if the table is not empty.
  - Added the required column `payment_confirmed` to the `Invoice` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `Invoice` table without a default value. This is not possible if the table is not empty.
  - Added the required column `user_id` to the `Invoice` table without a default value. This is not possible if the table is not empty.
  - Added the required column `confirmation_id` to the `Ticket` table without a default value. This is not possible if the table is not empty.
  - Added the required column `customer_cpf` to the `Ticket` table without a default value. This is not possible if the table is not empty.
  - Added the required column `invoice_id` to the `Ticket` table without a default value. This is not possible if the table is not empty.
  - Added the required column `user_id` to the `Ticket` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Ticket" DROP CONSTRAINT "Ticket_invoiceId_fkey";

-- DropIndex
DROP INDEX "Invoice_invoiceSlug_key";

-- DropIndex
DROP INDEX "Invoice_orderNsu_key";

-- DropIndex
DROP INDEX "Invoice_transactionNsu_key";

-- DropIndex
DROP INDEX "Ticket_confirmationId_key";

-- DropIndex
DROP INDEX "Ticket_customerCPF_key";

-- DropIndex
DROP INDEX "Ticket_invoiceId_key";

-- AlterTable
ALTER TABLE "Invoice" DROP COLUMN "createdAt",
DROP COLUMN "customerCPF",
DROP COLUMN "customerEmail",
DROP COLUMN "customerName",
DROP COLUMN "customerPhoneNumber",
DROP COLUMN "invoiceSlug",
DROP COLUMN "orderNsu",
DROP COLUMN "paymentConfirmed",
DROP COLUMN "receiptUrl",
DROP COLUMN "transactionNsu",
DROP COLUMN "updatedAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "customer_cpf" TEXT NOT NULL,
ADD COLUMN     "customer_email" TEXT NOT NULL,
ADD COLUMN     "customer_name" TEXT NOT NULL,
ADD COLUMN     "customer_phone_number" TEXT NOT NULL,
ADD COLUMN     "invoice_slug" TEXT,
ADD COLUMN     "order_nsu" TEXT NOT NULL,
ADD COLUMN     "payment_confirmed" BOOLEAN NOT NULL,
ADD COLUMN     "receipt_url" TEXT,
ADD COLUMN     "transaction_nsu" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "user_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Ticket" DROP COLUMN "confirmationId",
DROP COLUMN "customerCPF",
DROP COLUMN "invoiceId",
ADD COLUMN     "confirmation_id" TEXT NOT NULL,
ADD COLUMN     "customer_cpf" TEXT NOT NULL,
ADD COLUMN     "invoice_id" TEXT NOT NULL,
ADD COLUMN     "user_id" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Invoice_order_nsu_key" ON "Invoice"("order_nsu");

-- CreateIndex
CREATE UNIQUE INDEX "Invoice_invoice_slug_key" ON "Invoice"("invoice_slug");

-- CreateIndex
CREATE UNIQUE INDEX "Invoice_transaction_nsu_key" ON "Invoice"("transaction_nsu");

-- CreateIndex
CREATE UNIQUE INDEX "Ticket_user_id_key" ON "Ticket"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "Ticket_confirmation_id_key" ON "Ticket"("confirmation_id");

-- CreateIndex
CREATE UNIQUE INDEX "Ticket_customer_cpf_key" ON "Ticket"("customer_cpf");

-- CreateIndex
CREATE UNIQUE INDEX "Ticket_invoice_id_key" ON "Ticket"("invoice_id");

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "Invoice"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
