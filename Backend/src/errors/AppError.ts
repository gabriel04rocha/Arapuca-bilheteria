type errorName =
  | "CPF_ALREADY_HAS_TICKET"
  | "INVOICE_ALREADY_EXISTS"
  | "TICKET_ALREADY_EXISTS"
  | "PAYMENT_INFO_IS_INVALID"
  | "INVOICE_NOT_FOUND"
  | "INVALID_PAYMENT_AMOUNT"
  | "USER_DOES_NOT_HAVE_PERMISSION"
  | "PAYMENT_LINK_CREATION_FAILED"
  | "TICKET_IS_ALREADY_INVALID"
  | "INVOICE_DOES_NOT_HAVE_USER_ID"
  | "USER_IS_NOT_AUTHENTICATED"
  | "SPECIAL_TICKET_TYPE_ALREADY_EXISTS"
  | "COMPLIMENTARY_TICKET_CODE_ALREADY_EXISTS";

export class AppError extends Error {
  name: errorName;
  statusCode: number;

  constructor({
    name,
    message,
    statusCode,
  }: {
    name: errorName;
    message: string;
    statusCode: number;
  }) {
    super(message);
    this.name = name;
    this.statusCode = statusCode;
  }
}
