-- CreateTable
CREATE TABLE "laws" (
    "id" SERIAL NOT NULL,
    "pasalNum" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "caste" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "logic" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "laws_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "laws_pasalNum_key" ON "laws"("pasalNum");
