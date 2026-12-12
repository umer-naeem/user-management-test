-- SQL dump of the user_management database (alternative to running migrations + seeder).
-- Import: mysql -u <user> -p < docs/user_management.sql

CREATE DATABASE IF NOT EXISTS `user_management` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `user_management`;


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `first_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `gender` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `telephone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `age` tinyint unsigned NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`),
  KEY `users_name_index` (`last_name`,`first_name`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Ana','García','ana.garcia@example.com','female','+57 300 123 4567',29,'2026-12-12 18:34:16','2026-12-12 18:34:16'),(2,'Carlos','Rodríguez','carlos.rodriguez@example.com','male','+57 310 555 0101',41,'2026-12-12 18:34:16','2026-12-12 18:34:16'),(3,'Valentina','López','valentina.lopez@example.com','female',NULL,23,'2026-12-12 18:34:16','2026-12-12 18:34:16'),(4,'Santiago','Martínez','santiago.martinez@example.com','male','+57 315 222 3344',35,'2026-12-12 18:34:16','2026-12-12 18:34:16'),(5,'Camila','Hernández','camila.hernandez@example.com','female','+57 320 987 6543',31,'2026-12-12 18:34:16','2026-12-12 18:34:16'),(6,'Mateo','Gómez','mateo.gomez@example.com','male',NULL,19,'2026-12-12 18:34:16','2026-12-12 18:34:16'),(7,'Alex','Morgan','alex.morgan@example.com','other','+1 (415) 555-0199',27,'2026-12-12 18:34:16','2026-12-12 18:34:16'),(8,'Sofía','Díaz','sofia.diaz@example.com','female','+57 301 444 5566',52,'2026-12-12 18:34:16','2026-12-12 18:34:16'),(9,'Ahmed','Khan','ahmed.khan@example.com','male','+92 300 1234567',33,'2026-12-12 18:34:16','2026-12-12 18:34:16'),(10,'Fatima','Ali','fatima.ali@example.com','female','+92 321 7654321',26,'2026-12-12 18:34:16','2026-12-12 18:34:16'),(11,'Daniel','Torres','daniel.torres@example.com','male','+57 312 666 7788',45,'2026-12-12 18:34:16','2026-12-12 18:34:16'),(12,'Isabella','Ramírez','isabella.ramirez@example.com','female',NULL,38,'2026-12-12 18:34:16','2026-12-12 18:34:16');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

