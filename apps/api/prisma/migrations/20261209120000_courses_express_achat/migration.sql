-- AlterEnum
ALTER TYPE "StatutCoursesExpress" ADD VALUE 'attente_prix' BEFORE 'confirmee';
ALTER TYPE "StatutCoursesExpress" ADD VALUE 'prix_propose' BEFORE 'confirmee';

-- AlterTable
ALTER TABLE "commandes_courses_express" ADD COLUMN "avec_achat" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "montant_achat" DECIMAL(12,2);
