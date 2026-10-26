import { prisma } from "../lib/prisma.js"
import { getAccounts, getCategories, getTransactions } from "../lib/upClient.js"
import { toLocalDate } from "../lib/date.js"

//-------------VARIABLES------------//
const RECHECK_DAYS = 14;

//transaction save per database
const BATCH_SIZE = 200;

//Primsa defaul is only 5s which is too short for a big sync
const BATCH_TIMEOUT_MS = 30000

const SYNC_STATE_ID = 1;
const ONE_DAY_MS = 24 * 60 * 60 * 1000

let running = false;


//-------------------HELPER--------------//

//Money will be display in cent
const cents = (money) => (money ? money.valueInBaseUnits : null );

//Split a list into smaller list of "size" item
//chunk([1,2,3,4,5], 2) -> [[1,2],[3,4], [5]]
function chunk(list, size) {
    const groups = []
    for (let start = 0; start < list.length; start += size) {
        groups.push(list.slice(start, start + size));
    }
    return groups;
}


//----------------ACCOUNT--------------------//
/**
 * 
 * @param {*} account List of account that need to be put in the database
 * The function will create or update the Account table base on if the acc.id is already exist
 */

async function saveAccounts(account) {
    for (const acc of account) {
        const attributes = acc.attributes;
        const data = {
            displayName: attributes.displayName,
            balanceCents: attributes.balance.valueInBaseUnits
        }

        await prisma.account.upsert({
            create: {
                id: acc.id,
                accountType: attributes.accountType,
                ownershipType: attributes.ownershipType,
                createdAt: new Date(attributes.createdAt), ...data
            },
            update: data,
            where: { id: acc.id }
        })
    }
}


//---------------CATEGORIES-----------------//
/**
 * 
 * @param {*} categories List of categories from Up API
 * The function will create or update the Account table base on if the c.id is already exist
 */
async function saveCategories(categories) {
    for (const c of categories) {
        const data = {
            name: c.attributes.name,
            parentId: c.relationships.parent.data?.id ?? null
        }
        await prisma.category.upsert({
            where: {id: c.id},
            create: {
                id: c.id, ...data
            },
            update: data
        })
    }
}

//----------------TRANSACTION--------------------//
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
        accountId: relationships.account.data.id,
        transferAccountId: relationships.transferAccount.data?.id ?? null,
        status: attributes.status,
        rawText: attributes.rawText,
        description: attributes.description,
        message: attributes.message,
        amountCents: attributes.amount.valueInBaseUnits,
        foreignAmountCents: cents(attributes.foreignAmount),
        foreignCurrency: attributes.foreignAmount?.currencyCode ?? null,
        roundUpCents: cents(attributes.roundUp?.amount) ?? null,
        cashbackCents: cents(attributes.cashback?.amount),
        upCategoryId: relationships.category.data?.id ?? null,
        upParentCategoryId: relationships.parentCategory.data?.id ?? null,
        transactionType: attributes.transactionType,
        cardMethod: attributes.cardPurchaseMethod?.method ?? null,
        localDate: toLocalDate(attributes.createdAt),
        createdAt: new Date(attributes.createdAt),
        settledAt: attributes.settledAt ? new Date(attributes.settledAt) : null,
        tags: relationships.tags.data.map((t) => t.id)
    };
}

async function saveOneTransaction(db, upTransation, syncedAt) {
    //Spit Id and tags, everything left is a column in the transaction table
    const { id, tags, ...columns } = mapTransaction(upTransation)

    //Doing the insertion or update of the transation here
    await db.transaction.upsert({
        where: { id: id },
        create: { id: id, ...columns, syncedAt: syncedAt },
        update: { ...columns, syncedAt: syncedAt },
    });


    //Remove the old tag and add the current one in
    await db.transactionTag.deleteMany({ where: { transactionId: id } });

    if (tags.length > 0) {
        const tagsRow = tags.map((tag) => ({ transactionId: id, tag: tag }))
        await db.transactionTag.createMany({ data: tagsRow })
    }
}

/**
 * 
 * @param {} transactions list of transactions from Up API 
 * @returns length of the transaction list
 */
export async function saveTransactions(transactions) {
    //Save every transaction from Up api 200 at a time
    //Each batch runs inside one database transaction and the whole batch is rollback if anything fail

    const syncedAt = new Date()
    const batches = chunk(transactions, BATCH_SIZE);

    for (const batch of batches) {
        await prisma.$transaction(async (db) => {
            for (const upTransaction of batch) {
                await saveOneTransaction(db, upTransaction, syncedAt)
            }
        }, { timeout: BATCH_TIMEOUT_MS })
    }
    return transactions.length;
}

//Remove a pending transaction since it can be dissapear from Up
//If the database still have the transaction that UP no longer return then delete it form database
async function removeDeletedHeld(fetched, since){
    const fetchedIds = new Set(fetched.map((t) => t.id));

    //Only check the same data range we jsut fetch from Up
    const where = {status : "HELD"};
    if(since){
        where.createdAt = {gte: new Date(since)}
    }

    //Localheld will search the database where the status id HELD
    const localHeld = await prisma.transaction.findMany({where: where, select: {id: true}});

    //goneId will hold the transaction that are not returned from Up
    const goneIds = [];
    for(const row of localHeld){
        if(!fetchedIds.has(row.id)){
            goneIds.push(row.id);
        }
    }

    if(goneIds.length > 0){
        await prisma.transaction.deleteMany({where : {id : {in : goneIds}}});
    }

    return goneIds.length
}


//----------------SYNC---------------//

//Update a single synceState row
function setSyncState(data){
    return prisma.syncState.update({where : {id: SYNC_STATE_ID}, data: data })
}

export async function runSync({full = false} = {}) {
    //Check if the sync is running or not
    if(running){
        throw new Error("A sync is already running");   
    }

    //If not then change running variable = true
    running = true;
    
    //Get sync-state row
    const state = await prisma.syncState.upsert({
        where: {id: SYNC_STATE_ID},
        create: {id : SYNC_STATE_ID},
        update: {}
    })

    const neverSyncBefore = !state.lastSyncedAt;
    const isFull = full || neverSyncBefore;
    const startedAt = new Date();
    await setSyncState({status: "running", error : null})


    //Start the sync:
    try {

        //1. Fetching accounts and categories and save to database
        const [accounts, categories] = await Promise.all([getAccounts(), getCategories()]);
        await saveAccounts(accounts);
        await saveCategories(categories);


        //2. Transactions
        
        //Let since be undefined for the first sync
        let since;
        if(!isFull){
            //Last sync time - 14 days in milisecond unit
            const sinceMs = state.lastSyncedAt.getTime() - RECHECK_DAYS * ONE_DAY_MS;
            since = new Date(sinceMs).toISOString();
        }

        const transactions = await getTransactions({since: since});
        const saved = await saveTransactions(transactions);
        const removed = await removeDeletedHeld(transactions, since)

        //3. Record the synce
        const result = {status: "ok", lastSyncedAt: startedAt}
        if(isFull){
            result.lastFullSyncAt = startedAt;
        }

        await setSyncState(result)

        return { 
            mode : isFull ? "full" : "incremental",
            accounts: accounts.length,
            saved: saved,
            removed: removed
        };
    } catch(err) {
        //Save the error and set synce state to error
        await setSyncState({status: "error", error: err.message});
        throw err;
    } finally {
        //Unlock the running variable despite the outcome of the sync
        running = false;
    }

}

