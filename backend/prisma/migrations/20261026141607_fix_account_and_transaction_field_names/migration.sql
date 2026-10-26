/*
  Warnings:

  - You are about to drop the column `balancesCents` on the `Account` table. All the data in the column will be lost.
  - You are about to drop the column `ownershipsType` on the `Account` table. All the data in the column will be lost.
  - You are about to drop the column `cardPurchaseMethod` on the `Transaction` table. All the data in the column will be lost.
  - You are about to drop the column `localAt` on the `Transaction` table. All the data in the column will be lost.
  - You are about to drop the column `settleAt` on the `Transaction` table. All the data in the column will be lost.
  - Added the required column `balanceCents` to the `Account` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ownershipType` to the `Account` table without a default value. This is not possible if the table is not empty.
  - Added the required column `localDate` to the `Transaction` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Account" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "displayName" TEXT NOT NULL,
    "accountType" TEXT NOT NULL,
    "ownershipType" TEXT NOT NULL,
    "balanceCents" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Account" ("accountType", "createdAt", "displayName", "id", "updatedAt") SELECT "accountType", "createdAt", "displayName", "id", "updatedAt" FROM "Account";
DROP TABLE "Account";
ALTER TABLE "new_Account" RENAME TO "Account";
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
    "transactionType" TEXT,
    "cardMethod" TEXT,
    "localDate" TEXT NOT NULL,
    "settledAt" DATETIME,
    "createdAt" DATETIME NOT NULL,
    "syncedAt" DATETIME NOT NULL,
    CONSTRAINT "Transaction_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Transaction" ("accountId", "amountCents", "cashbackCents", "createdAt", "description", "foreignAmountCents", "foreignCurrency", "id", "message", "rawText", "roundUpCents", "status", "syncedAt", "transactionType", "transferAccountId", "upCategoryId", "upParentCategoryId") SELECT "accountId", "amountCents", "cashbackCents", "createdAt", "description", "foreignAmountCents", "foreignCurrency", "id", "message", "rawText", "roundUpCents", "status", "syncedAt", "transactionType", "transferAccountId", "upCategoryId", "upParentCategoryId" FROM "Transaction";
DROP TABLE "Transaction";
ALTER TABLE "new_Transaction" RENAME TO "Transaction";
CREATE INDEX "Transaction_localDate_idx" ON "Transaction"("localDate");
CREATE INDEX "Transaction_createdAt_idx" ON "Transaction"("createdAt");
CREATE INDEX "Transaction_accountId_idx" ON "Transaction"("accountId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
