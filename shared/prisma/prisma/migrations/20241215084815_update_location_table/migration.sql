/*
  Warnings:

  - Added the required column `date` to the `LocationToken` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "LocationToken" ADD COLUMN     "date" TIMESTAMP(3) NOT NULL;
