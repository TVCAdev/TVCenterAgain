-- CreateTable
CREATE TABLE "LocationToken" (
    "id" SERIAL NOT NULL,
    "locToken" TEXT NOT NULL,

    CONSTRAINT "LocationToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LocationHistory" (
    "id" SERIAL NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "latitude" TEXT NOT NULL,
    "longitude" TEXT NOT NULL,

    CONSTRAINT "LocationHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LocationToken_locToken_key" ON "LocationToken"("locToken");
