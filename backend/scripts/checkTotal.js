import { addMonths, currentMonth } from "../src/lib/date"
import {prisma} from "../src/lib/prisma"

//Check every accounts's balance if it's equal to the sum of its transaction
const accounts = await prisma.account.findMany();
const sums = await prisma.transaction.groupBy({by: ["accountId"], _sum: {amountCents: true}});
console.table(accounts.map((a) => ({
  account: a.displayName,
  upBalance: a.balanceCents / 100,
  sumOfTransactions: (sums.find((s) => s.accountId === a.id)?._sum.amountCents ?? 0) / 100,
})));

//Check money in and out for a month, excluding transfer between savers
const month = process.argv[2] ?? addMonths(currentMonth(), -1);
const rows = await prisma.transaction.findMany({
    where: {localDate : {startsWith: month} , transferAccountId: null},
    select: {amountCents : true}
})

const out = rows.filter((r) => r.amountCents < 0).reduce((s, r) => s - r.amountCents, 0);
const inn = rows.filter((r) => r.amountCents > 0).reduce((s, r) => s + r.amountCents, 0);
console.log(`${month}: money out $${(out / 100).toFixed(2)}, money in $${(inn / 100).toFixed(2)}`);

await prisma.$disconnect();