import fastify, { FastifyReply, FastifyRequest } from "fastify";
import { sendEmailToBuyer } from "../Services/emailService.js";
import {
  specialTicketCreation,
  userEmailInfo,
} from "../types/internalDataTypes.js";
import { EmailSendingError } from "../errors/EmailSendingError.js";
import {
  createVouchers,
  createTicketType,
  getAllComplimentaryTypes,
  getAllSpecialTicketTypes,
  getTicketTypeBySlug,
  createInvoice,
  createComplimentaryTicket,
} from "../Services/dbService.js";
import { AppError } from "../errors/AppError.js";
import { randomInt } from "node:crypto";

export type ticketsInfo = {
  specialTypeSelected: string;
  ticketPrice: number;
  ticketQuantity: number;
  ticketTenantsInfo: ticketTenantInfo[];
}; // {{ VERIFICAR }} Trocar export para dentro do arquivo de tipos.

type ticketTenantInfo = {
  name: string;
  phoneNumber: string;
  cpf: string;
  email: string;
  price: number;
};

export const sendEmail = async (
  request: FastifyRequest<{
    Body: userEmailInfo;
  }>,
  reply: FastifyReply,
) => {
  try {
    await sendEmailToBuyer(request.body.email, request.body.confirmationCode);
    return reply.status(200).send();
  } catch (error: EmailSendingError | any) {
    request.log.error(
      "Ocorreu um erro ao enviar o e-mail para o comprador. " + error.message,
    );

    if (error instanceof EmailSendingError) {
      return reply.status(500).send({
        name: "FAILED_TO_SEND_EMAIL",
        message:
          "Ocorreu um erro ao enviar o e-mail para o comprador solicitado",
      });
    }

    return reply.status(500).send({
      name: "INTERNAL_SERVER_ERROR",
      message: "Ocorreu um erro interno do servidor ao enviar o email.",
    });
  }
};

export const createSpecialTicket = async (
  request: FastifyRequest<{ Body: specialTicketCreation }>,
  reply: FastifyReply,
) => {
  try {
    const existingType = await getTicketTypeBySlug(request.body.slug);

    if (existingType) {
      throw new AppError({
        name: "SPECIAL_TICKET_TYPE_ALREADY_EXISTS",
        statusCode: 409,
        message: "Já existe um tipo de ingresso especial com essa slug.",
      });
    }

    const createdType = await createTicketType(request.body);

    if (createdType) {
      return reply.status(201).send({
        message: "Tipo de ingresso criado com sucesso.",
      });
    }
  } catch (error) {
    if (error instanceof AppError) {
      return reply.status(409).send({
        name: "SPECIAL_TICKET_TYPE_ALREADY_EXISTS",
        message: "Já existe um tipo de ingresso especial com essa slug.",
      });
    }

    return reply.status(500).send({
      name: "INTERNAL_SERVER_ERROR",
      message: "Erro interno do servidor.",
    });
  }
};

export const createVoucherTicket = async (
  request: FastifyRequest<{
    Body: ticketsInfo;
  }>,
  reply: FastifyReply,
) => {
  const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const codeList = [];
  function generateVoucherCode(
    prefix = "ARAP",
    blockLength = 4,
    blocks = 2,
  ): string {
    const parts: string[] = [];

    for (let b = 0; b < blocks; b++) {
      let chunk = "";
      for (let i = 0; i < blockLength; i++) {
        chunk += ALPHABET[randomInt(0, ALPHABET.length)];
      }
      parts.push(chunk);
    }

    return `${prefix.toUpperCase()}-${parts.join("-")}`;
  }

  if (request.body.ticketQuantity > 1) {
    for (let i = 0; i < request.body.ticketQuantity; i++) {
      codeList.push(generateVoucherCode());
    }
  }

  if (request.body.ticketTenantsInfo) {
    for (let i = 0; i < request.body.ticketTenantsInfo.length; i++) {
      codeList.push(generateVoucherCode());
    }
  }

  try {
    const specialTicketType = await getTicketTypeBySlug(
      request.body.specialTypeSelected,
    );

    const invoiceData = request.body.ticketTenantsInfo.map((data) => ({
      customer_name: data.name,
      customer_cpf: data.cpf,
      customer_email: data.email,
      customer_phone_number: data.phoneNumber,
      payment_status: "PAID" as const,
      price: Number(data.price),
    }));

    const createdInvoice = await createComplimentaryTicket(invoiceData);

    const ticketData = request.body.ticketTenantsInfo.map((data) => {
      customer_cpf: data.cpf;
    });

    const data = codeList.map((code) => ({
      complimentary_code: code,
      special_ticket_type_id: `${specialTicketType?.id}`,
    }));

    const generatedVouchers = await createVouchers(data);

    // const generatedTickets = await creatTicke

    return reply.status(201).send({
      message: "Cortesias criadas com sucesso.",
      vouchers: generatedVouchers,
    });
  } catch (error) {
    if (error instanceof AppError) {
      return reply.status(409).send({
        name: "COMPLIMENTARY_TICKET_CODE_ALREADY_EXISTS",
        message: "Já existe uma cortesia com o mesmo código gerado.",
      });
    }

    return reply.status(500).send({
      name: "INTERNAL_SERVER_ERROR",
      message: "Erro interno do servidor" + error,
    });
  }
};

export const getSpecialTicketTypes = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const specialTypes = await getAllSpecialTicketTypes();

    if (specialTypes) {
      return reply.status(200).send(specialTypes);
    }

    return reply.status(404).send({
      message: "Não há nenhum tipo especial cadastrado.",
    });
  } catch (error) {
    return reply.status(500).send({
      error: "INTERNAL_SERVER_ERROR",
      message: "Erro interno do servidor.",
    });
  }
};

export const getComplimentaryTypes = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const complimentaryTypes = await getAllComplimentaryTypes();

    if (complimentaryTypes) {
      return reply.status(200).send(complimentaryTypes);
    }

    return reply.status(404).send({
      message: "Não há nenhum tipo especial cadastrado como cortesia.",
    });
  } catch (error) {
    return reply.status(500).send({
      error: "INTERNAL_SERVER_ERROR",
      message: "Erro interno do servidor.",
    });
  }
};
