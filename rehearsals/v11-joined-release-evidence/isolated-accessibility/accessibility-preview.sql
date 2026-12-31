-- Candidate for a separate V11 preview binding only. Do not apply to V7 or the playlist pilot.
CREATE TABLE v11_preview_accessibility (
  actor_id TEXT PRIMARY KEY NOT NULL,
  revision INTEGER NOT NULL CHECK (revision > 0 AND revision <= 9007199254740991),
  font INTEGER NOT NULL CHECK(font BETWEEN 100 AND 128 AND font % 2 = 0),
  contrast INTEGER NOT NULL CHECK(contrast IN (0,1,2)),
  motion INTEGER NOT NULL CHECK(motion IN (0,1)),
  sound INTEGER NOT NULL CHECK(sound IN (100,150,200,250,300,350,400))
);
