/*
  Warnings:

  - You are about to drop the `ShopMetafield` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "ShopMetafield";

-- CreateTable
CREATE TABLE "AnnouncementAudit" (
    "id" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "shop" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AnnouncementAudit_pkey" PRIMARY KEY ("id")
);
