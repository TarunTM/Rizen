CREATE TABLE `rest_schedule` (
	`from_day` text PRIMARY KEY NOT NULL,
	`rest_days` text
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_users` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`name` text,
	`goal` text,
	`experience` text,
	`weekly_goal` integer,
	`units` text DEFAULT 'kg' NOT NULL,
	`level` integer DEFAULT 1 NOT NULL,
	`xp` integer DEFAULT 0 NOT NULL,
	`reminder_time` text,
	`nudges` integer DEFAULT true NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_users`("id", "name", "goal", "experience", "units", "level", "xp") SELECT "id", "name", "goal", "experience", "units", "level", "xp" FROM `users`;--> statement-breakpoint
DROP TABLE `users`;--> statement-breakpoint
ALTER TABLE `__new_users` RENAME TO `users`;--> statement-breakpoint
PRAGMA foreign_keys=ON;