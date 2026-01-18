/*
  Warnings:

  - A unique constraint covering the columns `[roomName]` on the table `RoomMaster` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "RoomMaster_roomName_key" ON "RoomMaster"("roomName");
