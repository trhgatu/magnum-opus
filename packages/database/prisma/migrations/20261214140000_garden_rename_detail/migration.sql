-- A rename carries the new name, just as a rhythm change carries its schedule.
ALTER TABLE "garden_entries"
  DROP CONSTRAINT "garden_entries_detail_matches_kind",
  ADD CONSTRAINT "garden_entries_detail_matches_kind"
    CHECK (("kind" IN ('RHYTHM_SET', 'RENAMED')) = ("detail" IS NOT NULL));
