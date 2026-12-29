import { betterAuth, email } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { prisma } from "./prisma.js";
import { env } from "../config/env.js";
import { admin as adminPlugin, emailOTP } from "better-auth/plugins";
import { ac, user, admin, systemUser } from "../config/permissions.js";
import { sendVerificationEmail } from "../Services/emailService.js";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  baseURL: env.apiBaseUrl,

  trustedOrigins: env.trustedOrigins,

  advanced: {
    trustedProxyHeaders: true,
  },

  emailAndPassword: {
    enabled: true,
    // requireEmailVerification: true,
  },

  // user: {
  //   additionalFields: {
  //     cpf: {
  //       type: "string",
  //       required: true,
  //       input: true,
  //       fieldName: "cpf",
  //     },
  //   },
  // },

  basePath: "/auth",

  plugins: [
    adminPlugin({
      ac,
      roles: {
        systemUser,
        user,
        admin,
      },
    }),
    emailOTP({
      async sendVerificationOTP({ email, otp, type }) {
        if (type === "email-verification") {
          sendVerificationEmail(email, otp);
        }
      },
    }),
  ],
});
