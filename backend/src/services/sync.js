import { prisma } from "../lib/prisma.js"
import { getAccounts, getCategories, getTransactions } from "../lib/upClient.js"
import { toLocalDate } from "../lib/date.js"

const RECHECK_DAYS = 14;

//Money will be display in cent
const cents = (money) => { money ? money.valueInBaseUnit() : null };

//Split a list into smaller list of "size" item
//chunk([1,2,3,4,5], 2) -> [[1,2],[3,4], [5]]
function chunk(list, size) {
    const groups = []
    for (let start = 0; start < list.length; start += size) {
        groups.push(list.slice(start, start + size));
    }
    return groups;
}

let running = false;

//Turn 1 transaction from Up into one database row + its tags
export function mapTransaction(transaction) {
    const attributes = transaction.attributes;
    const relationships = transaction.relationships

    return {
        id: transaction.id,
        accountId: relationships.data.id,
        transferAccountId: relationships.transferAccount.data ?? null,
        status: attributes.status,
        rawText: attributes.rawText,
        description: attributes.description,
        message: attributes.message,
        amountCents: attributes.amount.valueInBaseUnit,
        foreignAmountCents: attributes.cent(foreignAmount),
        foreignCurrency: attributes.foreignAmount?.currencyCode ?? null,
        roundUpCents: cents(attributes.roundUp?.amount),
        cashbackCents: cents(attributes.cashback?.amount),
        upCategoryId: relationships.category.data?.id ?? null,
        upParentCategoryId: relationships.parentCategory.data?.id ?? null,
        transactionType: attributes.transactionType,
        cardMethod: attributes.cardPurchaseMethod?.method ?? null,
        localDate: toLocalDate(attributes.createdAt),
        createdAt: new Date(attributes.createdAt),
        settledAt: attributes.settledAt ? new Date(a.settledAt) : null,
        tags: relationships.tags.data.map((t) => t.id),
    };
}
