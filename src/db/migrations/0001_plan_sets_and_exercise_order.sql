CREATE TABLE `plan_sets` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`plan_exercise_id` text NOT NULL,
	`set_no` integer NOT NULL,
	`reps` integer NOT NULL,
	`weight` real,
	FOREIGN KEY (`plan_exercise_id`) REFERENCES `plan_exercises`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `plan_sets_plan_exercise_id_set_no` ON `plan_sets` (`plan_exercise_id`,`set_no`);--> statement-breakpoint
ALTER TABLE `exercises` ADD `position` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `plan_exercises` DROP COLUMN `sets`;--> statement-breakpoint
ALTER TABLE `plan_exercises` DROP COLUMN `reps`;--> statement-breakpoint
ALTER TABLE `plan_exercises` DROP COLUMN `weight`;