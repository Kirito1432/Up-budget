import { prisma } from "../src/lib/prisma.js";

console.log("Transaction in DB:", await prisma.transaction.count())