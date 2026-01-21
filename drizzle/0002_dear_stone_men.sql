CREATE TABLE `badges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`badgeType` varchar(100) NOT NULL,
	`badgeName` varchar(255) NOT NULL,
	`description` text,
	`icon` varchar(50),
	`pointsAwarded` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `badges_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `challenges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`challengeType` varchar(100) NOT NULL,
	`challengeName` varchar(255) NOT NULL,
	`description` text,
	`difficulty` varchar(50) DEFAULT 'medium',
	`pointsReward` int NOT NULL DEFAULT 0,
	`completed` boolean DEFAULT false,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `challenges_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `exploitHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`exploitType` varchar(100) NOT NULL,
	`exploitName` varchar(255) NOT NULL,
	`pointsEarned` int NOT NULL DEFAULT 0,
	`payload` text,
	`successful` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `exploitHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userScores` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`totalScore` int NOT NULL DEFAULT 0,
	`sqlInjectionScore` int NOT NULL DEFAULT 0,
	`xssScore` int NOT NULL DEFAULT 0,
	`jsInjectionScore` int NOT NULL DEFAULT 0,
	`cspBypassScore` int NOT NULL DEFAULT 0,
	`exploitsCompleted` int NOT NULL DEFAULT 0,
	`badgesEarned` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userScores_id` PRIMARY KEY(`id`),
	CONSTRAINT `userScores_userId_unique` UNIQUE(`userId`)
);
