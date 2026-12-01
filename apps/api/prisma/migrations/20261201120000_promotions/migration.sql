-- Promo codes configurable by the admin (F-ADM-11, decided 2026-12-01).
-- CreateEnum
CREATE TYPE "TypeReduction" AS ENUM ('pourcentage', 'livraison_offerte');

-- AlterTable
ALTER TABLE "commandes" ADD COLUMN     "code_promo" TEXT,
ADD COLUMN     "montant_reduction" DECIMAL(12,2),
ADD COLUMN     "promotion_id" TEXT,
ADD COLUMN     "reduction_partenaire" DECIMAL(12,2);

-- CreateTable
CREATE TABLE "promotions" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "type_reduction" "TypeReduction" NOT NULL,
    "valeur_pourcentage" INTEGER,
    "plafond" DECIMAL(12,2),
    "type_service" "TypeService",
    "partenaire_id" TEXT,
    "montant_minimum" DECIMAL(12,2),
    "debut_at" TIMESTAMP(3),
    "fin_at" TIMESTAMP(3),
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "promotions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "promotions_code_key" ON "promotions"("code");

-- AddForeignKey
ALTER TABLE "commandes" ADD CONSTRAINT "commandes_promotion_id_fkey" FOREIGN KEY ("promotion_id") REFERENCES "promotions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "promotions" ADD CONSTRAINT "promotions_partenaire_id_fkey" FOREIGN KEY ("partenaire_id") REFERENCES "partenaires"("id") ON DELETE SET NULL ON UPDATE CASCADE;
