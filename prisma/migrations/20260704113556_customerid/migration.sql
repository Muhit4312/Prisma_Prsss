/*
  Warnings:

  - A unique constraint covering the columns `[stripeCustomerId]` on the table `Subscripiton` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `stripeCustomerId` to the `Subscripiton` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Subscripiton" ADD COLUMN     "stripeCustomerId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Subscripiton_stripeCustomerId_key" ON "Subscripiton"("stripeCustomerId");
