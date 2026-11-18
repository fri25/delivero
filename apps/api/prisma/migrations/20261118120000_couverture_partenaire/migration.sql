-- Restaurant cover photo (réglages partenaire), shown to clients
ALTER TABLE "partenaires" ADD COLUMN IF NOT EXISTS "image_url" TEXT;
