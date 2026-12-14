-- Sanitised development data for Ravenbooks.
-- Table structure mirrors Ravenbooks.sql. No real users or personal data.
-- Import into an empty MySQL/MariaDB database.

CREATE TABLE IF NOT EXISTS `Books` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) DEFAULT NULL,
  `authors` varchar(255) DEFAULT NULL,
  `publisher` varchar(255) DEFAULT NULL,
  `publishedDate` int(10) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `pageCount` int(11) DEFAULT NULL,
  `categories` varchar(255) DEFAULT NULL,
  `language` varchar(10) DEFAULT NULL,
  `isbn` varchar(20) DEFAULT NULL,
  `biblio` varchar(200) NOT NULL DEFAULT 'Institut_Francais',
  `Localisation` varchar(200) DEFAULT NULL,
  `cover_url` varchar(255) DEFAULT NULL,
  `added_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `views` int(11) NOT NULL DEFAULT 0,
  `likes` int(11) DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `Books_IF` (
  `ID` int(11) NOT NULL AUTO_INCREMENT,
  `Titre` varchar(255) DEFAULT NULL,
  `Auteur_principal` varchar(255) DEFAULT NULL,
  `Editeur` varchar(255) DEFAULT NULL,
  `Annee_edition` varchar(10) DEFAULT NULL,
  `Code_barres` varchar(100) DEFAULT NULL,
  `ISBN` varchar(20) DEFAULT NULL,
  `couverture` text DEFAULT NULL,
  `Description` text DEFAULT NULL,
  `added_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `Vue` int(11) NOT NULL DEFAULT 0,
  `localisation` varchar(150) DEFAULT NULL,
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `user` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','user') DEFAULT 'user',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `likes` (
  `user_id` int(11) NOT NULL,
  `book_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`user_id`,`book_id`),
  CONSTRAINT `likes_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `likes_ibfk_2` FOREIGN KEY (`book_id`) REFERENCES `Books` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `wishlist` (
  `user_id` int(11) NOT NULL,
  `book_id` int(11) NOT NULL,
  PRIMARY KEY (`user_id`,`book_id`),
  CONSTRAINT `wishlist_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`),
  CONSTRAINT `wishlist_ibfk_2` FOREIGN KEY (`book_id`) REFERENCES `Books` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `comments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `book_id` int(11) DEFAULT NULL,
  `uid` varchar(100) DEFAULT NULL,
  `date` datetime DEFAULT NULL,
  `message` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `comments_ibfk_1` FOREIGN KEY (`book_id`) REFERENCES `Books` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `contact_messages` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `subject` varchar(50) NOT NULL,
  `message` text NOT NULL,
  `submitted_at` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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

INSERT INTO `Books`
  (`title`, `authors`, `publisher`, `publishedDate`, `pageCount`, `categories`, `language`, `isbn`, `biblio`, `Localisation`, `cover_url`, `description`)
VALUES
  ('La guerre des Gaules', 'Jules César', 'Editions Exemple', 2020, NULL, 'Histoire', 'fr', '9780000000001', 'Institut_Francais', 'Adulte - 001 MOZ', NULL, 'Ouvrage historique de démonstration.'),
  ('Atlas de Djibouti', 'Amina Hassan', 'Editions Exemple', 2019, NULL, 'Geographie', 'fr', '9780000000002', 'Institut_Francais', 'Fonds local - FL 916.76 HAS', NULL, 'Présentation géographique fictive.'),
  ('Contes du Golfe', 'Moussa Omar', 'Editions Exemple', 2018, NULL, 'Contes', 'fr', '9780000000003', 'Institut_Francais', 'Jeunesse - A ABI', NULL, 'Recueil fictif de contes.'),
  ('La mer rouge', 'Sara Ali', 'Editions Exemple', 2021, NULL, 'Nature', NULL, '9780000000004', 'Institut_Francais', 'Jeunesse - BD ADE 2', NULL, 'Introduction fictive à la mer Rouge.'),
  ('Poèmes du matin', 'Nour Youssouf', 'Editions Exemple', 2017, NULL, 'Poésie', 'fr', '9780000000005', 'Institut_Francais', 'Adolescent - 001.015 NES', NULL, 'Poèmes de démonstration.'),
  ('Nouveaux horizons', 'Fatou Ahmed', 'Editions Exemple', 2022, NULL, 'Roman', 'fr', '9780000000006', 'Institut_Francais', 'Adulte - 070.570 6 GUI', NULL, 'Roman fictif de démonstration.'),
  ('Les étoiles de la nuit', 'Ibrahim Said', 'Editions Exemple', 2016, NULL, 'Jeunesse', 'fr', '9780000000007', 'Institut_Francais', 'Fonds Anglais - E A BEA', NULL, 'Conte fictif pour jeunes lecteurs.'),
  ('Dictionnaire illustré', 'Lina Mohamed', 'Editions Exemple', 2020, NULL, 'Référence', 'fr', '9780000000008', 'Institut_Francais', 'Fonds local - FL D 307.7 CHI', NULL, 'Dictionnaire illustré de démonstration.'),
  ('Manga les deux lunes', 'Ken Arai', 'Editions Exemple', 2023, NULL, 'Manga', 'fr', '9780000000009', 'Institut_Francais', 'BD Adulte - BD ABD', NULL, 'Manga fictif de démonstration.'),
  ('La science au quotidien', 'Paul Martin', 'Editions Exemple', 2015, NULL, 'Science', NULL, '9780000000010', 'Institut_Francais', 'Adolescent - Périodique', NULL, 'Introduction fictive aux sciences.'),
  ('Voyage sur les routes', 'Leila Noor', 'Editions Exemple', 2019, NULL, 'Voyage', 'fr', '9780000000011', 'Institut_Francais', 'Bibliothèque de l''apprenant - C PAT', NULL, 'Carnet fictif de voyage.'),
  ('Le jardin secret', 'Marie Dubois', 'Editions Exemple', 2018, NULL, 'Roman', 'en', '9780000000012', 'Institut_Francais', 'Fonds Anglais - 823 SMI', NULL, 'Roman fictif de démonstration.'),
  ('Histoire ancienne', 'Omar Farah', 'Editions Exemple', 2014, NULL, 'Histoire', 'fr', '0', 'Institut_Francais', 'Adulte - 930 FAR', '', 'Présentation fictive de faits anciens.'),
  ('Philosophie pour tous', 'Camille Rey', 'Editions Exemple', 2021, NULL, 'Philosophie', NULL, NULL, 'Institut_Francais', 'Adulte - 100 REY', NULL, 'Initiation fictive à la philosophie.'),
  ('Cuisine du pays', 'Hawa Ali', 'Editions Exemple', 2017, NULL, 'Cuisine', 'fr', '9780000000015', 'Institut_Francais', 'Adulte - 641.56 ALI', NULL, 'Recettes fictives locales.'),
  ('Les petits explorateurs', 'Samira Daoud', 'Editions Exemple', 2022, NULL, 'Jeunesse', 'fr', '9780000000016', 'Institut_Francais', 'Jeunesse - 843.9 DAO', NULL, 'Aventure fictive pour jeunes lecteurs.'),
  ('Anglais débutant', 'Helen Brown', 'Editions Exemple', 2020, NULL, 'Langues', 'en', '9780000000017', 'Institut_Francais', 'Fonds Anglais - 420 BRO', NULL, 'Méthode fictive d''anglais.'),
  ('Comics métropolitain', 'Alex Morgan', 'Editions Exemple', 2019, NULL, 'Comics', 'fr', '', 'Institut_Francais', 'Comics - 741.5 MOR', '', 'Bande dessinée fictive.'),
  ('Mathématiques faciles', 'Jean Petit', 'Editions Exemple', 2016, NULL, 'Scolaire', 'fr', '9780000000019', 'Institut_Francais', 'Scolaire - 510 PET', NULL, 'Cahier fictif de mathématiques.'),
  ('Les saisons', 'Chantal Blanc', 'Editions Exemple', 2018, NULL, 'Nature', 'fr', '9780000000020', 'Institut_Francais', 'Jeunesse - 508 BLA', NULL, 'Découverte fictive des saisons.'),
  ('Portraits de famille', 'Mariam Yassin', 'Editions Exemple', 2021, NULL, 'Roman', 'fr', '9780000000021', 'Institut_Francais', 'Adulte - 843 YAS', NULL, 'Roman fictif familial.'),
  ('Enquête au port', 'David Leroy', 'Editions Exemple', 2022, NULL, 'Policier', 'fr', '9780000000022', 'Institut_Francais', 'Adulte - 843 LER', NULL, 'Roman policier fictif.'),
  ('Mon premier atlas', 'Sophie Noir', 'Editions Exemple', 2017, NULL, 'Jeunesse', 'fr', '9780000000023', 'Institut_Francais', 'Jeunesse - 912 NOI', NULL, 'Atlas fictif pour enfants.'),
  ('Biologie illustrée', 'Pierre Simon', 'Editions Exemple', 2015, NULL, 'Science', NULL, '9780000000024', 'Institut_Francais', 'Adolescent - 570 SIM', NULL, 'Introduction fictive à la biologie.'),
  ('Contes du désert', 'Fatima Aden', 'Editions Exemple', 2019, NULL, 'Contes', 'fr', '9780000000025', 'Institut_Francais', 'Fonds local - FL 398.21 ADE', NULL, 'Recueil fictif de contes du désert.'),
  ('Mémoire universitaire', 'Ahmed Djama', 'Université de test', 2020, NULL, 'Université', 'fr', '9780000000026', 'UD', 'UD-Balballa', NULL, 'Document universitaire fictif.'),
  ('Introduction au droit', 'Nadia Moussa', 'Université de test', 2019, NULL, 'Droit', 'fr', '9780000000027', 'UD', NULL, NULL, 'Cours fictif introductif.'),
  ('Microéconomie', 'Issa Robleh', 'Université de test', 2021, NULL, 'Économie', 'fr', '9780000000028', 'UD', 'UD-Balballa', NULL, 'Cours fictif de microéconomie.'),
  ('Statistiques appliquées', 'Rania Saleh', 'Université de test', 2022, NULL, 'Mathématiques', NULL, '9780000000029', 'UD', NULL, NULL, 'Cours fictif de statistiques.'),
  ('Algorithmes fondamentaux', 'Khalid Omar', 'Université de test', 2020, NULL, 'Informatique', 'fr', '9780000000030', 'UD', 'UD-Balballa', NULL, 'Introduction fictive aux algorithmes.'),
  ('Bases de données', 'Mouna Said', 'Université de test', 2023, NULL, 'Informatique', 'fr', '0', 'UD', NULL, '', 'Cours fictif de bases de données.'),
  ('Physique générale', 'Yacine Farah', 'Université de test', 2018, NULL, 'Physique', 'fr', '9780000000032', 'UD', 'UD-Balballa', NULL, 'Cours fictif de physique générale.'),
  ('Chimie organique', 'Samira Hassan', 'Université de test', 2019, NULL, 'Chimie', NULL, NULL, 'UD', NULL, NULL, 'Cours fictif de chimie organique.'),
  ('Biologie cellulaire', 'Ali Nour', 'Université de test', 2021, NULL, 'Biologie', 'fr', '9780000000034', 'UD', 'UD-Balballa', NULL, 'Cours fictif de biologie cellulaire.'),
  ('Géologie régionale', 'Asha Idriss', 'Université de test', 2017, NULL, 'Géologie', 'fr', '9780000000035', 'UD', NULL, NULL, 'Étude géologique fictive.'),
  ('Hydrologie', 'Hassan Mahamoud', 'Université de test', 2020, NULL, 'Hydrologie', 'fr', '9780000000036', 'UD', 'UD-Balballa', NULL, 'Cours fictif d''hydrologie.'),
  ('Gestion publique', 'Layla Aden', 'Université de test', 2019, NULL, 'Gestion', 'fr', '9780000000037', 'UD', NULL, NULL, 'Cours fictif de gestion publique.'),
  ('Comptabilité', 'Omar Youssouf', 'Université de test', 2018, NULL, 'Économie', 'fr', '9780000000038', 'UD', 'UD-Balballa', NULL, 'Cours fictif de comptabilité.'),
  ('Marketing', 'Noura Ismail', 'Université de test', 2022, NULL, 'Gestion', NULL, '9780000000039', 'UD', NULL, NULL, 'Cours fictif de marketing.'),
  ('Méthodes de recherche', 'Kader Mohamed', 'Université de test', 2021, NULL, 'Recherche', 'fr', '9780000000040', 'UD', 'UD-Balballa', NULL, 'Guide fictif de recherche universitaire.'),
  ('Anglais universitaire', 'John Smith', 'Université de test', 2020, NULL, 'Langues', 'en', '9780000000041', 'UD', NULL, NULL, 'Méthode fictive d''anglais universitaire.'),
  ('Grammaire arabe', 'Maha Ali', 'Université de test', 2016, NULL, 'Langues', 'ar', '9780000000042', 'UD', 'UD-Balballa', NULL, 'Cours fictif de grammaire arabe.'),
  ('Histoire locale', 'Hussein Omar', 'Université de test', 2019, NULL, 'Histoire', 'fr', '9780000000043', 'UD', NULL, NULL, 'Étude fictive de l''histoire locale.'),
  ('Anthropologie', 'Fatma Said', 'Université de test', 2018, NULL, 'Anthropologie', 'fr', '9780000000044', 'UD', 'UD-Balballa', NULL, 'Cours fictif d''anthropologie.'),
  ('Psychologie sociale', 'Sami Ahmed', 'Université de test', 2021, NULL, 'Psychologie', NULL, '9780000000045', 'UD', NULL, NULL, 'Cours fictif de psychologie sociale.'),
  ('Démographie', 'Rayan Hassan', 'Université de test', 2017, NULL, 'Démographie', 'fr', '9780000000046', 'UD', 'UD-Balballa', NULL, 'Cours fictif de démographie.'),
  ('Urbanisme', 'Mona Abdi', 'Université de test', 2022, NULL, 'Urbanisme', 'fr', '', 'UD', NULL, NULL, 'Cours fictif d''urbanisme.'),
  ('Sociologie', 'Ayan Farah', 'Université de test', 2020, NULL, 'Sociologie', 'fr', '9780000000048', 'UD', 'UD-Balballa', NULL, 'Cours fictif de sociologie.'),
  ('Gestion de projet', 'Bilal Mohamed', 'Université de test', 2023, NULL, 'Gestion', 'fr', '9780000000049', 'UD', NULL, NULL, 'Cours fictif de gestion de projet.'),
  ('Droit commercial', 'Zeinab Ali', 'Université de test', 2021, NULL, 'Droit', NULL, '9780000000050', 'UD', 'UD-Balballa', NULL, 'Cours fictif de droit commercial.'),
  ('<script>alert(1)</script> Livre de test', 'Auteur Test', 'Editions Exemple', 2024, NULL, 'Test', 'fr', '9780000000051', 'Institut_Francais', 'Adulte - 001 TES', NULL, 'Livre fictif pour tester l''échappement HTML.');


INSERT INTO `user`
  (`username`, `email`, `password`, `role`)
VALUES
  ('admin', 'admin@example.test', '$2b$12$LSlJyi1tlDUKktVUappgR.CWJezNlkisbw9vX7p/qqlalGQeqJjkm', 'admin'),
  ('member', 'member@example.test', '$2b$12$7iZkYC8kPh09gPCyAWn2Iuso.ABnmb3qT4lBhJXlHGdZGJ0Spj.nC', 'user');
