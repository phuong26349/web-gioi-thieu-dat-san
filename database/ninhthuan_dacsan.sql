-- ============================================================
-- Sao lưu CSDL: ninhthuan_dacsan
-- Thời điểm xuất: 22:42:55 15/5/2026
-- ============================================================

SET FOREIGN_KEY_CHECKS = 0;
SET NAMES utf8mb4;
DROP DATABASE IF EXISTS `ninhthuan_dacsan`;
CREATE DATABASE `ninhthuan_dacsan` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `ninhthuan_dacsan`;

-- ---------- Bảng `users` ----------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('user','owner','admin') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'user',
  `avatar` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('active','banned') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- Bảng `regions` ----------
DROP TABLE IF EXISTS `regions`;
CREATE TABLE `regions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `image` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `lat` decimal(10,7) DEFAULT NULL,
  `lng` decimal(10,7) DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- Bảng `products` ----------
DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (
  `id` int NOT NULL AUTO_INCREMENT,
  `owner_id` int NOT NULL,
  `region_id` int DEFAULT NULL,
  `name` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(220) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `short_desc` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `price` int DEFAULT '0',
  `image` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('pending','approved','rejected') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `views` int DEFAULT '0',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `owner_id` (`owner_id`),
  KEY `region_id` (`region_id`),
  CONSTRAINT `products_ibfk_1` FOREIGN KEY (`owner_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `products_ibfk_2` FOREIGN KEY (`region_id`) REFERENCES `regions` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- Bảng `stores` ----------
