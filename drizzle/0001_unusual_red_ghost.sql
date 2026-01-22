CREATE TABLE `reportUploads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`scheduleId` int NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`fileUrl` text NOT NULL,
	`fileSize` int,
	`mimeType` varchar(100),
	`uploadedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `reportUploads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`scheduleId` int NOT NULL,
	`unitId` int NOT NULL,
	`testDate` datetime NOT NULL,
	`technicianName` varchar(255) NOT NULL,
	`siteIdentifier` varchar(255),
	`testDuration` varchar(100),
	`loadApplied` varchar(100),
	`voltageReading` varchar(100),
	`frequencyReading` varchar(100),
	`oilPressure` varchar(100),
	`coolantTemp` varchar(100),
	`batteryVoltage` varchar(100),
	`testResult` enum('passed','failed') NOT NULL,
	`techNotes` text,
	`observations` text,
	`pdfUrl` text,
	`emailSent` boolean NOT NULL DEFAULT false,
	`emailSentAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `schedules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`unitId` int NOT NULL,
	`scheduleDate` datetime NOT NULL,
	`timeSlot` enum('8am','1pm') NOT NULL,
	`technicianName` varchar(255),
	`status` enum('scheduled','confirmed','finished') NOT NULL DEFAULT 'scheduled',
	`clientNotes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `schedules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `units` (
	`id` int AUTO_INCREMENT NOT NULL,
	`unitNumber` varchar(50) NOT NULL,
	`location` text NOT NULL,
	`manufacturer` varchar(100),
	`model` varchar(100),
	`serialNumber` varchar(100),
	`kw` decimal(10,2) NOT NULL,
	`voltage` varchar(50),
	`distance` decimal(10,2),
	`loadBank` varchar(100) NOT NULL,
	`colorCode` varchar(20) NOT NULL,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `units_id` PRIMARY KEY(`id`),
	CONSTRAINT `units_unitNumber_unique` UNIQUE(`unitNumber`)
);
--> statement-breakpoint
ALTER TABLE `reportUploads` ADD CONSTRAINT `reportUploads_scheduleId_schedules_id_fk` FOREIGN KEY (`scheduleId`) REFERENCES `schedules`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `reports` ADD CONSTRAINT `reports_scheduleId_schedules_id_fk` FOREIGN KEY (`scheduleId`) REFERENCES `schedules`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `reports` ADD CONSTRAINT `reports_unitId_units_id_fk` FOREIGN KEY (`unitId`) REFERENCES `units`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `schedules` ADD CONSTRAINT `schedules_unitId_units_id_fk` FOREIGN KEY (`unitId`) REFERENCES `units`(`id`) ON DELETE cascade ON UPDATE no action;