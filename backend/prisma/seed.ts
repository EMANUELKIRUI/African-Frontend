import { PrismaClient, Role } from "@prisma/client";
import * as argon2 from "argon2";

const prisma = new PrismaClient();

async function main() {
  const tenant = await prisma.tenant.upsert({
    where: { slug: process.env.DEFAULT_TENANT_SLUG || "kenya" },
    update: {},
    create: {
      name: "Kenya Market",
      slug: "kenya",
      country: "Kenya",
      currency: "KES"
    }
  });

  const phone = process.env.SEED_ADMIN_PHONE || "+254711111111";
  const password = process.env.SEED_ADMIN_PASSWORD || "change-this-admin-password";

  await prisma.user.upsert({
    where: {
      tenantId_phone: {
        tenantId: tenant.id,
        phone
      }
    },
    update: {
      roles: [Role.ADMIN, Role.SUPER_ADMIN]
    },
    create: {
      tenantId: tenant.id,
      fullName: process.env.SEED_ADMIN_FULL_NAME || "Platform Admin",
      phone,
      email: process.env.SEED_ADMIN_EMAIL || "admin@sokolink.africa",
      passwordHash: await argon2.hash(password),
      roles: [Role.ADMIN, Role.SUPER_ADMIN]
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
