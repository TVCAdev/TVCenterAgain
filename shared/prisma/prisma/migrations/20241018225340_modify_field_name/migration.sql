/*
  Warnings:

  - You are about to drop the column `inOrOut` on the `RoomInOut` table. All the data in the column will be lost.
  - Added the required column `flagInOut` to the `RoomInOut` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "RoomInOut" DROP COLUMN "inOrOut",
ADD COLUMN     "flagInOut" INTEGER NOT NULL;
