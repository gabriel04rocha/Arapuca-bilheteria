import fastify from "../fastify.js";
import type {
  invoiceCreationBasic,
  specialTicketCreation,
  userReceivedInfo,
} from "../types/internalDataTypes.js";
import { infinitePayCallbackData } from "../types/infinitePayTypes.js";
import { AppError } from "../errors/AppError.js";
import { DbError } from "../errors/DbError.js";
import crypto from "node:crypto";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client";

export const createInvoice = async (
  data: userReceivedInfo,
  paymentLink?: string,
  orderNsu?: string,
  userId?: string,
) => {
  try {
    await fastify.prisma.invoice.create({
      data: {
        price: data.ticketPrice, // {{VERIFICAR}} Confia no frontend. Deve pegar as informações da opção cadastrada no banco.
        user_id: userId,
        order_nsu: `${orderNsu}`,
        payment_url: `${paymentLink}`,
        customer_name: data.userName,
        customer_cpf: data.userCPF,
        customer_phone_number: data.userPhone,
        customer_email: data.userEmail.trim().toLowerCase(),
        payment_status: "PENDING",
        voucher_identifier: data.djId,
      },
    });
  } catch (error) {
    if (
      error instanceof PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError({
        name: "INVOICE_ALREADY_EXISTS",
        message: "Já existe um pedido com um dos identificadores informados.",
        statusCode: 409,
      });
    }

    throw error;
  }
};

export const confirmInvoicePayment = async (
  payloadData: infinitePayCallbackData,
) => {
  const confirmationID = crypto
    .randomBytes(4)
    .toString("hex")
    .toUpperCase()
    .match(/.{1,4}/g)!
    .join("-");

  return await fastify.prisma.$transaction(async (prisma) => {
    const invoice = await prisma.invoice.findUnique({
      where: { order_nsu: payloadData.order_nsu },
    });

    if (!invoice) {
      throw new AppError({
        name: "INVOICE_NOT_FOUND",
        statusCode: 404,
        message: "Não foi encontrada uma invoice para este pedido.",
      });
    }

    if (invoice.price !== payloadData.amount) {
      throw new AppError({
        name: "INVALID_PAYMENT_AMOUNT",
        statusCode: 400,
        message:
          "O valor de pagamento diverge do valor da invoice selecionada.",
      });
    }

    if (invoice.payment_status === "PAID") {
      const ticket = await prisma.ticket.findUnique({
        where: { invoice_id: invoice.id },
      });

      if (ticket && invoice.transaction_nsu === payloadData.transaction_nsu) {
        return {
          buyerEmail: invoice.customer_email,
          confirmationID: confirmationID,
        };
      }
    }

    const updatedInvoice = await prisma.invoice.update({
      where: { order_nsu: payloadData.order_nsu },
      data: {
        payment_status: "PAID",
        transaction_nsu: payloadData.transaction_nsu,
        invoice_slug: payloadData.invoice_slug,
        receipt_url: payloadData.receipt_url,
      },
    });

    try {
      if (!updatedInvoice.user_id) {
        throw new AppError({
          name: "INVOICE_DOES_NOT_HAVE_USER_ID",
          statusCode: 409,
          message: "O pedido não tem um usuário vinculado.",
        });
      }

      if (updatedInvoice.voucher_identifier) {
        const voucher = await prisma.voucher.findFirst({
          where: {
            used_by_invoice_id: null,
          },
        });

        await prisma.ticket.create({
          data: {
            user_id: updatedInvoice.user_id ?? undefined,
            customer_cpf: updatedInvoice.customer_cpf,
            confirmation_id: confirmationID,
            invoice_id: updatedInvoice.id,
            ticket_status: "VALID",
            voucher_id: voucher?.id,
          },
        });

        await prisma.voucher.update({
          where: {
            id: voucher?.id,
          },

          data: {
            used_by_invoice_id: updatedInvoice.id,
            internal_id: updatedInvoice.voucher_identifier,
          },
        });
      } else {
        await prisma.ticket.create({
          data: {
            user_id: updatedInvoice.user_id ?? undefined,
            customer_cpf: updatedInvoice.customer_cpf,
            confirmation_id: confirmationID,
            invoice_id: updatedInvoice.id,
            ticket_status: "VALID",
          },
        });
      }

      return {
        buyerEmail: invoice.customer_email,
        confirmationID: confirmationID,
      };
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new AppError({
          name: "TICKET_ALREADY_EXISTS",
          statusCode: 409,
          message: "Já existe um ingresso cadastrado neste CPF.",
        });
      }
      throw error;
    }
  });
};

export const getTicketsByConfirmedStatus = async () => {
  const tickets = await fastify.prisma.ticket.findMany({
    where: {
      ticket_status: "VALID",
      invoice: {
        payment_status: "PAID",
      },
    },
    select: {
      id: true,
      confirmation_id: true,
      ticket_status: true,

      invoice: {
        select: {
          customer_name: true,
          customer_cpf: true,
          customer_phone_number: true,
          customer_email: true,
        },
      },
    },
  });

  if (!tickets) {
    throw new DbError({
      name: "TICKETS_NOT_FOUND",
      statusCode: 404,
      message: "Não foram encontrados ingressos confirmados.",
    });
  }

  return tickets;
};

export const getTicketsByUserId = async (userId: string) => {
  const tickets = await fastify.prisma.ticket.findMany({
    where: {
      user_id: userId,
    },
  });

  if (!tickets) {
    throw new DbError({
      name: "TICKETS_NOT_FOUND",
      statusCode: 404,
      message:
        "Não foi encontrado nenhum ingresso para o usuário especificado.",
    });
  }

  return tickets;
};

