CREATE TABLE IF NOT EXISTS `Books` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(255) NOT NULL,
  `author` VARCHAR(255) NULL,
  `isbn` VARCHAR(32) NULL,
  `publisher` VARCHAR(255) NULL,
  `year` VARCHAR(16) NULL,
  `language` VARCHAR(64) NULL,
  `category` VARCHAR(128) NULL,
  `description` TEXT NULL,
  `cover_url` VARCHAR(512) NULL,
  `biblio` VARCHAR(64) NOT NULL,
  `Localisation` VARCHAR(255) NULL,
  `likes` INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Books_IF` (
  `id` INT UNSIGNED NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `user` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('admin','user') NOT NULL DEFAULT 'user',
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_email_unique` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `likes` (
  `user_id` INT UNSIGNED NOT NULL,
  `book_id` INT UNSIGNED NOT NULL,
  PRIMARY KEY (`user_id`, `book_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `wishlist` (
  `user_id` INT UNSIGNED NOT NULL,
  `book_id` INT UNSIGNED NOT NULL,
  PRIMARY KEY (`user_id`, `book_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `comments` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `book_id` INT UNSIGNED NOT NULL,
  `uid` VARCHAR(255) NULL,
  `content` TEXT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `contact_messages` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(32) NULL,
  `message` TEXT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `Books`
  (`title`, `author`, `isbn`, `publisher`, `year`, `language`, `category`, `description`, `cover_url`, `biblio`, `Localisation`, `likes`)
VALUES
  ('La guerre des Gaules', 'Jules César', '9780000000001', 'Editions Exemple', '2020', 'Français', 'Histoire', 'Ouvrage historique de démonstration.', '', 'Institut_Francais', 'Adulte - 001 CES', 0),
  ('Atlas de Djibouti', 'Amina Hassan', '9780000000002', 'Editions Exemple', '2019', 'Français', 'Geographie', 'Présentation géographique fictive.', '', 'Institut_Francais', 'Fonds local - FL 916.76 HAS', 0),
  ('Contes du Golfe', 'Moussa Omar', '9780000000003', 'Editions Exemple', '2018', 'Français', 'Contes', 'Recueil fictif de contes.', '', 'Institut_Francais', 'Jeunesse - 398.21 OM', 0),
  ('La mer rouge', 'Sara Ali', '9780000000004', 'Editions Exemple', '2021', 'Français', 'Nature', 'Introduction fictive à la mer Rouge.', '', 'Institut_Francais', 'Adulte - 551.46 ALI', 0),
  ('Poèmes du matin', 'Nour Youssouf', '9780000000005', 'Editions Exemple', '2017', 'Français', 'Poésie', 'Poèmes de démonstration.', '', 'Institut_Francais', 'Adulte - 841.9 YOU', 0),
  ('Nouveaux horizons', 'Fatou Ahmed', '9780000000006', 'Editions Exemple', '2022', 'Français', 'Roman', 'Roman fictif de démonstration.', '', 'Institut_Francais', 'Adulte - 843 AHM', 0),
  ('Les étoiles de la nuit', 'Ibrahim Said', '9780000000007', 'Editions Exemple', '2016', 'Français', 'Jeunesse', 'Conte fictif pour jeunes lecteurs.', '', 'Institut_Francais', 'Jeunesse - 843.9 SAI', 0),
  ('Dictionnaire illustré', 'Lina Mohamed', '9780000000008', 'Editions Exemple', '2020', 'Français', 'Référence', 'Dictionnaire illustré de démonstration.', '', 'Institut_Francais', 'Scolaire - 403 MOH', 0),
  ('Manga les deux lunes', 'Ken Arai', '9780000000009', 'Editions Exemple', '2023', 'Français', 'Manga', 'Manga fictif de démonstration.', '', 'Institut_Francais', 'Manga - 741.5 ARA', 0),
  ('La science au quotidien', 'Paul Martin', '9780000000010', 'Editions Exemple', '2015', 'Français', 'Science', 'Introduction fictive aux sciences.', '', 'Institut_Francais', 'Adolescent - 500 MAR', 0),
  ('Voyage sur les routes', 'Leila Noor', '9780000000011', 'Editions Exemple', '2019', 'Français', 'Voyage', 'Carnet fictif de voyage.', '', 'Institut_Francais', 'Adulte - 916.76 NOO', 0),
  ('Le jardin secret', 'Marie Dubois', '9780000000012', 'Editions Exemple', '2018', 'Français', 'Roman', 'Roman fictif de démonstration.', '', 'Institut_Francais', 'Adulte - 843 DUB', 0),
  ('Histoire ancienne', 'Omar Farah', '9780000000013', 'Editions Exemple', '2014', 'Français', 'Histoire', 'Présentation fictive de faits anciens.', '', 'Institut_Francais', 'Adulte - 930 FAR', 0),
  ('Philosophie pour tous', 'Camille Rey', '9780000000014', 'Editions Exemple', '2021', 'Français', 'Philosophie', 'Initiation fictive à la philosophie.', '', 'Institut_Francais', 'Adulte - 100 REY', 0),
  ('Cuisine du pays', 'Hawa Ali', '9780000000015', 'Editions Exemple', '2017', 'Français', 'Cuisine', 'Recettes fictives locales.', '', 'Institut_Francais', 'Adulte - 641.56 ALI', 0),
  ('Les petits explorateurs', 'Samira Daoud', '9780000000016', 'Editions Exemple', '2022', 'Français', 'Jeunesse', 'Aventure fictive pour jeunes lecteurs.', '', 'Institut_Francais', 'Jeunesse - 843.9 DAO', 0),
  ('Anglais débutant', 'Helen Brown', '9780000000017', 'Editions Exemple', '2020', 'Anglais', 'Langues', 'Méthode fictive d’anglais.', '', 'Institut_Francais', 'Fonds Anglais - 420 BRO', 0),
  ('Comics métropolitain', 'Alex Morgan', '9780000000018', 'Editions Exemple', '2019', 'Français', 'Comics', 'Bande dessinée fictive.', '', 'Institut_Francais', 'Comics - 741.5 MOR', 0),
  ('Mathématiques faciles', 'Jean Petit', '9780000000019', 'Editions Exemple', '2016', 'Français', 'Scolaire', 'Cahier fictif de mathématiques.', '', 'Institut_Francais', 'Scolaire - 510 PET', 0),
  ('Les saisons', 'Chantal Blanc', '9780000000020', 'Editions Exemple', '2018', 'Français', 'Nature', 'Découverte fictive des saisons.', '', 'Institut_Francais', 'Jeunesse - 508 BLA', 0),
  ('Portraits de famille', 'Mariam Yassin', '9780000000021', 'Editions Exemple', '2021', 'Français', 'Roman', 'Roman fictif familial.', '', 'Institut_Francais', 'Adulte - 843 YAS', 0),
  ('Enquête au port', 'David Leroy', '9780000000022', 'Editions Exemple', '2022', 'Français', 'Policier', 'Roman policier fictif.', '', 'Institut_Francais', 'Adulte - 843 LER', 0),
  ('Mon premier atlas', 'Sophie Noir', '9780000000023', 'Editions Exemple', '2017', 'Français', 'Jeunesse', 'Atlas fictif pour enfants.', '', 'Institut_Francais', 'Jeunesse - 912 NOI', 0),
  ('Biologie illustrée', 'Pierre Simon', '9780000000024', 'Editions Exemple', '2015', 'Français', 'Science', 'Introduction fictive à la biologie.', '', 'Institut_Francais', 'Adolescent - 570 SIM', 0),
  ('Contes du désert', 'Fatima Aden', '9780000000025', 'Editions Exemple', '2019', 'Français', 'Contes', 'Recueil fictif de contes du désert.', '', 'Institut_Francais', 'Fonds local - FL 398.21 ADE', 0),
  ('Mémoire universitaire', 'Ahmed Djama', '9780000000026', 'Université de test', '2020', 'Français', 'Université', 'Document universitaire fictif.', '', 'UD', 'UD-Balballa', 0),
  ('Introduction au droit', 'Nadia Moussa', '9780000000027', 'Université de test', '2019', 'Français', 'Droit', 'Cours fictif introductif.', '', 'UD', NULL, 0),
  ('Microéconomie', 'Issa Robleh', '9780000000028', 'Université de test', '2021', 'Français', 'Économie', 'Cours fictif de microéconomie.', '', 'UD', 'UD-Balballa', 0),
  ('Statistiques appliquées', 'Rania Saleh', '9780000000029', 'Université de test', '2022', 'Français', 'Mathématiques', 'Cours fictif de statistiques.', '', 'UD', NULL, 0),
  ('Algorithmes fondamentaux', 'Khalid Omar', '9780000000030', 'Université de test', '2020', 'Français', 'Informatique', 'Introduction fictive aux algorithmes.', '', 'UD', 'UD-Balballa', 0),
  ('Bases de données', 'Mouna Said', '9780000000031', 'Université de test', '2023', 'Français', 'Informatique', 'Cours fictif de bases de données.', '', 'UD', NULL, 0),
  ('Physique générale', 'Yacine Farah', '9780000000032', 'Université de test', '2018', 'Français', 'Physique', 'Cours fictif de physique générale.', '', 'UD', 'UD-Balballa', 0),
  ('Chimie organique', 'Samira Hassan', '9780000000033', 'Université de test', '2019', 'Français', 'Chimie', 'Cours fictif de chimie organique.', '', 'UD', NULL, 0),
  ('Biologie cellulaire', 'Ali Nour', '9780000000034', 'Université de test', '2021', 'Français', 'Biologie', 'Cours fictif de biologie cellulaire.', '', 'UD', 'UD-Balballa', 0),
  ('Géologie régionale', 'Asha Idriss', '9780000000035', 'Université de test', '2017', 'Français', 'Géologie', 'Étude géologique fictive.', '', 'UD', NULL, 0),
  ('Hydrologie', 'Hassan Mahamoud', '9780000000036', 'Université de test', '2020', 'Français', 'Hydrologie', 'Cours fictif d’hydrologie.', '', 'UD', 'UD-Balballa', 0),
  ('Gestion publique', 'Layla Aden', '9780000000037', 'Université de test', '2019', 'Français', 'Gestion', 'Cours fictif de gestion publique.', '', 'UD', NULL, 0),
  ('Comptabilité', 'Omar Youssouf', '9780000000038', 'Université de test', '2018', 'Français', 'Économie', 'Cours fictif de comptabilité.', '', 'UD', 'UD-Balballa', 0),
  ('Marketing', 'Noura Ismail', '9780000000039', 'Université de test', '2022', 'Français', 'Gestion', 'Cours fictif de marketing.', '', 'UD', NULL, 0),
  ('Méthodes de recherche', 'Kader Mohamed', '9780000000040', 'Université de test', '2021', 'Français', 'Recherche', 'Guide fictif de recherche universitaire.', '', 'UD', 'UD-Balballa', 0),
  ('Anglais universitaire', 'John Smith', '9780000000041', 'Université de test', '2020', 'Anglais', 'Langues', 'Méthode fictive d’anglais universitaire.', '', 'UD', NULL, 0),
  ('Grammaire arabe', 'Maha Ali', '9780000000042', 'Université de test', '2016', 'Arabe', 'Langues', 'Cours fictif de grammaire arabe.', '', 'UD', 'UD-Balballa', 0),
  ('Histoire locale', 'Hussein Omar', '9780000000043', 'Université de test', '2019', 'Français', 'Histoire', 'Étude fictive de l’histoire locale.', '', 'UD', NULL, 0),
  ('Anthropologie', 'Fatma Said', '9780000000044', 'Université de test', '2018', 'Français', 'Anthropologie', 'Cours fictif d’anthropologie.', '', 'UD', 'UD-Balballa', 0),
  ('Psychologie sociale', 'Sami Ahmed', '9780000000045', 'Université de test', '2021', 'Français', 'Psychologie', 'Cours fictif de psychologie sociale.', '', 'UD', NULL, 0),
  ('Démographie', 'Rayan Hassan', '9780000000046', 'Université de test', '2017', 'Français', 'Démographie', 'Cours fictif de démographie.', '', 'UD', 'UD-Balballa', 0),
  ('Urbanisme', 'Mona Abdi', '9780000000047', 'Université de test', '2022', 'Français', 'Urbanisme', 'Cours fictif d’urbanisme.', '', 'UD', NULL, 0),
  ('Transport et mobilité', 'Yasin Djibril', '9780000000048', 'Université de test', '2020', 'Français', 'Transport', 'Cours fictif sur les transports.', '', 'UD', 'UD-Balballa', 0),
  ('Énergies renouvelables', 'Noor Ibrahim', '9780000000049', 'Université de test', '2023', 'Français', 'Énergie', 'Cours fictif sur les énergies renouvelables.', '', 'UD', NULL, 0),
  ('Métiers du numérique', 'Idriss Ali', '9780000000050', 'Université de test', '2022', 'Français', 'Informatique', 'Introduction fictive aux métiers du numérique.', '', 'UD', 'UD-Balballa', 0);

INSERT INTO `user`
  (`name`, `email`, `password`, `role`)
VALUES
  ('Fake Admin', 'admin@example.test', '$2b$12$LSlJyi1tlDUKktVUappgR.CWJezNlkisbw9vX7p/qqlalGQeqJjkm', 'admin'),
  ('Fake Member', 'member@example.test', '$2b$12$7iZkYC8kPh09gPCyAWn2Iuso.ABnmb3qT4lBhJXlHGdZGJ0Spj.nC', 'user');
