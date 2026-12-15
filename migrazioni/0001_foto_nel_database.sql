CREATE TABLE `foto_file` (
	`foto_id` text NOT NULL,
	`taglia` text NOT NULL,
	`dati` blob NOT NULL,
	PRIMARY KEY(`foto_id`, `taglia`),
	FOREIGN KEY (`foto_id`) REFERENCES `foto`(`id`) ON UPDATE no action ON DELETE cascade
);
