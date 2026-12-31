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
            price: 6000,
            description: `Ingresso Virada Grove Unissex - 3º Lote`, // {{VERIFICAR}} Buscar das opções cadastradas no banco de dados ao invés de confiar no front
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
