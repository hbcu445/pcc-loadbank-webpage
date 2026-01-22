ALTER TABLE `units` DROP INDEX `units_unitNumber_unique`;--> statement-breakpoint
ALTER TABLE `schedules` MODIFY COLUMN `status` enum('scheduled','confirmed','finished','issues') NOT NULL DEFAULT 'scheduled';--> statement-breakpoint
ALTER TABLE `units` MODIFY COLUMN `unitNumber` varchar(100) NOT NULL;--> statement-breakpoint
ALTER TABLE `schedules` ADD `techNotes` text;--> statement-breakpoint
ALTER TABLE `units` ADD `assetNumber` varchar(50);