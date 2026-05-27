// ==============================================
// Prisma Client Singleton (MongoDB Atlas)
// ==============================================
// Prevents multiple Prisma Client instances in development
// which exhausts MongoDB Atlas connection pool limits.

import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
