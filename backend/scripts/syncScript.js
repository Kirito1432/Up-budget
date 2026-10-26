import {mapTransaction} from "../src/services/sync.js"
import { runSync } from "../src/services/sync.js"
import {prisma} from "../src/lib/prisma.js"

const transaction = {
  "data": {
    "type": "transactions",
    "id": "4376a98c-4b5b-4853-a60a-a4499c89f7dd",
    "attributes": {
      "status": "SETTLED",
      "rawText": "WARUNG BEBEK, UBUD INDONES",
      "description": "Warung Bebek Bengil",
      "message": null,
      "isCategorizable": true,
      "holdInfo": {
        "amount": {
          "currencyCode": "AUD",
          "value": "-107.92",
          "valueInBaseUnits": -10792
        },
        "foreignAmount": null
      },
      "roundUp": {
        "amount": {
          "currencyCode": "AUD",
          "value": "-0.08",
          "valueInBaseUnits": -8
        },
        "boostPortion": null
      },
      "cashback": null,
      "amount": {
        "currencyCode": "AUD",
        "value": "-107.92",
        "valueInBaseUnits": -10792
      },
      "foreignAmount": {
        "currencyCode": "IDR",
        "value": "-1053698.77",
        "valueInBaseUnits": -105369877
      },
      "cardPurchaseMethod": {
        "method": "CARD_ON_FILE",
        "cardNumberSuffix": "0001"
      },
      "settledAt": "2024-09-17T04:00:00+10:00",
      "createdAt": "2024-09-17T04:00:00+10:00",
      "transactionType": null,
      "note": null,
      "performingCustomer": {
        "displayName": "Bobby"
      },
      "deepLinkURL": "up://transaction/VHJhbnNhY3Rpb24tNDY="
    },
    "relationships": {
      "account": {
        "data": {
          "type": "accounts",
          "id": "05d44dbd-6a01-4a4d-a7f4-3190f19b9ece"
        },
        "links": {
          "related": "https://api.up.com.au/api/v1/accounts/05d44dbd-6a01-4a4d-a7f4-3190f19b9ece"
        }
      },
      "transferAccount": {
        "data": null
      },
      "category": {
        "data": null,
        "links": {
          "self": "https://api.up.com.au/api/v1/transactions/4376a98c-4b5b-4853-a60a-a4499c89f7dd/relationships/category"
        }
      },
      "parentCategory": {
        "data": null
      },
      "tags": {
        "data": [],
        "links": {
          "self": "https://api.up.com.au/api/v1/transactions/4376a98c-4b5b-4853-a60a-a4499c89f7dd/relationships/tags"
        }
      },
      "attachment": {
        "data": null
      }
    },
    "links": {
      "self": "https://api.up.com.au/api/v1/transactions/4376a98c-4b5b-4853-a60a-a4499c89f7dd"
    }
  }
}

//console.log(mapTransaction(transaction.data))


const started = Date.now();
try{
  const result = await runSync({full: process.argv.includes("--full")});
  console.log(result, `in ${((Date.now() - started) / 1000).toFixed(1)}s`)
} finally { 
  console.log("Disconnecting prisma")
  await prisma.$disconnect()
}


