-- Migration 001: create the libraries table and link Books.biblio to it.
-- Runner: scripts/migrate.js (npm run migrate). Idempotent: safe to run twice.
-- The runner checks information_schema before adding the index and the
-- foreign key, and records this migration in schema_migrations. There are
-- no statements that remove data, and Books rows are never modified.

CREATE TABLE IF NOT EXISTS `libraries` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `code` varchar(200) NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  `city` varchar(255) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `map_url` varchar(255) DEFAULT NULL,
  `opening_hours` varchar(255) DEFAULT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `is_confirmed` tinyint(4) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_libraries_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT IGNORE INTO `libraries`
  (`code`, `name`, `city`, `address`, `map_url`, `opening_hours`, `phone`, `email`, `is_confirmed`)
VALUES
  ('Institut_Francais', 'Institut Français (à confirmer)', NULL, NULL, NULL, NULL, NULL, NULL, 0),
  ('UD', 'UD (à confirmer)', NULL, NULL, NULL, NULL, NULL, NULL, 0);

CREATE INDEX `idx_books_biblio` ON `Books` (`biblio`);

ALTER TABLE `Books`
  ADD CONSTRAINT `fk_books_biblio_libraries_code`
  FOREIGN KEY (`biblio`) REFERENCES `libraries` (`code`) ON DELETE RESTRICT;

CREATE TABLE IF NOT EXISTS `schema_migrations` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `applied_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_schema_migrations_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT IGNORE INTO `schema_migrations` (`name`) VALUES ('001_create_libraries');
