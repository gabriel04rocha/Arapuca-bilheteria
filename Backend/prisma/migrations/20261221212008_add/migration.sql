/*
  Warnings:

  - You are about to drop the column `valid` on the `Ticket` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('CANCELLED', 'VALID', 'USED', 'EXPIRED');

-- AlterTable
ALTER TABLE "Ticket" DROP COLUMN "valid",
ADD COLUMN     "ticket_status" "TicketStatus" NOT NULL DEFAULT 'VALID';
