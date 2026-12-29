import { createAuthClient } from "better-auth/react";
import { adminClient, emailOTPClient } from "better-auth/client/plugins";
import { ac, user, admin, systemUser } from "../config/permissions";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  fetchOptions: {
    credentials: "include",
  },
  basePath: "/auth",
  plugins: [
    adminClient({
      ac,
      roles: {
        systemUser,
        user,
        admin,
      },
    }),
    emailOTPClient(),
    // inferAdditionalFields({
    //   user: {
    //     cpf: {
    //       type: "string",
    //     },
    //   },
    // }),
  ],
});
