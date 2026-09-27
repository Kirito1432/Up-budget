-- CreateTable
CREATE TABLE "Account" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "displayName" TEXT NOT NULL,
    "accountType" TEXT NOT NULL,
    "ownershipsType" TEXT NOT NULL,
    "balancesCents" INTEGER NOT NULL
);