export const getInvoiceByCPF = async (userCPF: string) => {
  const tickets = await fastify.prisma.ticket.findUnique({
    where: {
      customer_cpf: userCPF,
    },
  });
  if (tickets) {
    return tickets;
  }
};

export const getInvoiceById = async (orderNsu: string) => {
  const tickets = await fastify.prisma.invoice.findUnique({
    where: {
      order_nsu: orderNsu,
    },
  });
  if (tickets) {
    return tickets;
  }
};

export const getinvoiceByUserEmail = async (userEmail: string) => {
  const pendingInvoice = await fastify.prisma.invoice.findFirst({
    where: {
      payment_status: "PENDING",
      customer_email: userEmail,
    },
  });

  if (!pendingInvoice) {
    throw new DbError({
      name: "INVOICE_NOT_FOUND",
      statusCode: 404,
      message: "Não foi possível encontrar o pedido pelo e-mail especificado.",
    });
  }

  return pendingInvoice;
};

export const cancelPendingInvoices = async (customerEmail: string) => {
  const cancelledInvoice = await fastify.prisma.invoice.updateMany({
    where: {
      payment_status: "PENDING",
      customer_email: customerEmail,
    },
    data: {
      payment_status: "CANCELLED",
    },
  });

  // {{VERIFICAR}} Adicionar tratamento de erros para caso não sejam encontrados invoices pendentes
};

export const updateInvoice = async (userId: string, invoiceId: string) => {
  const updatedInvoice = await fastify.prisma.invoice.update({
    where: {
      id: invoiceId,
    },
    data: {
      user_id: userId,
    },
  });

  // {{VERIFICAR}} Adicionar tratamento de erros
};

export const getTicketByCPF = async (userCPF: string) => {
  const tickets = await fastify.prisma.ticket.findFirst({
    where: {
      customer_cpf: userCPF,
    },
  });
  if (tickets) {
    return tickets;
  }

  return null;
};

export const validateDbTicket = async (confirmationID: string) => {
  const ticket = await getTicketByConfirmationID(confirmationID);

  if (ticket.ticket_status === "USED") {
    throw new AppError({
      name: "TICKET_IS_ALREADY_INVALID",
      message:
        "O ingresso que contém o código de confirmação informado já está inválido.",
      statusCode: 409,
    });
  }

  await fastify.prisma.ticket.update({
    where: {
      confirmation_id: confirmationID,
    },

    data: {
      ticket_status: "USED",
    },
  });
};

export const getTicketByConfirmationID = async (confirmationID: string) => {
  const ticket = await fastify.prisma.ticket.findFirst({
    where: {
      confirmation_id: confirmationID,
    },
  });

  if (ticket) {
    return ticket;
  } else {
    throw new DbError({
      name: "TICKETS_NOT_FOUND",
      message:
        "Não há nenhum ingresso cadastrado com este código de confirmação.",
      statusCode: 404,
    });
  }
};

export const getTicketTypeBySlug = async (slug: string) => {
  const existingTicket = await fastify.prisma.specialTicketType.findFirst({
    where: {
      slug: slug,
    },
  });

  if (existingTicket) {
    return existingTicket;
  }

  return null;
};

export const createTicketType = async (
  ticketTypeData: specialTicketCreation,
) => {
  try {
    const createdTicketType = await fastify.prisma.specialTicketType.create({
      data: {
        name: ticketTypeData.name,
        slug: ticketTypeData.slug,
        description: ticketTypeData.description,
        percentage_discount: ticketTypeData.discount,
      },
    });

    return createdTicketType;
  } catch (error) {
    if (
      error instanceof PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError({
        name: "SPECIAL_TICKET_TYPE_ALREADY_EXISTS",
        message: "Já existe um tipo de ingresso com essa slug.",
        statusCode: 409,
      });
    }

    throw error;
  }
};

export const getAllSpecialTicketTypes = async () => {
  const ticketTypes = await fastify.prisma.specialTicketType.findMany();

  if (ticketTypes) {
    return ticketTypes;
  }

  return null;
};

export const getAllComplimentaryTypes = async () => {
  const complimentaryTypes = await fastify.prisma.specialTicketType.findMany({
    where: {
      percentage_discount: 100,
    },
  });

  if (complimentaryTypes) {
    return complimentaryTypes;
  }

  return null;
};

export const createVouchers = async (
  data: {
    complimentary_code: string;
    special_ticket_type_id: string;
  }[],
) => {
  const vouchers = await fastify.prisma.voucher.createMany({
    data,
    skipDuplicates: true,
  });

  return vouchers;
};

export const createComplimentaryTicket = async (
  invoiceData: invoiceCreationBasic,
  specialTicketType: any,
) => {
  return await fastify.prisma.$transaction(async (prisma) => {
    const createdInvoices = await fastify.prisma.invoice.createManyAndReturn({
      data: invoiceData,
    });

    const addedInvoiceTicketData = createdInvoices.map((data) => {
      const confirmationID = crypto
        .randomBytes(4)
        .toString("hex")
        .toUpperCase()
        .match(/.{1,4}/g)!
        .join("-");

      return {
        customer_cpf: data.customer_cpf,
        invoice_id: data.id,
        user_id: `${data.user_id}`,
        confirmation_id: confirmationID,
        voucher_id: specialTicketType.id,
      };
    });

    await fastify.prisma.ticket.createMany({
      data: addedInvoiceTicketData,
    });
  });
};
