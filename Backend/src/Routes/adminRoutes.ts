import { FastifyInstance } from "fastify";
import {
  createSpecialTicket,
  getComplimentaryTypes,
  sendEmail,
} from "../Controllers/adminController.js";
import sendEmailSchema from "../schemas/sendEmail.json" with { type: "json" };
import SpecialTicketCreation from "../schemas/createNewSpecialTicketType.json" with { type: "json" };

function adminRoutes(app: FastifyInstance) {
  app.addSchema(sendEmailSchema);
  app.addSchema(SpecialTicketCreation);
  app.post(
    "/send-email",
    {
      schema: {
        body: {
          $ref: "sendEmailSchema#",
        },
      },
    },
    sendEmail,
  );

  app.post(
    "/create-special-ticket",
    {
      schema: {
        body: {
          $ref: "SpecialTicketCreation#",
        },
      },
    },
    createSpecialTicket,
  );

  app.post(
    "/create-complimentary-ticket",
    {
      schema: {
        body: {
          $ref: "SpecialTicketCreation#",
        },
      },
    },
    createSpecialTicket,
  );

  app.get("/all-complimentary-types", getComplimentaryTypes);
}

export default adminRoutes;
