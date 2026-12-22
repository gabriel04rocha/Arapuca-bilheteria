import {
  getPaymentLink,
  confirmPayment,
  returnPaymentLink,
} from "../Controllers/checkoutController.js";
import { FastifyInstance } from "fastify";
import infinitePayCallbackDataSchema from "../schemas/infinitePayCallbackData.json" with { type: "json" };
import infinitePayItemSchema from "../schemas/infinitePayItemSchema.json" with { type: "json" };
import invoiceCreationSchema from "../schemas/invoiceCreation.json" with { type: "json" };

export async function checkoutRoutes(app: FastifyInstance) {
  app.addSchema(infinitePayItemSchema);
  app.addSchema(infinitePayCallbackDataSchema);
  app.addSchema(invoiceCreationSchema);

  app.post(
    "/pagamento",
    {
      schema: {
        body: {
          $ref: "invoiceSchema#",
        },
      },
    },
    getPaymentLink,
  );

  app.post(
    "/webhook-infinitepay",
    {
      schema: {
        body: {
          $ref: "IPCallbackData#",
        },
      },
    },
    confirmPayment,
  );
}

export async function protectedCheckoutRoutes(app: FastifyInstance) {
  app.get("/pagamento-pendente", returnPaymentLink);
}
