import axios from "axios";
import { env } from "../config/env.js";
import { userReceivedInfo } from "../types/internalDataTypes.js";

type CreatePaymentLinkResponse = {
  url: string;
};

export async function createPaymentLink(
  userData: userReceivedInfo,
  orderNsu: string,
): Promise<CreatePaymentLinkResponse> {
  const response = await axios
    .post<CreatePaymentLinkResponse>(
      "https://api.checkout.infinitepay.io/links",
      {
        handle: env.infinitePayHandle,
        items: [
          {
            quantity: 1,
            price: userData.djId
              ? 6000
              : userData.ticketType == "masculino"
                ? 7500
                : 6000, // {{VERIFICAR}} Buscar das opções cadastradas no banco de dados ao invés de confiar no front
            description: `Ingresso Virada Grove ${userData.ticketType} - ${userData.ticketLote} ${userData.djId ? `(${userData.djId})` : ""}`, // {{VERIFICAR}} Buscar das opções cadastradas no banco de dados ao invés de confiar no front
          },
        ],
        redirect_url: "https://grove.ar4puca.com.br/obrigado",
        order_nsu: orderNsu,
        customer: {
          name: userData.userName,
          email: userData.userEmail,
          phone_number: userData.userPhone,
        },
        webhook_url: env.webhookBaseUrl + "/webhook-infinitepay",
      },
    )
    .catch(function (error) {
      throw Error(error.message);
    });

  return response.data;
}
