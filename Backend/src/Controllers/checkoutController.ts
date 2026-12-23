import {
  cancelPendingInvoices,
  confirmInvoicePayment,
  createInvoice,
  getinvoiceByUserEmail,
  getTicketByCPF,
  updateInvoice,
} from "../Services/dbService.js";
import { createPaymentLink } from "../Services/infinitePayService.js";
import type { userReceivedInfo } from "../types/internalDataTypes.js";
import type { infinitePayCallbackData } from "../types/infinitePayTypes.js";
import crypto from "crypto";
import { AppError } from "../errors/AppError.js";
import { FastifyReply, FastifyRequest } from "fastify";
import { sendEmailToBuyer } from "../Services/emailService.js";
import { EmailSendingError } from "../errors/EmailSendingError.js";
import { auth } from "../lib/auth.js";
import { fromNodeHeaders } from "better-auth/node";
import { DbError } from "../errors/DbError.js";

export const getPaymentLink = async (
  request: FastifyRequest<{
    Body: userReceivedInfo;
  }>,
  reply: FastifyReply,
) => {
  try {
    let userId;
    const existingTicket = await getTicketByCPF(request.body.userCPF);

    if (existingTicket) {
      throw new AppError({
        name: "CPF_ALREADY_HAS_TICKET",
        message: "Já existe um ingresso cadastrado neste CPF.",
        statusCode: 409,
      });
    }

    const userSession = await auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
    });

    if (userSession?.user) {
      userId = userSession.user.id;
    }

    const orderNsu = crypto.randomUUID();
    const paymentLink = await createPaymentLink(request.body, orderNsu);

    // {{VERIFICAR}} CRÍTICO (Baixa prioridade) - Um atacante pode cancelar todos os invoices pendentes de um usuário enviando um pedido com seu e-mail.

    await cancelPendingInvoices(request.body.userEmail);

    // {{VERIFICAR}} Implementar job para invalidar invoices automaticamente

    if (paymentLink.url.startsWith("https://")) {
      await createInvoice(request.body, orderNsu, paymentLink.url, userId);

      request.log.info(
        {
          order_nsu: orderNsu,
        },
        "Link de pagamento criado com sucesso.",
      );

      if (userSession?.user) {
        return reply.status(200).send(paymentLink);
      }

      return reply.status(200);
    } else {
      request.log.error("Falha ao criar o link de pagamento.");

      throw new AppError({
        name: "PAYMENT_LINK_CREATION_FAILED",
        statusCode: 500,
        message: "Falha ao criar o link de pagamento.",
      });
    }
  } catch (error: AppError | Error | any) {
    if (error instanceof AppError && error.statusCode === 409) {
      return reply.status(409).send({
        error: "CPF_ALREADY_HAS_TICKET",
        message: "Já existe um ingresso cadastrado neste CPF.",
      });
    }
    if (error instanceof AppError && error.statusCode === 500) {
      request.log.error(
        { error: error.name, message: error.message },
        "Falha ao criar o link de pagamento.",
      );
      return reply.status(500).send({
        name: "PAYMENT_LINK_CREATION_FAILED",
        message: "Falha ao criar o link de pagamento.",
      });
    }
    request.log.error(
      { error: error.name, message: error.message },
      "Erro interno do servidor:",
    );
    return reply.status(500).send({
      name: "INTERNAL_SERVER_ERROR",
      message: "Erro interno do servidor.",
    });
  }
};

export const returnPaymentLink = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const userSession = await auth.api.getSession({
    headers: fromNodeHeaders(request.headers),
  });

  try {
    if (!userSession?.user) {
      throw new AppError({
        name: "USER_IS_NOT_AUTHENTICATED",
        statusCode: 401,
        message: "O usuário deve estar logado para usar este recurso.",
      });
    }

    const userEmail = userSession?.user.email;

    const pendingInvoice = await getinvoiceByUserEmail(
      userEmail.trim().toLowerCase(),
    );

    await updateInvoice(userSession.user.id, pendingInvoice.id);

    reply.code(200).send({ paymentLink: pendingInvoice.payment_url });
  } catch (error) {
    if (error instanceof AppError) {
      request.log.error(
        "O usuário deverá estar logado para usar este recurso.",
      );
      return reply.code(401).send({
        name: error.name,
        message: error.message,
      });
    }

    if (error instanceof DbError) {
      request.log.error(
        "Não foi encontrado nenhum pedido para o usuário especificado.",
      );
      return reply.code(404).send({
        name: error.name,
        message: error.message,
      });
    }

    request.log.error(
      "Houve um erro interno do servidor ao retornar o link de pagamento.",
    );
    return reply.code(500).send({
      name: "INTERNAL_SERVER_ERROR",
      message: "Houve um erro interno do servidor.",
    });
  }
};

export const confirmPayment = async (
  request: FastifyRequest<{ Body: infinitePayCallbackData }>,
  reply: FastifyReply,
) => {
  try {
    const ticketInfo = await confirmInvoicePayment(request.body);
    await sendEmailToBuyer(ticketInfo.buyerEmail, ticketInfo.confirmationID);
    request.log.info(
      {
        order_nsu: request.body.order_nsu,
      },
      "Pagamento confirmado com sucesso para o pedido:",
    );
    return reply.status(200).send();
  } catch (error) {
    if (error instanceof AppError) {
      if (error.name === "TICKET_ALREADY_EXISTS") {
        request.log.error(
          `Já existe um ingresso com esse identificador no banco de dados.`,
        );
        return reply.status(200).send();
      }
      request.log.error(
        `Falha ao confirmar o pagamento para o pedido: ${error.name}`,
      );
      return reply.status(400).send();
    }

    if (error instanceof EmailSendingError) {
      request.log.error("Houve erro ao enviar o e-mail para o comprador.");
      return reply.status(500).send({
        error: "INTERNAL_SERVER_ERROR",
        message: "Erro interno do servidor.",
      });
    }

    request.log.error(
      {
        order_nsu: request.body.order_nsu,
      },
      "Erro interno do servidor ao confirmar o pagamento para o pedido:",
    );
    return reply.status(500).send();
  }
};

export async function getDbTicketById(userCPF: string) {
  const ticket = await getTicketByCPF(userCPF);
  return ticket;
}
