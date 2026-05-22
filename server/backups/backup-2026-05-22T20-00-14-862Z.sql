/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19-11.4.10-MariaDB, for Linux (x86_64)
--
-- Host: db    Database: nexus_db
-- ------------------------------------------------------
-- Server version	10.11.16-MariaDB-ubu2204

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*M!100616 SET @OLD_NOTE_VERBOSITY=@@NOTE_VERBOSITY, NOTE_VERBOSITY=0 */;

--
-- Table structure for table `_prisma_migrations`
--

DROP TABLE IF EXISTS `_prisma_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `_prisma_migrations` (
  `id` varchar(36) NOT NULL,
  `checksum` varchar(64) NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `migration_name` varchar(255) NOT NULL,
  `logs` text DEFAULT NULL,
  `rolled_back_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `applied_steps_count` int(10) unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `_prisma_migrations`
--

LOCK TABLES `_prisma_migrations` WRITE;
/*!40000 ALTER TABLE `_prisma_migrations` DISABLE KEYS */;
INSERT INTO `_prisma_migrations` VALUES
('00801554-ec40-4a4e-bd87-680c0011c6bc','0a3728ecd8532f979804f3fa754f7d9cb770e39e041ea39eade1608cea92f8a7','2026-05-11 11:44:41.462','20260419162210_add_expense_audit_actions',NULL,NULL,'2026-05-11 11:44:41.344',1),
('1de14e49-5f47-4ee7-a0ec-1013a71afa44','451c61106709dee8a6a9e8680c22c7dcb76bc7812ef09861e71b828ec4efe1f6','2026-05-11 11:44:41.177','20260419160050_add_missing_enum_values',NULL,NULL,'2026-05-11 11:44:41.062',1),
('1f2a6bbd-a2c6-4575-a7d5-2ca4c552183f','85a82df08a1d706de841604e69583c0ecac7f56e7b3852c39b02e73486875ee1','2026-05-11 11:44:41.833','20260420011517_sync_schema_final',NULL,NULL,'2026-05-11 11:44:41.556',1),
('28d23871-a89a-466d-8eee-f96756b9f32b','472f78cc9d81b3f7a947fb821299c13feea57897d1e287d448c3710c51d2224d','2026-05-11 11:44:41.059','20260419155450_init',NULL,NULL,'2026-05-11 11:44:36.708',1),
('355c6f30-79b4-4c2b-a23b-73025e70a803','8b5401369d428a00502e23958ccb5b2e57da38ab8244a7cfb865e3838eb744c1','2026-05-11 11:44:41.258','20260419160538_add_register_to_audit_action',NULL,NULL,'2026-05-11 11:44:41.179',1),
('53999683-89c9-4205-8710-8e9d38d8f72c','42677646eb97146566152183810ef73050e35b6b8c6e78a9a31c97dc8cde7bcb','2026-05-11 11:44:44.874','20260427120711_add_status_fields',NULL,NULL,'2026-05-11 11:44:44.697',1),
('6b3a3e46-4b12-4b33-89ed-da5d5f0e7273','9da1e2b4e21f3608a28e23193a033d5393fb450a0f5cba475fbc0f4c1f47f670','2026-05-11 11:44:41.554','20260419163020_simplify_audit_logs',NULL,NULL,'2026-05-11 11:44:41.468',1),
('79d2b2f1-006a-42dd-9e5a-1b5ef460a8e3','66b51c6caf85d15b164ea264790990934d8597a9ce981775f7034b405ae15ba7','2026-05-11 11:44:41.341','20260419161316_add_customer_audit_actions',NULL,NULL,'2026-05-11 11:44:41.261',1),
('9a6f2678-17c7-4d7d-b6d2-71ed9c888799','81a2c6f5ee2482bf81d1a3c1ed5c2aeb1742f939b8e6f02166983d86b8b8f800','2026-05-11 11:44:45.161','20260427185404_add_income_expense_audit_actions',NULL,NULL,'2026-05-11 11:44:45.082',1),
('a5368a36-aa88-451f-92da-9e3d2b56c11f','ff55079c5938532d202e702ebffa815984e4aa4af6881ae6baa93e7b75b92244','2026-05-11 11:44:44.647','20260424205741_add_sale_description',NULL,NULL,'2026-05-11 11:44:41.836',1),
('d85fd62c-3051-4acc-81de-219dc09fbd25','d8d0ac12b3f04878426076deceab3cdcabeab7d6b977a9688f69f1343ccdeffd','2026-05-11 11:44:44.694','20260425124742_add_employee_financial_fields',NULL,NULL,'2026-05-11 11:44:44.650',1),
('df9916b1-e2ae-4637-8a69-f41f74405c96','acd6197dfa9d73707548bac4bf11bc114d8c6648279405435353ce062f72ea89','2026-05-11 11:44:44.919','20260427121646_add_tiered_commission_fields',NULL,NULL,'2026-05-11 11:44:44.876',1),
('e32a98e0-4cf0-4e43-af6e-7de81f9176f5','6026cde89187f352febcf1f8f1e7a0321f2876c8b3d643e25e5ccf669ad02d93','2026-05-11 11:44:45.080','20260427141934_super_admin_and_packages',NULL,NULL,'2026-05-11 11:44:44.921',1);
/*!40000 ALTER TABLE `_prisma_migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `company_id` int(11) NOT NULL,
  `employee_id` int(11) NOT NULL,
  `action` enum('LOGIN','LOGOUT','REGISTER','EMPLOYEE_CREATE','EMPLOYEE_UPDATE','EMPLOYEE_DELETE','SALE_CREATE','SALE_UPDATE','SALE_DELETE','PURCHASE_CREATE','EXPENSE_CREATE','EXPENSE_DELETE','INCOME_CREATE','INCOME_DELETE','PRICE_UPDATE','STOCK_ADJUSTMENT','REPORT_EXPORT') NOT NULL,
  `entity` varchar(191) NOT NULL,
  `entity_id` int(11) DEFAULT NULL,
  `old_value` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`old_value`)),
  `new_value` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`new_value`)),
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `audit_logs_company_id_created_at_idx` (`company_id`,`created_at`),
  KEY `audit_logs_employee_id_idx` (`employee_id`),
  CONSTRAINT `audit_logs_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `audit_logs_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=62 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES
(55,12,13,'LOGIN','Employee',13,NULL,NULL,'2026-05-19 14:13:04.302'),
(56,12,13,'PURCHASE_CREATE','Purchase',34,NULL,'{\"total_amount\":41022,\"paid_tl\":0}','2026-05-19 14:14:25.504'),
(57,12,13,'PURCHASE_CREATE','Purchase',35,NULL,'{\"total_amount\":50000,\"paid_tl\":0}','2026-05-19 14:14:45.786'),
(58,12,13,'PURCHASE_CREATE','Purchase',36,NULL,'{\"total_amount\":55000,\"paid_tl\":55000}','2026-05-19 14:15:16.209'),
(59,12,13,'PURCHASE_CREATE','Purchase',37,NULL,'{\"total_amount\":51961.2,\"paid_tl\":0}','2026-05-19 14:15:36.264'),
(60,12,13,'SALE_CREATE','Sale',19,NULL,'{\"total_amount\":55000,\"profit\":3038.800000000003}','2026-05-19 14:16:18.362'),
(61,12,13,'STOCK_ADJUSTMENT','Purchase',34,'{\"status\":\"COMPLETED\"}','{\"status\":\"CANCELLED\"}','2026-05-21 14:15:03.556');
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bulk_products`
--

DROP TABLE IF EXISTS `bulk_products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `bulk_products` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `company_id` int(11) NOT NULL,
  `barcode` varchar(191) DEFAULT NULL,
  `brand` varchar(191) NOT NULL,
  `model` varchar(191) DEFAULT NULL,
  `category` varchar(191) DEFAULT NULL,
  `quantity` int(11) NOT NULL DEFAULT 0,
  `purchase_price` decimal(12,2) NOT NULL,
  `selling_price` decimal(12,2) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `bulk_products_company_id_barcode_key` (`company_id`,`barcode`),
  KEY `bulk_products_company_id_brand_model_idx` (`company_id`,`brand`,`model`),
  KEY `bulk_products_company_id_category_idx` (`company_id`,`category`),
  CONSTRAINT `bulk_products_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bulk_products`
--

LOCK TABLES `bulk_products` WRITE;
/*!40000 ALTER TABLE `bulk_products` DISABLE KEYS */;
/*!40000 ALTER TABLE `bulk_products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `carousel_slides`
--

DROP TABLE IF EXISTS `carousel_slides`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `carousel_slides` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `company_id` int(11) NOT NULL,
  `title` varchar(191) DEFAULT NULL,
  `description` varchar(191) DEFAULT NULL,
  `image_url` varchar(191) NOT NULL,
  `link_url` varchar(191) DEFAULT NULL,
  `order` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `carousel_slides_company_id_idx` (`company_id`),
  CONSTRAINT `carousel_slides_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `carousel_slides`
--

LOCK TABLES `carousel_slides` WRITE;
/*!40000 ALTER TABLE `carousel_slides` DISABLE KEYS */;
/*!40000 ALTER TABLE `carousel_slides` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cash_registers`
--

DROP TABLE IF EXISTS `cash_registers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `cash_registers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `company_id` int(11) NOT NULL,
  `balance` decimal(12,2) NOT NULL DEFAULT 0.00,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `cash_registers_company_id_key` (`company_id`),
  CONSTRAINT `cash_registers_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cash_registers`
--

LOCK TABLES `cash_registers` WRITE;
/*!40000 ALTER TABLE `cash_registers` DISABLE KEYS */;
INSERT INTO `cash_registers` VALUES
(12,12,0.00,'2026-05-19 14:12:54.033','2026-05-19 14:16:18.350');
/*!40000 ALTER TABLE `cash_registers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cash_transactions`
--

DROP TABLE IF EXISTS `cash_transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `cash_transactions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `company_id` int(11) NOT NULL,
  `cash_register_id` int(11) NOT NULL,
  `type` enum('SALE_INCOME','PURCHASE_PAYMENT','EXPENSE_OUT','CUSTOMER_PAYMENT','SUPPLIER_PAYMENT','REFUND_OUT','OTHER_INCOME') NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `reference_id` int(11) DEFAULT NULL,
  `description` varchar(191) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `cash_transactions_company_id_created_at_idx` (`company_id`,`created_at`),
  KEY `cash_transactions_cash_register_id_idx` (`cash_register_id`),
  CONSTRAINT `cash_transactions_cash_register_id_fkey` FOREIGN KEY (`cash_register_id`) REFERENCES `cash_registers` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `cash_transactions_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=57 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cash_transactions`
--

LOCK TABLES `cash_transactions` WRITE;
/*!40000 ALTER TABLE `cash_transactions` DISABLE KEYS */;
INSERT INTO `cash_transactions` VALUES
(52,12,12,'PURCHASE_PAYMENT',0.00,34,'Alım #34 (0 USD)','2026-05-19 14:14:25.501'),
(53,12,12,'PURCHASE_PAYMENT',0.00,35,'Alım #35','2026-05-19 14:14:45.785'),
(54,12,12,'PURCHASE_PAYMENT',55000.00,36,'Alım #36','2026-05-19 14:15:16.203'),
(55,12,12,'PURCHASE_PAYMENT',0.00,37,'Alım #37 (0 USD)','2026-05-19 14:15:36.262'),
(56,12,12,'SALE_INCOME',55000.00,19,'Satış #19','2026-05-19 14:16:18.353');
/*!40000 ALTER TABLE `cash_transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `commission_rules`
--

DROP TABLE IF EXISTS `commission_rules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `commission_rules` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `company_id` int(11) NOT NULL,
  `name` varchar(191) NOT NULL,
  `min_profit` decimal(12,2) NOT NULL,
  `type` enum('PERCENTAGE','STATIC','TIERED','DAILY_PROFIT_PERCENTAGE') NOT NULL,
  `value` decimal(12,2) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `employee_id` int(11) DEFAULT NULL,
  `step_amount` decimal(12,2) DEFAULT NULL,
  `step_value` decimal(12,2) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `commission_rules_company_id_is_active_idx` (`company_id`,`is_active`),
  KEY `commission_rules_employee_id_idx` (`employee_id`),
  CONSTRAINT `commission_rules_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `commission_rules_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `commission_rules`
--

LOCK TABLES `commission_rules` WRITE;
/*!40000 ALTER TABLE `commission_rules` DISABLE KEYS */;
/*!40000 ALTER TABLE `commission_rules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `commissions`
--

DROP TABLE IF EXISTS `commissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `commissions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `employee_id` int(11) NOT NULL,
  `sale_id` int(11) NOT NULL,
  `rule_id` int(11) DEFAULT NULL,
  `rule_snapshot` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`rule_snapshot`)),
  `amount` decimal(12,2) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `commissions_employee_id_idx` (`employee_id`),
  KEY `commissions_rule_id_fkey` (`rule_id`),
  KEY `commissions_sale_id_idx` (`sale_id`),
  CONSTRAINT `commissions_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `commissions_rule_id_fkey` FOREIGN KEY (`rule_id`) REFERENCES `commission_rules` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `commissions_sale_id_fkey` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `commissions`
--

LOCK TABLES `commissions` WRITE;
/*!40000 ALTER TABLE `commissions` DISABLE KEYS */;
/*!40000 ALTER TABLE `commissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `companies`
--

DROP TABLE IF EXISTS `companies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `companies` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(191) NOT NULL,
  `subdomain` varchar(191) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `package_id` int(11) DEFAULT NULL,
  `subscription_ends_at` datetime(3) DEFAULT NULL,
  `usd_rate` decimal(10,4) NOT NULL DEFAULT 0.0000,
  PRIMARY KEY (`id`),
  UNIQUE KEY `companies_subdomain_key` (`subdomain`),
  KEY `companies_package_id_fkey` (`package_id`),
  CONSTRAINT `companies_package_id_fkey` FOREIGN KEY (`package_id`) REFERENCES `packages` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `companies`
--

LOCK TABLES `companies` WRITE;
/*!40000 ALTER TABLE `companies` DISABLE KEYS */;
INSERT INTO `companies` VALUES
(12,'Aksesuar Dünyası','aksesuar','2026-05-19 14:12:54.020','2026-05-19 14:13:49.333',NULL,1,1,NULL,45.5800);
/*!40000 ALTER TABLE `companies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customer_ledgers`
--

DROP TABLE IF EXISTS `customer_ledgers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `customer_ledgers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `company_id` int(11) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `type` enum('SALARY','SALARY_PAYMENT','COMMISSION','ADVANCE','EXPENSE','SALE','CUSTOMER_PAYMENT','RETURN','ADJUSTMENT') NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `reference_id` int(11) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `customer_ledgers_company_id_created_at_idx` (`company_id`,`created_at`),
  KEY `customer_ledgers_customer_id_idx` (`customer_id`),
  CONSTRAINT `customer_ledgers_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `customer_ledgers_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=52 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customer_ledgers`
--

LOCK TABLES `customer_ledgers` WRITE;
/*!40000 ALTER TABLE `customer_ledgers` DISABLE KEYS */;
INSERT INTO `customer_ledgers` VALUES
(48,12,11,'RETURN',-55000.00,36,'Alım #36','2026-05-19 14:15:16.189'),
(49,12,11,'CUSTOMER_PAYMENT',55000.00,36,'Alım #36 Ödemesi','2026-05-19 14:15:16.192'),
(50,12,11,'SALE',55000.00,19,'Satış #19','2026-05-19 14:16:18.340'),
(51,12,11,'CUSTOMER_PAYMENT',-55000.00,19,'Satış #19 Peşinat','2026-05-19 14:16:18.343');
/*!40000 ALTER TABLE `customer_ledgers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customers`
--

DROP TABLE IF EXISTS `customers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `customers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `company_id` int(11) NOT NULL,
  `name` varchar(191) NOT NULL,
  `phone` varchar(191) NOT NULL,
  `identity_no` varchar(191) DEFAULT NULL,
  `balance` decimal(12,2) NOT NULL DEFAULT 0.00,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `customers_company_id_phone_key` (`company_id`,`phone`),
  KEY `customers_company_id_name_idx` (`company_id`,`name`),
  CONSTRAINT `customers_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customers`
--

LOCK TABLES `customers` WRITE;
/*!40000 ALTER TABLE `customers` DISABLE KEYS */;
INSERT INTO `customers` VALUES
(11,12,'Samet Sezer','0552 240 35 35','24148192054',0.00,'2026-05-19 14:15:11.828','2026-05-19 14:15:11.828',NULL);
/*!40000 ALTER TABLE `customers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employee_ledgers`
--

DROP TABLE IF EXISTS `employee_ledgers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `employee_ledgers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `employee_id` int(11) NOT NULL,
  `company_id` int(11) NOT NULL,
  `type` enum('SALARY','SALARY_PAYMENT','COMMISSION','ADVANCE','EXPENSE','SALE','CUSTOMER_PAYMENT','RETURN','ADJUSTMENT') NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `reference_id` int(11) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `employee_ledgers_company_id_created_at_idx` (`company_id`,`created_at`),
  KEY `employee_ledgers_employee_id_idx` (`employee_id`),
  KEY `employee_ledgers_company_id_idx` (`company_id`),
  CONSTRAINT `employee_ledgers_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `employee_ledgers_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employee_ledgers`
--

LOCK TABLES `employee_ledgers` WRITE;
/*!40000 ALTER TABLE `employee_ledgers` DISABLE KEYS */;
/*!40000 ALTER TABLE `employee_ledgers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employees`
--

DROP TABLE IF EXISTS `employees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `employees` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `company_id` int(11) NOT NULL,
  `name` varchar(191) NOT NULL,
  `email` varchar(191) NOT NULL,
  `password_hash` varchar(191) NOT NULL,
  `role` enum('ADMIN','MANAGER','STAFF') NOT NULL DEFAULT 'STAFF',
  `status` enum('ACTIVE','INACTIVE','SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
  `last_login_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  `advance_balance` decimal(12,2) NOT NULL DEFAULT 0.00,
  `commission_balance` decimal(12,2) NOT NULL DEFAULT 0.00,
  `salary` decimal(12,2) NOT NULL DEFAULT 0.00,
  `balance` decimal(12,2) NOT NULL DEFAULT 0.00,
  `employment_date` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `employees_company_id_email_key` (`company_id`,`email`),
  KEY `employees_company_id_role_idx` (`company_id`,`role`),
  CONSTRAINT `employees_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employees`
--

LOCK TABLES `employees` WRITE;
/*!40000 ALTER TABLE `employees` DISABLE KEYS */;
INSERT INTO `employees` VALUES
(13,12,'Aksesuar Senior Admin','admin@aksesuar.com','$2b$10$MwABP29lfPdpFBR6MXnqe.tGxF0mxWHnDJ2sEUrvDkNIIBmAPIvMy','ADMIN','ACTIVE','2026-05-19 14:13:04.280','2026-05-19 14:12:54.043','2026-05-19 14:13:04.290',NULL,0.00,0.00,0.00,0.00,NULL);
/*!40000 ALTER TABLE `employees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `expenses`
--

DROP TABLE IF EXISTS `expenses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `expenses` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `company_id` int(11) NOT NULL,
  `employee_id` int(11) DEFAULT NULL,
  `title` varchar(191) NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `category` varchar(191) NOT NULL DEFAULT 'GENEL',
  `description` varchar(191) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  `usd_rate` decimal(10,4) NOT NULL DEFAULT 0.0000,
  `amount_usd` decimal(12,2) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `expenses_company_id_created_at_idx` (`company_id`,`created_at`),
  KEY `expenses_employee_id_fkey` (`employee_id`),
  CONSTRAINT `expenses_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `expenses_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `expenses`
--

LOCK TABLES `expenses` WRITE;
/*!40000 ALTER TABLE `expenses` DISABLE KEYS */;
INSERT INTO `expenses` VALUES
(7,12,13,'Alım Gideri #36',55000.00,'ALIM','Müşteri: Samet Sezer','2026-05-19 14:15:16.207','2026-05-19 14:15:16.207',NULL,45.5800,NULL);
/*!40000 ALTER TABLE `expenses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `incomes`
--

DROP TABLE IF EXISTS `incomes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `incomes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `company_id` int(11) NOT NULL,
  `employee_id` int(11) DEFAULT NULL,
  `title` varchar(191) NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `category` varchar(191) NOT NULL DEFAULT 'GENEL',
  `description` varchar(191) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  `usd_rate` decimal(10,4) NOT NULL DEFAULT 0.0000,
  `amount_usd` decimal(12,2) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `incomes_company_id_created_at_idx` (`company_id`,`created_at`),
  KEY `incomes_employee_id_fkey` (`employee_id`),
  CONSTRAINT `incomes_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `incomes_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `incomes`
--

LOCK TABLES `incomes` WRITE;
/*!40000 ALTER TABLE `incomes` DISABLE KEYS */;
INSERT INTO `incomes` VALUES
(17,12,13,'Satış Geliri #19',55000.00,'SATIŞ','Müşteri: Samet Sezer','2026-05-19 14:16:18.355','2026-05-19 14:16:18.355',NULL,45.5800,NULL);
/*!40000 ALTER TABLE `incomes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `packages`
--

DROP TABLE IF EXISTS `packages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `packages` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(191) NOT NULL,
  `price` decimal(12,2) NOT NULL,
  `max_employees` int(11) NOT NULL DEFAULT 1,
  `max_products` int(11) NOT NULL DEFAULT 100,
  `features` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`features`)),
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `packages`
--

LOCK TABLES `packages` WRITE;
/*!40000 ALTER TABLE `packages` DISABLE KEYS */;
INSERT INTO `packages` VALUES
(1,'Profesyonel Paket',99.99,10,1000,NULL,1,'2026-05-11 11:53:12.820','2026-05-11 11:53:12.820');
/*!40000 ALTER TABLE `packages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchase_items`
--

DROP TABLE IF EXISTS `purchase_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchase_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `purchase_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `unit_cost` decimal(12,2) NOT NULL,
  `bulk_product_id` int(11) DEFAULT NULL,
  `returned_quantity` int(11) NOT NULL DEFAULT 0,
  `single_device_id` int(11) DEFAULT NULL,
  `status` enum('NORMAL','RETURNED','PARTIALLY_RETURNED') NOT NULL DEFAULT 'NORMAL',
  PRIMARY KEY (`id`),
  KEY `purchase_items_purchase_id_idx` (`purchase_id`),
  KEY `purchase_items_bulk_product_id_fkey` (`bulk_product_id`),
  KEY `purchase_items_single_device_id_fkey` (`single_device_id`),
  CONSTRAINT `purchase_items_bulk_product_id_fkey` FOREIGN KEY (`bulk_product_id`) REFERENCES `bulk_products` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `purchase_items_purchase_id_fkey` FOREIGN KEY (`purchase_id`) REFERENCES `purchases` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `purchase_items_single_device_id_fkey` FOREIGN KEY (`single_device_id`) REFERENCES `single_devices` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=37 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchase_items`
--

LOCK TABLES `purchase_items` WRITE;
/*!40000 ALTER TABLE `purchase_items` DISABLE KEYS */;
INSERT INTO `purchase_items` VALUES
(33,34,1,41022.00,NULL,0,33,'NORMAL'),
(34,35,1,50000.00,NULL,0,34,'NORMAL'),
(35,36,1,55000.00,NULL,0,35,'NORMAL'),
(36,37,1,51961.20,NULL,0,36,'NORMAL');
/*!40000 ALTER TABLE `purchase_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchases`
--

DROP TABLE IF EXISTS `purchases`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchases` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `company_id` int(11) NOT NULL,
  `employee_id` int(11) NOT NULL,
  `supplier_id` int(11) DEFAULT NULL,
  `customer_id` int(11) DEFAULT NULL,
  `total_amount` decimal(12,2) NOT NULL,
  `paid_amount` decimal(12,2) NOT NULL,
  `trade_id` varchar(191) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `status` enum('COMPLETED','RETURNED','PARTIALLY_RETURNED','CANCELLED') NOT NULL DEFAULT 'COMPLETED',
  `description` text DEFAULT NULL,
  `usd_rate` decimal(10,4) NOT NULL DEFAULT 0.0000,
  `paid_amount_usd` decimal(12,2) DEFAULT NULL,
  `payment_currency` varchar(191) DEFAULT 'TL',
  PRIMARY KEY (`id`),
  UNIQUE KEY `purchases_trade_id_key` (`trade_id`),
  KEY `purchases_company_id_created_at_idx` (`company_id`,`created_at`),
  KEY `purchases_supplier_id_idx` (`supplier_id`),
  KEY `purchases_customer_id_idx` (`customer_id`),
  KEY `purchases_employee_id_fkey` (`employee_id`),
  CONSTRAINT `purchases_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `purchases_cust_rel_fkey` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `purchases_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `purchases_supplier_id_fkey` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=38 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchases`
--

LOCK TABLES `purchases` WRITE;
/*!40000 ALTER TABLE `purchases` DISABLE KEYS */;
INSERT INTO `purchases` VALUES
(34,12,13,12,NULL,41022.00,0.00,NULL,'2026-05-19 14:14:25.466','2026-05-21 14:15:03.553','CANCELLED',NULL,45.5800,0.00,'USD'),
(35,12,13,12,NULL,50000.00,0.00,NULL,'2026-05-19 14:14:45.751','2026-05-19 14:14:45.776','COMPLETED',NULL,45.5800,NULL,'TL'),
(36,12,13,NULL,11,55000.00,55000.00,NULL,'2026-05-19 14:15:16.155','2026-05-19 14:15:16.187','COMPLETED',NULL,45.5800,NULL,'TL'),
(37,12,13,12,NULL,51961.20,0.00,NULL,'2026-05-19 14:15:36.227','2026-05-19 14:15:36.251','COMPLETED',NULL,45.5800,0.00,'USD');
/*!40000 ALTER TABLE `purchases` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `refresh_tokens`
--

DROP TABLE IF EXISTS `refresh_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `refresh_tokens` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `token` varchar(191) NOT NULL,
  `employee_id` int(11) NOT NULL,
  `expires_at` datetime(3) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `refresh_tokens_token_key` (`token`),
  KEY `refresh_tokens_token_idx` (`token`),
  KEY `refresh_tokens_employee_id_idx` (`employee_id`),
  CONSTRAINT `refresh_tokens_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=61 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `refresh_tokens`
--

LOCK TABLES `refresh_tokens` WRITE;
/*!40000 ALTER TABLE `refresh_tokens` DISABLE KEYS */;
INSERT INTO `refresh_tokens` VALUES
(60,'7052211f-33f7-4786-8126-481f878adfdf',13,'2026-05-29 19:50:21.257','2026-05-22 19:50:21.286');
/*!40000 ALTER TABLE `refresh_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `return_items`
--

DROP TABLE IF EXISTS `return_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `return_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `return_id` int(11) NOT NULL,
  `sale_item_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `unit_price` decimal(12,2) NOT NULL,
  `bulk_product_id` int(11) DEFAULT NULL,
  `single_device_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `return_items_return_id_fkey` (`return_id`),
  KEY `return_items_sale_item_id_fkey` (`sale_item_id`),
  KEY `return_items_bulk_product_id_fkey` (`bulk_product_id`),
  KEY `return_items_single_device_id_fkey` (`single_device_id`),
  CONSTRAINT `return_items_bulk_product_id_fkey` FOREIGN KEY (`bulk_product_id`) REFERENCES `bulk_products` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `return_items_return_id_fkey` FOREIGN KEY (`return_id`) REFERENCES `returns` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `return_items_sale_item_id_fkey` FOREIGN KEY (`sale_item_id`) REFERENCES `sale_items` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `return_items_single_device_id_fkey` FOREIGN KEY (`single_device_id`) REFERENCES `single_devices` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `return_items`
--

LOCK TABLES `return_items` WRITE;
/*!40000 ALTER TABLE `return_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `return_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `returns`
--

DROP TABLE IF EXISTS `returns`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `returns` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `company_id` int(11) NOT NULL,
  `sale_id` int(11) NOT NULL,
  `employee_id` int(11) NOT NULL,
  `customer_id` int(11) DEFAULT NULL,
  `total_amount` decimal(12,2) NOT NULL,
  `refund_amount` decimal(12,2) NOT NULL,
  `reason` varchar(191) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `status` enum('COMPLETED','RETURNED','PARTIALLY_RETURNED','CANCELLED') NOT NULL DEFAULT 'COMPLETED',
  `description` text DEFAULT NULL,
  `usd_rate` decimal(10,4) NOT NULL DEFAULT 0.0000,
  PRIMARY KEY (`id`),
  KEY `returns_company_id_idx` (`company_id`),
  KEY `returns_sale_id_idx` (`sale_id`),
  KEY `returns_employee_id_fkey` (`employee_id`),
  KEY `returns_customer_id_fkey` (`customer_id`),
  CONSTRAINT `returns_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `returns_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `returns_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `returns_sale_id_fkey` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `returns`
--

LOCK TABLES `returns` WRITE;
/*!40000 ALTER TABLE `returns` DISABLE KEYS */;
/*!40000 ALTER TABLE `returns` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sale_items`
--

DROP TABLE IF EXISTS `sale_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sale_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `sale_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `unit_price` decimal(12,2) NOT NULL,
  `bulk_product_id` int(11) DEFAULT NULL,
  `returned_quantity` int(11) NOT NULL DEFAULT 0,
  `single_device_id` int(11) DEFAULT NULL,
  `status` enum('NORMAL','RETURNED','PARTIALLY_RETURNED') NOT NULL DEFAULT 'NORMAL',
  PRIMARY KEY (`id`),
  KEY `sale_items_sale_id_idx` (`sale_id`),
  KEY `sale_items_bulk_product_id_fkey` (`bulk_product_id`),
  KEY `sale_items_single_device_id_fkey` (`single_device_id`),
  CONSTRAINT `sale_items_bulk_product_id_fkey` FOREIGN KEY (`bulk_product_id`) REFERENCES `bulk_products` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `sale_items_sale_id_fkey` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `sale_items_single_device_id_fkey` FOREIGN KEY (`single_device_id`) REFERENCES `single_devices` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sale_items`
--

LOCK TABLES `sale_items` WRITE;
/*!40000 ALTER TABLE `sale_items` DISABLE KEYS */;
INSERT INTO `sale_items` VALUES
(19,19,1,55000.00,NULL,0,36,'NORMAL');
/*!40000 ALTER TABLE `sale_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sales`
--

DROP TABLE IF EXISTS `sales`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sales` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `company_id` int(11) NOT NULL,
  `employee_id` int(11) NOT NULL,
  `customer_id` int(11) DEFAULT NULL,
  `total_amount` decimal(12,2) NOT NULL,
  `paid_amount` decimal(12,2) NOT NULL,
  `profit` decimal(12,2) NOT NULL,
  `trade_id` varchar(191) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `description` text DEFAULT NULL,
  `status` enum('COMPLETED','RETURNED','PARTIALLY_RETURNED','CANCELLED') NOT NULL DEFAULT 'COMPLETED',
  `supplier_amount` decimal(12,2) DEFAULT NULL,
  `supplier_id` int(11) DEFAULT NULL,
  `usd_rate` decimal(10,4) NOT NULL DEFAULT 0.0000,
  `paid_amount_usd` decimal(12,2) DEFAULT NULL,
  `payment_currency` varchar(191) DEFAULT 'TL',
  `card_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `cash_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  PRIMARY KEY (`id`),
  UNIQUE KEY `sales_trade_id_key` (`trade_id`),
  KEY `sales_company_id_created_at_idx` (`company_id`,`created_at`),
  KEY `sales_employee_id_idx` (`employee_id`),
  KEY `sales_customer_id_idx` (`customer_id`),
  KEY `sales_supplier_id_fkey` (`supplier_id`),
  CONSTRAINT `sales_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `sales_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `sales_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `sales_supplier_id_fkey` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sales`
--

LOCK TABLES `sales` WRITE;
/*!40000 ALTER TABLE `sales` DISABLE KEYS */;
INSERT INTO `sales` VALUES
(19,12,13,11,55000.00,55000.00,3038.80,NULL,'2026-05-19 14:16:18.315','2026-05-19 14:16:18.315','IBAN: TR251555252252525252435','COMPLETED',NULL,NULL,45.5800,NULL,'TL',20000.00,35000.00);
/*!40000 ALTER TABLE `sales` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `single_devices`
--

DROP TABLE IF EXISTS `single_devices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `single_devices` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `company_id` int(11) NOT NULL,
  `imei` varchar(191) DEFAULT NULL,
  `name` varchar(191) NOT NULL,
  `specs` varchar(191) DEFAULT NULL,
  `battery_health` int(11) DEFAULT NULL,
  `device_condition` enum('NEW','USED','DISPLAY') NOT NULL DEFAULT 'USED',
  `condition_note` text DEFAULT NULL,
  `status` enum('IN_STOCK','SOLD','REPAIR','RETURNED') NOT NULL DEFAULT 'IN_STOCK',
  `purchase_price` decimal(12,2) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  `capacity` varchar(191) DEFAULT NULL,
  `color` varchar(191) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `has_box` tinyint(1) NOT NULL DEFAULT 0,
  `image_urls` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`image_urls`)),
  `is_showcase` tinyint(1) NOT NULL DEFAULT 0,
  `selling_price` decimal(12,2) DEFAULT NULL,
  `warranty` varchar(191) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `single_devices_company_id_imei_key` (`company_id`,`imei`),
  KEY `single_devices_company_id_status_idx` (`company_id`,`status`),
  KEY `single_devices_company_id_imei_idx` (`company_id`,`imei`),
  CONSTRAINT `single_devices_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=37 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `single_devices`
--

LOCK TABLES `single_devices` WRITE;
/*!40000 ALTER TABLE `single_devices` DISABLE KEYS */;
INSERT INTO `single_devices` VALUES
(33,12,'1522525','İphone 16 Pro',NULL,92,'USED','İyi','IN_STOCK',41022.00,'2026-05-19 14:14:25.471','2026-05-21 14:15:03.526','2026-05-21 14:15:03.514','256GB',NULL,NULL,0,NULL,0,NULL,'12'),
(34,12,'252525','İphone 15 Pro',NULL,92,'USED','İyi','IN_STOCK',50000.00,'2026-05-19 14:14:45.755','2026-05-19 14:14:45.766',NULL,'512GB',NULL,NULL,0,NULL,0,NULL,'12'),
(35,12,'12525252_deleted_1779375547625','İphone 16 Pro',NULL,94,'USED','İyi','SOLD',55000.00,'2026-05-19 14:15:16.161','2026-05-21 14:59:07.629','2026-05-21 14:59:07.625','512GB',NULL,NULL,0,NULL,0,NULL,'12'),
(36,12,'2525225','İphone 15 Pro Max',NULL,92,'USED','İyi','SOLD',51961.20,'2026-05-19 14:15:36.234','2026-05-19 14:16:18.331',NULL,'512GB',NULL,NULL,0,NULL,0,NULL,'12');
/*!40000 ALTER TABLE `single_devices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stock_movements`
--

DROP TABLE IF EXISTS `stock_movements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `stock_movements` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `company_id` int(11) NOT NULL,
  `type` enum('IN','OUT','ADJUSTMENT') NOT NULL,
  `quantity` int(11) NOT NULL,
  `reason` varchar(191) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `bulk_product_id` int(11) DEFAULT NULL,
  `single_device_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `stock_movements_company_id_created_at_idx` (`company_id`,`created_at`),
  KEY `stock_movements_bulk_product_id_idx` (`bulk_product_id`),
  KEY `stock_movements_single_device_id_idx` (`single_device_id`),
  CONSTRAINT `stock_movements_bulk_product_id_fkey` FOREIGN KEY (`bulk_product_id`) REFERENCES `bulk_products` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `stock_movements_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `stock_movements_single_device_id_fkey` FOREIGN KEY (`single_device_id`) REFERENCES `single_devices` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=68 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stock_movements`
--

LOCK TABLES `stock_movements` WRITE;
/*!40000 ALTER TABLE `stock_movements` DISABLE KEYS */;
INSERT INTO `stock_movements` VALUES
(59,12,'IN',1,'Alım #34: Önder üzerinden alındı','2026-05-19 14:14:25.481',NULL,33),
(60,12,'IN',1,'Alım #35: Önder üzerinden alındı','2026-05-19 14:14:45.771',NULL,34),
(61,12,'IN',1,'Alım #36: Samet Sezer üzerinden alındı','2026-05-19 14:15:16.183',NULL,35),
(62,12,'IN',1,'Alım #37: Önder üzerinden alındı','2026-05-19 14:15:36.247',NULL,36),
(63,12,'OUT',1,'Satış #19: Samet Sezer kişisine satıldı','2026-05-19 14:16:18.334',NULL,36),
(64,12,'OUT',1,'Alım İptali #34','2026-05-21 14:15:03.537',NULL,33),
(65,12,'OUT',1,'Ürün sistemden silindi (Soft Delete)','2026-05-21 14:19:54.836',NULL,35),
(66,12,'IN',1,'Silinen ürün geri yüklendi (Restored)','2026-05-21 14:58:54.552',NULL,35),
(67,12,'OUT',1,'Ürün sistemden silindi (Soft Delete)','2026-05-21 14:59:07.611',NULL,35);
/*!40000 ALTER TABLE `stock_movements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `supplier_return_items`
--

DROP TABLE IF EXISTS `supplier_return_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `supplier_return_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `supplier_return_id` int(11) NOT NULL,
  `purchase_item_id` int(11) DEFAULT NULL,
  `bulk_product_id` int(11) DEFAULT NULL,
  `single_device_id` int(11) DEFAULT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `unit_price` decimal(12,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `supplier_return_items_supplier_return_id_fkey` (`supplier_return_id`),
  KEY `supplier_return_items_purchase_item_id_fkey` (`purchase_item_id`),
  KEY `supplier_return_items_bulk_product_id_fkey` (`bulk_product_id`),
  KEY `supplier_return_items_single_device_id_fkey` (`single_device_id`),
  CONSTRAINT `supplier_return_items_bulk_product_id_fkey` FOREIGN KEY (`bulk_product_id`) REFERENCES `bulk_products` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `supplier_return_items_purchase_item_id_fkey` FOREIGN KEY (`purchase_item_id`) REFERENCES `purchase_items` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `supplier_return_items_single_device_id_fkey` FOREIGN KEY (`single_device_id`) REFERENCES `single_devices` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `supplier_return_items_supplier_return_id_fkey` FOREIGN KEY (`supplier_return_id`) REFERENCES `supplier_returns` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `supplier_return_items`
--

LOCK TABLES `supplier_return_items` WRITE;
/*!40000 ALTER TABLE `supplier_return_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `supplier_return_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `supplier_returns`
--

DROP TABLE IF EXISTS `supplier_returns`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `supplier_returns` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `company_id` int(11) NOT NULL,
  `supplier_id` int(11) NOT NULL,
  `employee_id` int(11) NOT NULL,
  `purchase_id` int(11) DEFAULT NULL,
  `total_amount` decimal(12,2) NOT NULL,
  `received_amount` decimal(12,2) NOT NULL,
  `reason` varchar(191) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `status` enum('COMPLETED','RETURNED','PARTIALLY_RETURNED','CANCELLED') NOT NULL DEFAULT 'COMPLETED',
  `description` text DEFAULT NULL,
  `received_currency` varchar(191) NOT NULL DEFAULT 'TL',
  `usd_rate` decimal(10,4) NOT NULL DEFAULT 0.0000,
  PRIMARY KEY (`id`),
  KEY `supplier_returns_company_id_idx` (`company_id`),
  KEY `supplier_returns_supplier_id_idx` (`supplier_id`),
  KEY `supplier_returns_employee_id_fkey` (`employee_id`),
  KEY `supplier_returns_purchase_id_fkey` (`purchase_id`),
  CONSTRAINT `supplier_returns_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `supplier_returns_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `supplier_returns_purchase_id_fkey` FOREIGN KEY (`purchase_id`) REFERENCES `purchases` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `supplier_returns_supplier_id_fkey` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `supplier_returns`
--

LOCK TABLES `supplier_returns` WRITE;
/*!40000 ALTER TABLE `supplier_returns` DISABLE KEYS */;
/*!40000 ALTER TABLE `supplier_returns` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `suppliers`
--

DROP TABLE IF EXISTS `suppliers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `suppliers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `company_id` int(11) NOT NULL,
  `name` varchar(191) NOT NULL,
  `phone` varchar(191) DEFAULT NULL,
  `total_debt` decimal(12,2) NOT NULL DEFAULT 0.00,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `suppliers_company_id_name_idx` (`company_id`,`name`),
  CONSTRAINT `suppliers_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `suppliers`
--

LOCK TABLES `suppliers` WRITE;
/*!40000 ALTER TABLE `suppliers` DISABLE KEYS */;
INSERT INTO `suppliers` VALUES
(12,12,'Önder','0552 204 35 35',101961.20,'2026-05-19 14:14:22.425','2026-05-21 14:15:03.544',NULL);
/*!40000 ALTER TABLE `suppliers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `system_admins`
--

DROP TABLE IF EXISTS `system_admins`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `system_admins` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(191) NOT NULL,
  `email` varchar(191) NOT NULL,
  `password_hash` varchar(191) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `system_admins_email_key` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `system_admins`
--

LOCK TABLES `system_admins` WRITE;
/*!40000 ALTER TABLE `system_admins` DISABLE KEYS */;
INSERT INTO `system_admins` VALUES
(1,'Nexus Super Admin','super@nexus.com','$2b$10$AJBWF5DlfZ927VDe41bUoeyCtoqklldHMA4LkN0aD3pJDJz9OBFQu','2026-05-11 11:53:12.798','2026-05-11 11:53:12.798');
/*!40000 ALTER TABLE `system_admins` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `system_announcements`
--

DROP TABLE IF EXISTS `system_announcements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `system_announcements` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(191) NOT NULL,
  `content` text NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `system_announcements`
--

LOCK TABLES `system_announcements` WRITE;
/*!40000 ALTER TABLE `system_announcements` DISABLE KEYS */;
/*!40000 ALTER TABLE `system_announcements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `trades`
--

DROP TABLE IF EXISTS `trades`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `trades` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `company_id` int(11) NOT NULL,
  `employee_id` int(11) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `sale_id` int(11) NOT NULL,
  `purchase_id` int(11) NOT NULL,
  `trade_in_value` decimal(12,2) NOT NULL,
  `sale_total` decimal(12,2) NOT NULL,
  `remaining_amount` decimal(12,2) NOT NULL,
  `paid_amount` decimal(12,2) NOT NULL,
  `trade_id` varchar(191) DEFAULT NULL,
  `description` varchar(191) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `status` enum('COMPLETED','RETURNED','PARTIALLY_RETURNED','CANCELLED') NOT NULL DEFAULT 'COMPLETED',
  `usd_rate` decimal(10,4) NOT NULL DEFAULT 0.0000,
  `card_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `cash_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  PRIMARY KEY (`id`),
  UNIQUE KEY `trades_sale_id_key` (`sale_id`),
  UNIQUE KEY `trades_purchase_id_key` (`purchase_id`),
  UNIQUE KEY `trades_trade_id_key` (`trade_id`),
  KEY `trades_company_id_idx` (`company_id`),
  KEY `trades_customer_id_idx` (`customer_id`),
  KEY `trades_employee_id_fkey` (`employee_id`),
  CONSTRAINT `trades_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `trades_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `trades_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `trades_purchase_id_fkey` FOREIGN KEY (`purchase_id`) REFERENCES `purchases` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `trades_sale_id_fkey` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `trades`
--

LOCK TABLES `trades` WRITE;
/*!40000 ALTER TABLE `trades` DISABLE KEYS */;
/*!40000 ALTER TABLE `trades` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*M!100616 SET NOTE_VERBOSITY=@OLD_NOTE_VERBOSITY */;

-- Dump completed on 2026-05-22 20:00:15
