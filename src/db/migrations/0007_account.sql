ALTER TABLE `users` ADD `had_group` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `account_id` text;--> statement-breakpoint
ALTER TABLE `workouts` ADD `changed_at` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `workouts` ADD `sent_at` integer;