import { FastifyInstance } from "fastify";
import {
  createSpecialTicket,
  createVoucherTicket,
  getComplimentaryTypes,
  getSpecialTicketTypes,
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

  app.post("/create-vouchers", createVoucherTicket);

  app.get("/all-complimentary-types", getComplimentaryTypes);
  app.get("/all-special-ticket-types", getSpecialTicketTypes);
}

export default adminRoutes;
