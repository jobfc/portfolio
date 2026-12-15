-- Add soft-delete support to portfolio entries.
ALTER TABLE "PortfolioEntry"
ADD COLUMN "deletedAt" TIMESTAMP(3);

CREATE INDEX "PortfolioEntry_deletedAt_idx"
ON "PortfolioEntry"("deletedAt");

-- Preserve the original entry ID for historical orphaned revisions.
ALTER TABLE "ContentRevision"
ADD COLUMN "legacyEntryId" TEXT;

-- Detach revisions whose original portfolio entry no longer exists.
UPDATE "ContentRevision" AS revision
SET
    "legacyEntryId" = revision."entryId",
    "entryId" = NULL
WHERE NOT EXISTS (
    SELECT 1
    FROM "PortfolioEntry" AS entry
    WHERE entry."id" = revision."entryId"
);

-- Allow revisions to survive without an associated entry.
ALTER TABLE "ContentRevision"
ALTER COLUMN "entryId" DROP NOT NULL;

-- Link revisions to entries when an entry exists.
ALTER TABLE "ContentRevision"
ADD CONSTRAINT "ContentRevision_entryId_fkey"
FOREIGN KEY ("entryId")
REFERENCES "PortfolioEntry"("id")
ON DELETE SET NULL
ON UPDATE CASCADE;