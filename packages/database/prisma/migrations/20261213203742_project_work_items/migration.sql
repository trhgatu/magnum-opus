CREATE TYPE "WorkItemStatus" AS ENUM ('TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE', 'CANCELED');

CREATE TABLE "project_work_item_backlogs" (
    "project_id" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_work_item_backlogs_pkey" PRIMARY KEY ("project_id", "owner_id"),
    CONSTRAINT "project_work_item_backlogs_revision_check" CHECK ("revision" >= 1)
);

CREATE TABLE "project_work_items" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "status" "WorkItemStatus" NOT NULL DEFAULT 'TODO',
    "blocked_reason" TEXT,
    "position" INTEGER,
    "revision" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_work_items_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "project_work_items_revision_check" CHECK ("revision" >= 1),
    CONSTRAINT "project_work_items_position_check" CHECK ("position" IS NULL OR "position" >= 1),
    CONSTRAINT "project_work_items_status_position_check" CHECK (("status" = 'TODO') = ("position" IS NOT NULL)),
    CONSTRAINT "project_work_items_blocked_reason_check" CHECK ("status" = 'BLOCKED' OR "blocked_reason" IS NULL)
);

CREATE TABLE "project_work_item_transitions" (
    "id" TEXT NOT NULL,
    "work_item_id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "from_status" "WorkItemStatus" NOT NULL,
    "to_status" "WorkItemStatus" NOT NULL,
    "occurred_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_work_item_transitions_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "project_work_item_transitions_distinct_status_check" CHECK ("from_status" <> "to_status")
);

CREATE UNIQUE INDEX "project_work_items_id_project_id_owner_id_key"
    ON "project_work_items"("id", "project_id", "owner_id");
CREATE UNIQUE INDEX "project_work_items_project_id_owner_id_position_key"
    ON "project_work_items"("project_id", "owner_id", "position");
CREATE INDEX "project_work_items_project_id_owner_id_status_position_idx"
    ON "project_work_items"("project_id", "owner_id", "status", "position");
CREATE INDEX "project_work_item_transitions_work_item_id_occurred_at_id_idx"
    ON "project_work_item_transitions"("work_item_id", "occurred_at", "id");

INSERT INTO "project_work_item_backlogs" ("project_id", "owner_id", "revision", "created_at", "updated_at")
SELECT "id", "owner_id", 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "projects"
ON CONFLICT ("project_id", "owner_id") DO NOTHING;

ALTER TABLE "project_work_item_backlogs"
    ADD CONSTRAINT "project_work_item_backlogs_project_id_owner_id_fkey"
    FOREIGN KEY ("project_id", "owner_id") REFERENCES "projects"("id", "owner_id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "project_work_items"
    ADD CONSTRAINT "project_work_items_project_id_owner_id_fkey"
    FOREIGN KEY ("project_id", "owner_id") REFERENCES "project_work_item_backlogs"("project_id", "owner_id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "project_work_item_transitions"
    ADD CONSTRAINT "project_work_item_transitions_work_item_id_project_id_owner_id_fkey"
    FOREIGN KEY ("work_item_id", "project_id", "owner_id")
    REFERENCES "project_work_items"("id", "project_id", "owner_id")
    ON DELETE CASCADE ON UPDATE CASCADE;
