import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements, adminAc } from "better-auth/plugins/admin/access";

export const statement = {
  ...defaultStatements,
  project: [
    "read_guests",
    "set-password",
    "set-email",
    "send_email",
    "read_tickets",
  ],
} as const;

export const ac = createAccessControl(statement);

export const systemUser = ac.newRole({
  project: ["read_guests"],
});

export const user = ac.newRole({
  project: ["read_tickets"],
});

export const admin = ac.newRole({
  project: ["read_guests", "send_email"],
  ...adminAc.statements,
});
