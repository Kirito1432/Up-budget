/*
  Warnings:

  - You are about to drop the column `updatedAat` on the `CategoryOverride` table. All the data in the column will be lost.
  - Added the required column `updatedAt` to the `CategoryOverride` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Category" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "parentId" TEXT
);
INSERT INTO "new_Category" ("id", "name", "parentId") SELECT "id", "name", "parentId" FROM "Category";
DROP TABLE "Category";
ALTER TABLE "new_Category" RENAME TO "Category";
CREATE TABLE "new_CategoryOverride" (
    "transactionId" TEXT NOT NULL PRIMARY KEY,
    "categoryId" TEXT NOT NULL,
    "syncedToUp" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "CategoryOverride_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "Transaction" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_CategoryOverride" ("categoryId", "syncedToUp", "transactionId") SELECT "categoryId", "syncedToUp", "transactionId" FROM "CategoryOverride";
DROP TABLE "CategoryOverride";
ALTER TABLE "new_CategoryOverride" RENAME TO "CategoryOverride";
CREATE TABLE "new_SyncAt" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "lastSyncedAt" DATETIME,
    "lastFullSyncAt" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'never',
    "error" TEXT
);
INSERT INTO "new_SyncAt" ("error", "id", "lastFullSyncAt", "lastSyncedAt", "status") SELECT "error", "id", "lastFullSyncAt", "lastSyncedAt", "status" FROM "SyncAt";
DROP TABLE "SyncAt";
ALTER TABLE "new_SyncAt" RENAME TO "SyncAt";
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
    "cashbackCents" INTEGER NOT NULL,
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
