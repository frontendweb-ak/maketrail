-- Seed the only launch category. Safe to run repeatedly.
INSERT INTO "Category" ("id", "name", "slug", "description", "isActive", "createdAt", "updatedAt")
VALUES (
  'd3b5a5f0-3d8a-4b62-9a8d-2e7c4f1a9001',
  'Developer Tools',
  'developer-tools',
  'Software products, developer utilities, SDKs, APIs, templates, plugins and related digital tools.',
  TRUE,
  NOW(),
  NOW()
)
ON CONFLICT ("slug") DO UPDATE
SET
  "name" = EXCLUDED."name",
  "description" = EXCLUDED."description",
  "isActive" = TRUE,
  "updatedAt" = NOW();
