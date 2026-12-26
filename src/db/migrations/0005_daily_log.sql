CREATE TABLE `daily_log` (
	`day` text PRIMARY KEY NOT NULL,
	`weight` real,
	`steps` integer
);
--> statement-breakpoint
ALTER TABLE `users` ADD `step_goal` integer DEFAULT 8000 NOT NULL;