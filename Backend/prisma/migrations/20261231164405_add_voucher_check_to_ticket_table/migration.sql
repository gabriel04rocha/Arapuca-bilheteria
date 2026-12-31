-- This is an empty migration.

ALTER TABLE "Ticket"
  ALTER COLUMN "invoice_id" DROP NOT NULL;

ALTER TABLE "Ticket"
  ADD CONSTRAINT "tickets_invoice_or_voucher_chk"
  CHECK (
    "invoice_id" IS NOT NULL OR "voucher_id" IS NOT NULL
  );
