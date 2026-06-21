require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function run() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    multipleStatements: true,
  });

  console.log('→ Đang chạy schema.sql...');
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await conn.query(schema);

  await conn.changeUser({ database: process.env.DB_NAME });

  console.log('→ Đang seed users...');
  const passAdmin = bcrypt.hashSync('admin123', 10);
  const passOwner = bcrypt.hashSync('owner123', 10);
  const passUser = bcrypt.hashSync('user123', 10);
  await conn.query(
    `INSERT INTO users (name,email,password,role) VALUES
      ('Quản Trị Viên','admin@nt.vn',?,'admin'),
      ('Chủ Cửa Hàng Phan Rang','owner@nt.vn',?,'owner'),
      ('Nguyễn Văn An','user@nt.vn',?,'user')`,
    [passAdmin, passOwner, passUser]
  );

  console.log('→ Đang seed regions (địa danh Ninh Thuận)...');
  await conn.query(
    `INSERT INTO regions (name,slug,description,image,lat,lng) VALUES
      ('Tháp Po Klong Garai','thap-po-klong-garai','Cụm tháp Chăm cổ kính tọa lạc trên đồi Trầu, phường Đô Vinh, TP Phan Rang - Tháp Chàm. Di tích kiến trúc nghệ thuật đặc sắc thế kỷ 13.','https://placehold.co/900x600/c2410c/fff/png?text=Th%C3%A1p+Po+Klong+Garai', 11.5797, 108.9580),
      ('Vịnh Vĩnh Hy','vinh-vinh-hy','Một trong bốn vịnh đẹp nhất Việt Nam, thuộc xã Vĩnh Hải, huyện Ninh Hải. Nước trong xanh, san hô rực rỡ.','https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900', 11.7236, 109.1639),
      ('Đồi cát Nam Cương','doi-cat-nam-cuong','Đồi cát trắng trải dài tại xã An Hải, huyện Ninh Phước, là điểm đến lý tưởng để săn ảnh bình minh.','https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=900', 11.4956, 108.9911),
      ('Làng gốm Bàu Trúc','lang-gom-bau-truc','Làng gốm cổ nhất Đông Nam Á, thuộc thị trấn Phước Dân, huyện Ninh Phước, nghệ thuật làm gốm Chăm đã được UNESCO ghi danh.','https://placehold.co/900x600/9a3412/fff/png?text=L%C3%A0ng+g%E1%BB%91m+B%C3%A0u+Tr%C3%BAc', 11.4731, 108.9239),
      ('Vườn nho Ba Mọi','vuon-nho-ba-moi','Vườn nho nổi tiếng tại xã Phước Thuận, huyện Ninh Phước. Du khách có thể tham quan và thưởng thức nho tươi.','https://placehold.co/900x600/7c2d12/fff/png?text=V%C6%B0%E1%BB%9Dn+nho+Ba+M%E1%BB%8Di', 11.4500, 108.9300),
      ('Hang Rái','hang-rai','Bãi đá kỳ vĩ nằm ven vịnh Vĩnh Hy, hệ sinh thái san hô cổ độc đáo của Vườn quốc gia Núi Chúa.','https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?w=900', 11.6986, 109.1525)`
  );

  console.log('→ Đang seed products (đặc sản)...');
  await conn.query(
    `INSERT INTO products (owner_id,region_id,name,slug,description,short_desc,price,image,status,views) VALUES
      (2,5,'Nho xanh Ninh Thuận','nho-xanh-ninh-thuan','Nho xanh Ninh Thuận hái tại vườn, vị ngọt thanh, hương thơm đặc trưng. Trồng tại vùng đất nắng gió Phan Rang.','Nho tươi hái vườn, ngọt thanh, không hạt',95000,'https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=900','approved',128),
      (2,5,'Rượu nho Phan Rang','ruou-nho-phan-rang','Rượu nho lên men tự nhiên 100% từ nho Cardinal đỏ Ninh Thuận, ủ trong thùng gỗ sồi 12 tháng.','Rượu vang đỏ thượng hạng',280000,'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=900','approved',98),
      (2,1,'Táo Ninh Thuận','tao-ninh-thuan','Táo xanh Ninh Thuận giòn ngọt, vỏ mỏng, hái trực tiếp từ vườn tại Phan Rang.','Táo giòn ngọt, vỏ mỏng',45000,'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=900','approved',76),
      (2,3,'Tỏi Phan Rang','toi-phan-rang','Tỏi Phan Rang củ nhỏ, tép chắc, mùi thơm nồng, vị cay đậm - đặc sản tiến vua.','Tỏi đặc sản trứ danh',120000,'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=900','approved',54),
      (2,4,'Gốm Chăm Bàu Trúc','gom-cham-bau-truc','Bình gốm Chăm Bàu Trúc thủ công, nung lộ thiên, hoa văn họa tiết truyền thống dân tộc Chăm.','Gốm thủ công truyền thống Chăm',350000,'https://placehold.co/900x600/9a3412/fff/png?text=G%E1%BB%91m+Ch%C4%83m+B%C3%A0u+Tr%C3%BAc','approved',43),
      (2,2,'Hải sản tươi Vĩnh Hy','hai-san-vinh-hy','Tôm hùm, sò điệp, ốc vú nàng tươi sống đánh bắt tại vịnh Vĩnh Hy, giao trong ngày.','Hải sản tươi sống đánh bắt trong ngày',650000,'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=900','approved',201),
      (2,3,'Mật nho Ninh Thuận','mat-nho','Mật nho cô đặc từ nho tươi nguyên chất, không đường, không chất bảo quản.','Mật nho nguyên chất 100%',180000,'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=900','pending',12),
      (2,1,'Thịt cừu nướng Ninh Thuận','thit-cuu-nuong','Thịt cừu Ninh Thuận thả rông trên đồng cỏ, thịt mềm thơm, ướp gia vị đặc trưng.','Thịt cừu thả rông, thơm mềm',320000,'https://images.unsplash.com/photo-1544025162-d76694265947?w=900','approved',167)`
  );

  console.log('→ Đang seed stores (địa điểm bán)...');
  await conn.query(
    `INSERT INTO stores (owner_id,region_id,name,address,phone,description,image,lat,lng) VALUES
      (2,5,'Vườn nho Ba Mọi','135 Phước Thuận, Ninh Phước, Ninh Thuận','0259 3888 666','Vườn nho tham quan, mua nho tươi và rượu nho trực tiếp tại vườn.','https://images.unsplash.com/photo-1599819177626-b9f1aaa7c6f9?w=900', 11.4500, 108.9300),
      (2,4,'Hợp tác xã Gốm Bàu Trúc','Khu phố Bàu Trúc, TT Phước Dân, Ninh Phước, Ninh Thuận','0259 3777 555','Cửa hàng gốm Chăm truyền thống, demo nghề tại chỗ.','https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=900', 11.4731, 108.9239),
      (2,2,'Chợ hải sản Vĩnh Hy','Bến cảng Vĩnh Hy, Vĩnh Hải, Ninh Hải, Ninh Thuận','0259 3666 444','Hải sản tươi sống vừa đánh bắt, đặt món trực tiếp.','https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=900', 11.7236, 109.1639),
      (2,1,'Cửa hàng đặc sản Phan Rang','16 Thống Nhất, Phước Mỹ, TP Phan Rang - Tháp Chàm, Ninh Thuận','0259 3555 333','Trung tâm đặc sản Ninh Thuận: nho, táo, tỏi, mật nho, thịt cừu.','https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=900', 11.5797, 108.9580)`
  );

  await conn.query(
    `INSERT INTO store_products (store_id,product_id) VALUES
      (1,1),(1,2),(1,7),
      (2,5),
      (3,6),
      (4,1),(4,3),(4,4),(4,7),(4,8)`
  );

  console.log('→ Đang seed comments mẫu...');
  await conn.query(
    `INSERT INTO comments (user_id,product_id,store_id,rating,content,verified_checkin) VALUES
      (3,1,1,5,'Nho tươi, ngọt và rất giòn. Đã đến tận vườn để mua, rất đáng đồng tiền!',1),
      (3,6,3,5,'Hải sản cực kỳ tươi, giá hợp lý. Sò điệp nướng mỡ hành xuất sắc.',1)`
  );

  console.log('✓ Seed xong. Tài khoản mẫu:');
  console.log('  Admin : admin@nt.vn / admin123');
  console.log('  Owner : owner@nt.vn / owner123');
  console.log('  User  : user@nt.vn  / user123');
  await conn.end();
}

run().catch((e) => {
  console.error('LỖI seed:', e);
  process.exit(1);
});
