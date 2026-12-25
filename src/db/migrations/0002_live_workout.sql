ALTER TABLE `sets` ADD `done_at` integer;--> statement-breakpoint
ALTER TABLE `sets` ADD `rest_sec` integer DEFAULT 90 NOT NULL;--> statement-breakpoint
ALTER TABLE `workouts` ADD `date` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `workouts` ADD `rest_started_at` integer;--> statement-breakpoint
ALTER TABLE `workouts` ADD `rest_ends_at` integer;--> statement-breakpoint
CREATE INDEX `workouts_date` ON `workouts` (`date`);