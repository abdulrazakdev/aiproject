import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function makePrismaClient() {
  try {
    return new PrismaClient();
  } catch {
    // During build time, PrismaClient may fail to initialize
    return null as unknown as PrismaClient;
  }
}

export const db = globalForPrisma.prisma ?? makePrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
