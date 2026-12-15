CREATE TABLE `account` (
	`id` text PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`provider_id` text NOT NULL,
	`user_id` text NOT NULL,
	`access_token` text,
	`refresh_token` text,
	`id_token` text,
	`access_token_expires_at` integer,
	`refresh_token_expires_at` integer,
	`scope` text,
	`password` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `rate_limit` (
	`id` text PRIMARY KEY NOT NULL,
	`key` text NOT NULL,
	`count` integer NOT NULL,
	`last_request` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `rate_limit_key_unique` ON `rate_limit` (`key`);--> statement-breakpoint
CREATE TABLE `session` (
	`id` text PRIMARY KEY NOT NULL,
	`token` text NOT NULL,
	`user_id` text NOT NULL,
	`expires_at` integer NOT NULL,
	`ip_address` text,
	`user_agent` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `session_token_unique` ON `session` (`token`);--> statement-breakpoint
CREATE TABLE `two_factor` (
	`id` text PRIMARY KEY NOT NULL,
	`secret` text NOT NULL,
	`backup_codes` text NOT NULL,
	`user_id` text NOT NULL,
	`verified` integer DEFAULT true,
	`failed_verification_count` integer DEFAULT 0,
	`locked_until` integer,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `user` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`email_verified` integer DEFAULT false NOT NULL,
	`image` text,
	`two_factor_enabled` integer DEFAULT false,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_email_unique` ON `user` (`email`);--> statement-breakpoint
CREATE TABLE `verification` (
	`id` text PRIMARY KEY NOT NULL,
	`identifier` text NOT NULL,
	`value` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `annuncio` (
	`id` text PRIMARY KEY NOT NULL,
	`utente_id` text NOT NULL,
	`stato` text DEFAULT 'bozza' NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`oggetto` text,
	`prezzo_cent` integer,
	`scritture_rimaste` integer DEFAULT 0 NOT NULL,
	`lavoro` text,
	`lavoro_dal` integer,
	`creato_il` integer NOT NULL,
	`aggiornato_il` integer NOT NULL,
	FOREIGN KEY (`utente_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `annuncio_utente_data_idx` ON `annuncio` (`utente_id`,`aggiornato_il`);--> statement-breakpoint
CREATE TABLE `testo` (
	`annuncio_id` text NOT NULL,
	`sito` text NOT NULL,
	`titolo` text NOT NULL,
	`descrizione` text NOT NULL,
	PRIMARY KEY(`annuncio_id`, `sito`),
	FOREIGN KEY (`annuncio_id`) REFERENCES `annuncio`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `consumo` (
	`id` text PRIMARY KEY NOT NULL,
	`utente_id` text NOT NULL,
	`mese` text NOT NULL,
	`unita` integer NOT NULL,
	`esito` text NOT NULL,
	`token_ingresso` integer DEFAULT 0 NOT NULL,
	`token_uscita` integer DEFAULT 0 NOT NULL,
	`creato_il` integer NOT NULL,
	FOREIGN KEY (`utente_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `consumo_utente_mese_idx` ON `consumo` (`utente_id`,`mese`);--> statement-breakpoint
CREATE TABLE `foto` (
	`id` text PRIMARY KEY NOT NULL,
	`annuncio_id` text NOT NULL,
	`ordine` integer NOT NULL,
	`larghezza` integer NOT NULL,
	`altezza` integer NOT NULL,
	`creato_il` integer NOT NULL,
	FOREIGN KEY (`annuncio_id`) REFERENCES `annuncio`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `foto_annuncio_ordine_idx` ON `foto` (`annuncio_id`,`ordine`);--> statement-breakpoint
CREATE TABLE `profilo` (
	`utente_id` text PRIMARY KEY NOT NULL,
	`stile` text DEFAULT '' NOT NULL,
	`limite_mese` integer DEFAULT 30 NOT NULL,
	FOREIGN KEY (`utente_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
