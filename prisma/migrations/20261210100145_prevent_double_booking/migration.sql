-- This extension is required for comparing time intervals in Postgres.
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- This line tells the database: No two appointments with a status of 'BOOKED' for a given service should have overlapping time intervals.
ALTER TABLE "Appointment"
ADD CONSTRAINT "appointment_no_overlap"
EXCLUDE USING GIST (
  "serviceId" WITH =,
  tstzrange("startTime", "endTime", '[)') WITH &&
)
WHERE ("status" = 'BOOKED');-- This is an empty migration.