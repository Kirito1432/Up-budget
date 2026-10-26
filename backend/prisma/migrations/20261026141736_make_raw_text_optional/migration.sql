-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Transaction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "accountId" TEXT NOT NULL,
    "transferAccountId" TEXT,
    "status" TEXT NOT NULL,
    "rawText" TEXT,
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
INSERT INTO "new_Transaction" ("accountId", "amountCents", "cardMethod", "cashbackCents", "createdAt", "description", "foreignAmountCents", "foreignCurrency", "id", "localDate", "message", "rawText", "roundUpCents", "settledAt", "status", "syncedAt", "transactionType", "transferAccountId", "upCategoryId", "upParentCategoryId") SELECT "accountId", "amountCents", "cardMethod", "cashbackCents", "createdAt", "description", "foreignAmountCents", "foreignCurrency", "id", "localDate", "message", "rawText", "roundUpCents", "settledAt", "status", "syncedAt", "transactionType", "transferAccountId", "upCategoryId", "upParentCategoryId" FROM "Transaction";
DROP TABLE "Transaction";
ALTER TABLE "new_Transaction" RENAME TO "Transaction";
CREATE INDEX "Transaction_localDate_idx" ON "Transaction"("localDate");
CREATE INDEX "Transaction_createdAt_idx" ON "Transaction"("createdAt");
CREATE INDEX "Transaction_accountId_idx" ON "Transaction"("accountId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