DROP TABLE IF EXISTS `stores`;
CREATE TABLE `stores` (
  `id` int NOT NULL AUTO_INCREMENT,
  `owner_id` int NOT NULL,
  `region_id` int DEFAULT NULL,
  `name` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` varchar(400) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `image` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `lat` decimal(10,7) NOT NULL,
  `lng` decimal(10,7) NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `owner_id` (`owner_id`),
  KEY `region_id` (`region_id`),
  CONSTRAINT `stores_ibfk_1` FOREIGN KEY (`owner_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `stores_ibfk_2` FOREIGN KEY (`region_id`) REFERENCES `regions` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- Bảng `store_products` ----------
DROP TABLE IF EXISTS `store_products`;
CREATE TABLE `store_products` (
  `store_id` int NOT NULL,
  `product_id` int NOT NULL,
  PRIMARY KEY (`store_id`,`product_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `store_products_ibfk_1` FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`) ON DELETE CASCADE,
  CONSTRAINT `store_products_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- Bảng `checkins` ----------
DROP TABLE IF EXISTS `checkins`;
CREATE TABLE `checkins` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `store_id` int NOT NULL,
  `lat` decimal(10,7) NOT NULL,
  `lng` decimal(10,7) NOT NULL,
  `distance_m` int NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `store_id` (`store_id`),
  CONSTRAINT `checkins_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `checkins_ibfk_2` FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- Bảng `comments` ----------
DROP TABLE IF EXISTS `comments`;
CREATE TABLE `comments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `product_id` int NOT NULL,
  `store_id` int DEFAULT NULL,
  `rating` tinyint DEFAULT '5',
  `content` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `verified_checkin` tinyint(1) DEFAULT '0',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `product_id` (`product_id`),
  KEY `store_id` (`store_id`),
  CONSTRAINT `comments_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `comments_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `comments_ibfk_3` FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- Bảng `favorites` ----------
DROP TABLE IF EXISTS `favorites`;
CREATE TABLE `favorites` (
  `user_id` int NOT NULL,
  `product_id` int NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`,`product_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `favorites_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `favorites_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- Dữ liệu `users` (3 dòng) ----------
INSERT INTO `users` (`id`,`name`,`email`,`password`,`role`,`avatar`,`phone`,`status`,`created_at`) VALUES
  (1,'Quản Trị Viên','admin@nt.vn','$2a$10$os/AhGj2mqPBm.d5ImrakuBGlUpD9cKQySnMmAcHkWDanrvbragci','admin',NULL,NULL,'active','2026-05-15 21:59:47'),
  (2,'Chủ Cửa Hàng Phan Rang','owner@nt.vn','$2a$10$IOzs8IMA1EWyW2g3SBWCk.xpOqh6Wn7lb35kGUV8pbnvipFg0v/uq','owner',NULL,NULL,'active','2026-05-15 21:59:47'),
  (3,'Nguyễn Văn An','user@nt.vn','$2a$10$Vu.6nh7GJ.OncQsIL5AYAeDHABU6Ni1W2rCeOpTacfasYX8WvVNXi','user',NULL,NULL,'active','2026-05-15 21:59:47');

-- ---------- Dữ liệu `regions` (6 dòng) ----------
INSERT INTO `regions` (`id`,`name`,`slug`,`description`,`image`,`lat`,`lng`,`created_at`) VALUES
  (1,'Tháp Po Klong Garai','thap-po-klong-garai','Cụm tháp Chăm cổ kính tọa lạc trên đồi Trầu, phường Đô Vinh, TP Phan Rang - Tháp Chàm. Di tích kiến trúc nghệ thuật đặc sắc thế kỷ 13.','https://placehold.co/900x600/c2410c/fff/png?text=Th%C3%A1p+Po+Klong+Garai','11.5797000','108.9580000','2026-05-15 21:59:47'),
  (2,'Vịnh Vĩnh Hy','vinh-vinh-hy','Một trong bốn vịnh đẹp nhất Việt Nam, thuộc xã Vĩnh Hải, huyện Ninh Hải. Nước trong xanh, san hô rực rỡ.','https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900','11.7236000','109.1639000','2026-05-15 21:59:47'),
  (3,'Đồi cát Nam Cương','doi-cat-nam-cuong','Đồi cát trắng trải dài tại xã An Hải, huyện Ninh Phước, là điểm đến lý tưởng để săn ảnh bình minh.','https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=900','11.4956000','108.9911000','2026-05-15 21:59:47'),
  (4,'Làng gốm Bàu Trúc','lang-gom-bau-truc','Làng gốm cổ nhất Đông Nam Á, thuộc thị trấn Phước Dân, huyện Ninh Phước, nghệ thuật làm gốm Chăm đã được UNESCO ghi danh.','https://placehold.co/900x600/9a3412/fff/png?text=L%C3%A0ng+g%E1%BB%91m+B%C3%A0u+Tr%C3%BAc','11.4731000','108.9239000','2026-05-15 21:59:47'),
  (5,'Vườn nho Ba Mọi','vuon-nho-ba-moi','Vườn nho nổi tiếng tại xã Phước Thuận, huyện Ninh Phước. Du khách có thể tham quan và thưởng thức nho tươi.','https://placehold.co/900x600/7c2d12/fff/png?text=V%C6%B0%E1%BB%9Dn+nho+Ba+M%E1%BB%8Di','11.4500000','108.9300000','2026-05-15 21:59:47'),
  (6,'Hang Rái','hang-rai','Bãi đá kỳ vĩ nằm ven vịnh Vĩnh Hy, hệ sinh thái san hô cổ độc đáo của Vườn quốc gia Núi Chúa.','https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?w=900','11.6986000','109.1525000','2026-05-15 21:59:47');

-- ---------- Dữ liệu `products` (8 dòng) ----------
INSERT INTO `products` (`id`,`owner_id`,`region_id`,`name`,`slug`,`description`,`short_desc`,`price`,`image`,`status`,`views`,`created_at`) VALUES
  (1,2,5,'Nho xanh Ninh Thuận','nho-xanh-ninh-thuan','Nho xanh Ninh Thuận hái tại vườn, vị ngọt thanh, hương thơm đặc trưng. Trồng tại vùng đất nắng gió Phan Rang.','Nho tươi hái vườn, ngọt thanh, không hạt',95000,'https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=900','approved',134,'2026-05-15 21:59:47'),
  (2,2,5,'Rượu nho Phan Rang','ruou-nho-phan-rang','Rượu nho lên men tự nhiên 100% từ nho Cardinal đỏ Ninh Thuận, ủ trong thùng gỗ sồi 12 tháng.','Rượu vang đỏ thượng hạng',280000,'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=900','approved',100,'2026-05-15 21:59:47'),
  (3,2,1,'Táo Ninh Thuận','tao-ninh-thuan','Táo xanh Ninh Thuận giòn ngọt, vỏ mỏng, hái trực tiếp từ vườn tại Phan Rang.','Táo giòn ngọt, vỏ mỏng',45000,'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=900','approved',76,'2026-05-15 21:59:47'),
  (4,2,3,'Tỏi Phan Rang','toi-phan-rang','Tỏi Phan Rang củ nhỏ, tép chắc, mùi thơm nồng, vị cay đậm - đặc sản tiến vua.','Tỏi đặc sản trứ danh',120000,'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=900','approved',54,'2026-05-15 21:59:47'),
  (5,2,4,'Gốm Chăm Bàu Trúc','gom-cham-bau-truc','Bình gốm Chăm Bàu Trúc thủ công, nung lộ thiên, hoa văn họa tiết truyền thống dân tộc Chăm.','Gốm thủ công truyền thống Chăm',350000,'https://placehold.co/900x600/9a3412/fff/png?text=G%E1%BB%91m+Ch%C4%83m+B%C3%A0u+Tr%C3%BAc','approved',43,'2026-05-15 21:59:47'),
  (6,2,2,'Hải sản tươi Vĩnh Hy','hai-san-vinh-hy','Tôm hùm, sò điệp, ốc vú nàng tươi sống đánh bắt tại vịnh Vĩnh Hy, giao trong ngày.','Hải sản tươi sống đánh bắt trong ngày',650000,'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=900','approved',201,'2026-05-15 21:59:47'),
  (7,2,3,'Mật nho Ninh Thuận','mat-nho','Mật nho cô đặc từ nho tươi nguyên chất, không đường, không chất bảo quản.','Mật nho nguyên chất 100%',180000,'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=900','pending',12,'2026-05-15 21:59:47'),
  (8,2,1,'Thịt cừu nướng Ninh Thuận','thit-cuu-nuong','Thịt cừu Ninh Thuận thả rông trên đồng cỏ, thịt mềm thơm, ướp gia vị đặc trưng.','Thịt cừu thả rông, thơm mềm',320000,'https://images.unsplash.com/photo-1544025162-d76694265947?w=900','approved',167,'2026-05-15 21:59:47');

-- ---------- Dữ liệu `stores` (4 dòng) ----------
INSERT INTO `stores` (`id`,`owner_id`,`region_id`,`name`,`address`,`phone`,`description`,`image`,`lat`,`lng`,`created_at`) VALUES
  (1,2,5,'Vườn nho Ba Mọi','135 Phước Thuận, Ninh Phước, Ninh Thuận','0259 3888 666','Vườn nho tham quan, mua nho tươi và rượu nho trực tiếp tại vườn.','https://images.unsplash.com/photo-1599819177626-b9f1aaa7c6f9?w=900','11.4500000','108.9300000','2026-05-15 21:59:47'),
  (2,2,4,'Hợp tác xã Gốm Bàu Trúc','Khu phố Bàu Trúc, TT Phước Dân, Ninh Phước, Ninh Thuận','0259 3777 555','Cửa hàng gốm Chăm truyền thống, demo nghề tại chỗ.','https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=900','11.4731000','108.9239000','2026-05-15 21:59:47'),
  (3,2,2,'Chợ hải sản Vĩnh Hy','Bến cảng Vĩnh Hy, Vĩnh Hải, Ninh Hải, Ninh Thuận','0259 3666 444','Hải sản tươi sống vừa đánh bắt, đặt món trực tiếp.','https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=900','11.7236000','109.1639000','2026-05-15 21:59:47'),
  (4,2,1,'Cửa hàng đặc sản Phan Rang','16 Thống Nhất, Phước Mỹ, TP Phan Rang - Tháp Chàm, Ninh Thuận','0259 3555 333','Trung tâm đặc sản Ninh Thuận: nho, táo, tỏi, mật nho, thịt cừu.','https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=900','11.5797000','108.9580000','2026-05-15 21:59:47');

-- ---------- Dữ liệu `store_products` (10 dòng) ----------
INSERT INTO `store_products` (`store_id`,`product_id`) VALUES
  (1,1),
  (4,1),
  (1,2),
  (4,3),
  (4,4),
  (2,5),
  (3,6),
  (1,7),
  (4,7),
  (4,8);

-- ---------- Dữ liệu `checkins` (2 dòng) ----------
INSERT INTO `checkins` (`id`,`user_id`,`store_id`,`lat`,`lng`,`distance_m`,`created_at`) VALUES
  (1,3,1,'11.4500000','108.9300000',0,'2026-05-15 22:00:10'),
  (2,3,1,'11.4500000','108.9300000',0,'2026-05-15 22:37:58');

-- ---------- Dữ liệu `comments` (4 dòng) ----------
INSERT INTO `comments` (`id`,`user_id`,`product_id`,`store_id`,`rating`,`content`,`verified_checkin`,`created_at`) VALUES
  (1,3,1,1,5,'Nho tươi, ngọt và rất giòn. Đã đến tận vườn để mua, rất đáng đồng tiền!',1,'2026-05-15 21:59:47'),
  (2,3,6,3,5,'Hải sản cực kỳ tươi, giá hợp lý. Sò điệp nướng mỡ hành xuất sắc.',1,'2026-05-15 21:59:47'),
  (3,3,1,1,5,'Thử nho tại vườn, ngon tuyệt vời, đáng đồng tiền!',1,'2026-05-15 22:00:13'),
  (4,3,1,1,5,'Thử nho tại vườn, ngon tuyệt vời, đáng đồng tiền!',1,'2026-05-15 22:38:01');

SET FOREIGN_KEY_CHECKS = 1;
