-- CreateTable
CREATE TABLE "RoomMaster" (
    "id" SERIAL NOT NULL,
    "roomName" TEXT NOT NULL,

    CONSTRAINT "RoomMaster_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoomInOut" (
    "id" SERIAL NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "roomMasterId" INTEGER NOT NULL,
    "inOrOut" INTEGER NOT NULL,

    CONSTRAINT "RoomInOut_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RoomInOut_roomMasterId_idx" ON "RoomInOut"("roomMasterId");

-- AddForeignKey
ALTER TABLE "RoomInOut" ADD CONSTRAINT "RoomInOut_roomMasterId_fkey" FOREIGN KEY ("roomMasterId") REFERENCES "RoomMaster"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
