import { FastifyInstance } from "fastify";
import {
  getDbTicketsByPaymentStatus,
  getUserTickets,
  validateTicket,
} from "../Controllers/dbController.js";
import confirmationID from "../schemas/confirmationIdSchema.json" with { type: "json" };

const dbRoutes = (app: FastifyInstance) => {
  app.addSchema(confirmationID);

  app.get("/confirmed-guests", getDbTicketsByPaymentStatus);

  app.get("/user-tickets", getUserTickets);

  app.post(
    "/validate-ticket",
    {
      schema: {
        body: {
          $ref: "confirmationIdSchema#",
        },
      },
    },
    validateTicket,
  );
};

export default dbRoutes;
