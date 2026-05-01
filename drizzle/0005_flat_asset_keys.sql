-- Assets now use a flat R2 key (the asset UUID) with no type prefix or file extension.
-- The public CDN URL is derived at runtime from R2_PUBLIC_URL env var, so it is no longer stored.
ALTER TABLE "assets" DROP COLUMN "r2_key";
ALTER TABLE "assets" DROP COLUMN "url";
