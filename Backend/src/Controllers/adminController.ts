import fastify, { FastifyReply, FastifyRequest } from "fastify";
import { sendEmailToBuyer } from "../Services/emailService.js";
import {
  specialTicketCreation,
  userEmailInfo,
} from "../types/internalDataTypes.js";
import { EmailSendingError } from "../errors/EmailSendingError.js";
import {
  createComplimentary,
  createTicketType,
  getAllComplimentaryTypes,
  getTicketTypeBySlug,
} from "../Services/dbService.js";
import { AppError } from "../errors/AppError.js";
import { randomInt } from "node:crypto";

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

export const createComplimentaryTicket = async (
  request: FastifyRequest<{ Body: { specialTicketTypeSlug: string } }>,
  reply: FastifyReply,
) => {
  const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sem 0, O, 1, I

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

  try {
    const specialTicketType = await getTicketTypeBySlug(
      request.body.specialTicketTypeSlug,
    );

    const generatedComplimentaryTicket = await createComplimentary(
      generateVoucherCode(),
      `${specialTicketType?.id}`,
    );

    return reply.status(201).send({
      message: "Cortesia criada com sucesso.",
      code: generatedComplimentaryTicket?.complimentary_code,
    });
  } catch (error) {
    if (error instanceof AppError) {
      return reply.status(409).send({
        name: "COMPLIMENTARY_TICKET_CODE_ALREADY_EXISTS",
        message: "Já existe uma cortesia com o mesmo código gerado.",
      });
    }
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
