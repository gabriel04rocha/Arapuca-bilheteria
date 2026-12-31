export type userReceivedInfo = {
  userName: string;
  userEmail: string;
  userCPF: string;
  userPhone: string;
  ticketType: string;
  ticketLote: string;
  ticketPrice: number;
  djId: string;
};

export type userSignupInfo = {
  id: string;
  confirmationId: string;
  valid: boolean;
  invoice: {
    customerName: string;
    customerCPF: string;
    customerPhoneNumber: string;
    customerEmail: string;
  };
};

export type invoiceCreationBasic = {
  customer_name: string;
  customer_cpf: string;
  customer_email: string;
  customer_phone_number: string;
  user_id: string;
  payment_status:
    | "PENDING"
    | "CANCELLED"
    | "PAID"
    | "FAILED"
    | "EXPIRED"
    | "REFUNDED";
  price: number;
}[];

export type userEmailInfo = {
  email: string;
  confirmationCode: string;
};

export type confirmationIdPayload = {
  confirmationID: string;
};

export type specialTicketCreation = {
  name: string;
  slug: string;
  description: string;
  discount: number;
};
