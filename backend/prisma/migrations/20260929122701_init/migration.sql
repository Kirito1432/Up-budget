/*
  Warnings:

  - Added the required column `createdAt` to the `Account` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Account` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "parentId" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Transaction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "accountId" TEXT NOT NULL,
    "transferAccountId" TEXT,
    "status" TEXT NOT NULL,
    "rawText" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "foreignAmountCents" INTEGER NOT NULL,
    "foreignCurrency" INTEGER NOT NULL,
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

-- CreateTable
CREATE TABLE "TransactionTag" (
    "transactionId" TEXT NOT NULL,
    "tag" TEXT NOT NULL,

    PRIMARY KEY ("transactionId", "tag"),
    CONSTRAINT "TransactionTag_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "Transaction" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CategoryOverride" (
    "transactionId" TEXT NOT NULL PRIMARY KEY,
    "categoryId" TEXT NOT NULL,
    "syncedToUp" BOOLEAN NOT NULL DEFAULT false,
    "updatedAat" DATETIME NOT NULL,
    CONSTRAINT "CategoryOverride_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "Transaction" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MerchantRule" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "matchText" TEXT NOT NULL,
    "matchField" TEXT NOT NULL DEFAULT 'description',
    "setCategoryId" TEXT,
    "markAsIncome" BOOLEAN NOT NULL DEFAULT false,
    "priority" INTEGER NOT NULL DEFAULT 100,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Budget" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "categoryId" TEXT,
    "tag" TEXT,
    "monthlyLimitCents" INTEGER NOT NULL,
    "startMonth" TEXT NOT NULL,
    "rollover" BOOLEAN NOT NULL DEFAULT false
);

-- CreateTable
CREATE TABLE "SyncAt" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "lastSyncedAt" DATETIME NOT NULL,
    "lastFullSyncAt" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'never',
    "error" TEXT
);

-- CreateTable
CREATE TABLE "AlertSent" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "sentAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Account" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "displayName" TEXT NOT NULL,
    "accountType" TEXT NOT NULL,
    "ownershipsType" TEXT NOT NULL,
    "balancesCents" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Account" ("accountType", "balancesCents", "displayName", "id", "ownershipsType") SELECT "accountType", "balancesCents", "displayName", "id", "ownershipsType" FROM "Account";
DROP TABLE "Account";
ALTER TABLE "new_Account" RENAME TO "Account";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "Transaction_localAt_idx" ON "Transaction"("localAt");

-- CreateIndex
CREATE INDEX "Transaction_createdAt_idx" ON "Transaction"("createdAt");

-- CreateIndex
CREATE INDEX "Transaction_accountId_idx" ON "Transaction"("accountId");
