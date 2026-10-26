/*
  Warnings:

  - You are about to drop the `SyncAt` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "SyncAt";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "SyncState" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "lastSyncedAt" DATETIME,
    "lastFullSyncAt" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'never',
    "error" TEXT
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Transaction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "accountId" TEXT NOT NULL,
    "transferAccountId" TEXT,
    "status" TEXT NOT NULL,
    "rawText" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "message" TEXT,
    "amountCents" INTEGER NOT NULL,
    "foreignAmountCents" INTEGER,
    "foreignCurrency" TEXT,
    "roundUpCents" INTEGER,
    "cashbackCents" INTEGER,
    "upCategoryId" TEXT,
    "upParentCategoryId" TEXT,
    "transactionType" TEXT NOT NULL,
    "cardPurchaseMethod" TEXT,
    "localAt" TEXT NOT NULL,
    "settleAt" DATETIME,
    "createdAt" DATETIME NOT NULL,
    "syncedAt" DATETIME NOT NULL,
    CONSTRAINT "Transaction_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Transaction" ("accountId", "amountCents", "cardPurchaseMethod", "cashbackCents", "createdAt", "description", "foreignAmountCents", "foreignCurrency", "id", "localAt", "message", "rawText", "roundUpCents", "settleAt", "status", "syncedAt", "transactionType", "transferAccountId", "upCategoryId", "upParentCategoryId") SELECT "accountId", "amountCents", "cardPurchaseMethod", "cashbackCents", "createdAt", "description", "foreignAmountCents", "foreignCurrency", "id", "localAt", "message", "rawText", "roundUpCents", "settleAt", "status", "syncedAt", "transactionType", "transferAccountId", "upCategoryId", "upParentCategoryId" FROM "Transaction";
DROP TABLE "Transaction";
ALTER TABLE "new_Transaction" RENAME TO "Transaction";
CREATE INDEX "Transaction_localAt_idx" ON "Transaction"("localAt");
CREATE INDEX "Transaction_createdAt_idx" ON "Transaction"("createdAt");
CREATE INDEX "Transaction_accountId_idx" ON "Transaction"("accountId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
