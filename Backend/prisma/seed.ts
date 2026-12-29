import crypto from "crypto";
import shortid from "shortid";
import { prisma } from "../src/lib/prisma.js";
import { auth } from "../src/lib/auth.js";

async function main() {
  const user = await auth.api.createUser({
    body: {
      name: "Gabriel Rocha",
      email: "gabriel04asr@gmail.com",
      password: "FLSPAXGabss123",
      role: "admin",
    },
  });

  const tickets = [
    {
      name: "Gabriel Rocha",
      cpf: "00000000000",
      phone: "61982403742",
      email: "gabriel.teste@example.com",
      price: 1000,
      payment_status: "PAID",
    },
    {
      name: "Lucas Teste",
      cpf: "111111111111",
      phone: "61987654321",
      email: "lucas.teste@example.com",
      price: 1000,
      payment_status: "PENDING",
    },
    {
      name: "Mariana Teste",
      cpf: "222222222222",
      phone: "61991234567",
      email: "mariana.souza@example.com",
      price: 1000,
      payment_status: "PAID",
    },
    {
      name: "Pedro Henrique",
      cpf: "333333333333",
      phone: "61999876543",
      email: "pedro.henrique@example.com",
      price: 1000,
      payment_status: "PENDING",
    },
    {
      name: "Ana Clara Teste",
      cpf: "444444444444",
      phone: "61992345678",
      email: "ana.clara@example.com",
      price: 1000,
      payment_status: "CANCELLED",
    },
    {
      name: "Rafael Teste",
      cpf: "555555555555",
      phone: "61993456789",
      email: "rafael.teste@example.com",
      price: 1000,
      payment_status: "PAID",
    },
    {
      name: "Juliana Teste",
      cpf: "666666666666",
      phone: "61994567890",
      email: "juliana.teste@example.com",
      price: 1000,
      payment_status: "PAID",
    },
    {
      name: "Matheus Teste",
      cpf: "777777777777",
      phone: "61995678901",
      email: "matheus.teste@example.com",
      price: 1000,
      payment_status: "PENDING",
    },
    {
      name: "Beatriz Ferreira",
      cpf: "888888888888",
      phone: "61996789012",
      email: "beatriz.teste@example.com",
      price: 1000,
      payment_status: "PAID",
    },
    {
      name: "João Victor Teste",
      cpf: "999999999999",
      phone: "61997890123",
      email: "joao.victor@example.com",
      price: 1000,
      payment_status: "PENDING",
    },
  ];

  for (const data of tickets) {
    const userData = await auth.api.createUser({
      body: {
        name: data.name,
        email: data.email,
        password: data.cpf,
        role: "client",
      },
    });

    const invoice = await prisma.invoice.create({
      data: {
        price: data.price,
        user_id: userData.user.id,
        order_nsu: shortid.generate(),
        customer_name: data.name,
        customer_cpf: data.cpf,
        customer_phone_number: data.phone,
        customer_email: data.email,
        payment_url: "https://testing.com.br/" + data.cpf,
        payment_status: "PAID",

        ...(data.payment_status === "PAID" && {
          invoice_slug: `invoice-${shortid.generate()}`,
          transaction_nsu: crypto.randomUUID(),
          receipt_url: `https://example.com/receipt/${shortid.generate()}`,

          ticket: {
            create: {
              confirmation_id: crypto
                .randomBytes(6)
                .toString("hex")
                .toUpperCase()
                .match(/.{1,4}/g)!
                .join("-"),
              ticket_status: "VALID",
              user_id: userData.user.id,
              customer_cpf: data.cpf,
            },
          },
        }),
      },

      include: {
        ticket: true,
      },
    });

    console.log(
      `Invoice criada: ${invoice.id} | ` +
        `${data.name} | ` +
        `Pagamento: ${data.payment_status === "PAID" ? "CONFIRMADO" : "PENDENTE"} | ` +
        `Ticket: ${invoice.ticket ? "CRIADO" : "NÃO CRIADO"}`,
    );
  }

  console.log("Seed executado com sucesso!");
}

main()
  .catch((error) => {
    console.error("Erro ao executar seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
