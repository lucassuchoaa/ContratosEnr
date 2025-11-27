/*
  Warnings:

  - You are about to drop the column `content` on the `ContractTemplate` table. All the data in the column will be lost.
  - Added the required column `fileName` to the `ContractTemplate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `filePath` to the `ContractTemplate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fileSize` to the `ContractTemplate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `mimeType` to the `ContractTemplate` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "ContractDocument" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contractId" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "generatedFilePath" TEXT NOT NULL,
    "generatedFileName" TEXT NOT NULL,
    "clicksignDocumentKey" TEXT,
    "clicksignStatus" TEXT DEFAULT 'pending',
    "clicksignUrl" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ContractDocument_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ContractDocument_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "ContractTemplate" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_ContractTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "templateType" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "variables" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdBy" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_ContractTemplate" ("createdAt", "createdBy", "description", "id", "isActive", "name", "templateType", "updatedAt", "variables", "version") SELECT "createdAt", "createdBy", "description", "id", "isActive", "name", "templateType", "updatedAt", "variables", "version" FROM "ContractTemplate";
DROP TABLE "ContractTemplate";
ALTER TABLE "new_ContractTemplate" RENAME TO "ContractTemplate";
CREATE UNIQUE INDEX "ContractTemplate_templateType_key" ON "ContractTemplate"("templateType");
CREATE INDEX "ContractTemplate_templateType_idx" ON "ContractTemplate"("templateType");
CREATE INDEX "ContractTemplate_isActive_idx" ON "ContractTemplate"("isActive");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "ContractDocument_contractId_idx" ON "ContractDocument"("contractId");

-- CreateIndex
CREATE INDEX "ContractDocument_templateId_idx" ON "ContractDocument"("templateId");
