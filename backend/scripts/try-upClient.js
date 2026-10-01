import "dotenv/config";
import { ping, getAccounts, getTransactions } from "../src/lib/upClient.js";

console.log(await ping());

const accounts = await getAccounts();
for (const a of accounts) {
  console.log(a.attributes.displayName, a.attributes.accountType, a.attributes.balance.value);
}

const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
const txs = await getTransactions({ since });
console.log(txs.length, "transactions in the last 30 days");
console.log(JSON.stringify(txs[0], null, 2)); // study one full transaction