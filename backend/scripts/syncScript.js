import {mapTransaction} from "../src/services/sync.js"
import { runSync } from "../src/services/sync.js"
import {prisma} from "../src/lib/prisma.js"

const started = Date.now();
try{
  const result = await runSync({full: process.argv.includes("--full")});
  console.log(result, `in ${((Date.now() - started) / 1000).toFixed(1)}s`)
} finally { 
  console.log("Disconnecting prisma")
  await prisma.$disconnect()
}


