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
