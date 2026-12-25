CREATE TABLE `exercises` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`muscle` text NOT NULL,
	`equipment` text NOT NULL,
	`image` text,
	`cues` text DEFAULT '[]' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `plan_days` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`plan_id` text NOT NULL,
	`day_index` integer NOT NULL,
	`name` text NOT NULL,
	FOREIGN KEY (`plan_id`) REFERENCES `plans`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `plan_days_plan_id_day_index` ON `plan_days` (`plan_id`,`day_index`);--> statement-breakpoint
CREATE TABLE `plan_exercises` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`plan_day_id` text NOT NULL,
	`exercise_id` text NOT NULL,
	`position` integer NOT NULL,
	`sets` integer NOT NULL,
	`reps` integer NOT NULL,
	`weight` real,
	`rest_sec` integer DEFAULT 90 NOT NULL,
	FOREIGN KEY (`plan_day_id`) REFERENCES `plan_days`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`exercise_id`) REFERENCES `exercises`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `plan_exercises_plan_day_id` ON `plan_exercises` (`plan_day_id`);--> statement-breakpoint
CREATE TABLE `plans` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`name` text NOT NULL,
	`goal` text NOT NULL,
	`days_per_week` integer NOT NULL,
	`rest_days` text DEFAULT '[]' NOT NULL,
	`is_current` integer DEFAULT false NOT NULL,
	`source` text DEFAULT 'user' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `plans_one_current` ON `plans` (`is_current`) WHERE "plans"."is_current" = 1;--> statement-breakpoint
CREATE TABLE `sets` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`workout_id` text NOT NULL,
	`exercise_id` text NOT NULL,
	`position` integer NOT NULL,
	`set_no` integer NOT NULL,
	`weight` real,
	`reps` integer,
	`done` integer DEFAULT false NOT NULL,
	`is_pr` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`workout_id`) REFERENCES `workouts`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`exercise_id`) REFERENCES `exercises`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `sets_workout_id` ON `sets` (`workout_id`);--> statement-breakpoint
CREATE INDEX `sets_exercise_id` ON `sets` (`exercise_id`);--> statement-breakpoint
CREATE TABLE `streak_state` (
	`id` integer PRIMARY KEY DEFAULT 1 NOT NULL,
	`current` integer DEFAULT 0 NOT NULL,
	`best` integer DEFAULT 0 NOT NULL,
	`freezes` integer DEFAULT 0 NOT NULL,
	`last_evaluated_date` text
);
--> statement-breakpoint
CREATE TABLE `user_badges` (
	`badge_id` text PRIMARY KEY NOT NULL,
	`unlocked_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`name` text,
	`goal` text,
	`experience` text,
	`weekly_goal` integer DEFAULT 3 NOT NULL,
	`units` text DEFAULT 'kg' NOT NULL,
	`level` integer DEFAULT 1 NOT NULL,
	`xp` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `workouts` (
	`id` text PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))) NOT NULL,
	`plan_day_id` text,
	`name` text NOT NULL,
	`started_at` integer NOT NULL,
	`ended_at` integer,
	`volume` real DEFAULT 0 NOT NULL,
	`xp` integer DEFAULT 0 NOT NULL,
	`is_comeback` integer DEFAULT false NOT NULL,
	`rating` integer,
	`notes` text,
	FOREIGN KEY (`plan_day_id`) REFERENCES `plan_days`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `workouts_started_at` ON `workouts` (`started_at`);--> statement-breakpoint
CREATE INDEX `workouts_plan_day_id` ON `workouts` (`plan_day_id`);