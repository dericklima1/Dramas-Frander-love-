CREATE TABLE `categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`slug` varchar(100) NOT NULL,
	`order` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `categories_name_unique` UNIQUE(`name`),
	CONSTRAINT `categories_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `drama_categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dramaId` int NOT NULL,
	`categoryId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `drama_categories_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `dramas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`thumbnail` text,
	`rating` int NOT NULL DEFAULT 45,
	`watchCompleteLink` text,
	`showWatchButton` boolean DEFAULT true,
	`showContactButton` boolean DEFAULT true,
	`status` enum('completo','em_andamento') NOT NULL DEFAULT 'completo',
	`clicks` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `dramas_id` PRIMARY KEY(`id`)
);
