import { Role } from "@prisma/client";

export type JwtUser = {
  sub: string;
  tenantId: string;
  phone: string;
  email?: string | null;
  roles: Role[];
};
