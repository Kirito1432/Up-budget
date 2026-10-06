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

/**
 * 
 * @param {*} transaction 1 transaction response from Up API
 * @returns a JSON object that is mapped according to the schema
 */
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

/**
 * 
 * @param {*} account List of account that need to be put in the database
 * The function will create or update the Account table base on if the acc.id is already exist
 */

async function saveAccounts(account) {
    for (acc in account) {
        const attributes = acc.attributes;
        const data = {
            displayName: attributes.displayName,
            balanceCents: attributes.balance.valueInBaseUnit
        }

        await prisma.account.upsert({
            create: {
                id: acc.id,
                accountType: attributes.accountType,
                ownershipsType: attributes.ownershipsType,
                createdAt: new Date(attributes.createdAt), ...data
            },
            update: data,
            where: { id: acc.id }
        })
    }
}

/**
 * 
 * @param {*} categories List of categories from Up API
 * The function will create or update the Account table base on if the c.id is already exist
 */
async function saveCategories(categories) {
    for (c in categories) {
        const data = {
            name: c.attributes.name,
            parentId: c.relationships.parent.data?.id ?? null
        }
        await prisma.category.upsert({
            where: c.id,
            create: {
                id: c.id, ...data
            },
            udpate: data
        })
    }
}

