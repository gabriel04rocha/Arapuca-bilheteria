import { FastifyInstance } from "fastify";
import { sendPasswordChangeEmail } from "../Controllers/emailController.js";

export async function emailRoutes(app: FastifyInstance) {
  app.get("/change-password", sendPasswordChangeEmail);
}
