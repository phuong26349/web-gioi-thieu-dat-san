require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function run() {
  const arg = process.argv[2];
  let sqlFile;

  if (arg) {
    sqlFile = path.isAbsolute(arg) ? arg : path.join(process.cwd(), arg);
  } else {
    // Tự động tìm file .sql mới nhất trong thư mục database/
    const dir = path.join(__dirname, '..', 'database');
    if (!fs.existsSync(dir)) {
      console.error('Không tìm thấy thư mục database/. Hãy chạy npm run export trước hoặc đặt file .sql vào.');
      process.exit(1);
    }
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).map((f) => ({
      name: f,
      time: fs.statSync(path.join(dir, f)).mtime.getTime(),
    })).sort((a, b) => b.time - a.time);
    if (!files.length) {
      console.error('Thư mục database/ trống. Truyền đường dẫn .sql qua tham số.');
      process.exit(1);
    }
    sqlFile = path.join(dir, files[0].name);
  }

  if (!fs.existsSync(sqlFile)) {
    console.error('Không tìm thấy file:', sqlFile);
    process.exit(1);
  }

  console.log('→ Đang import từ:', sqlFile);
  const sql = fs.readFileSync(sqlFile, 'utf8');

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    multipleStatements: true,
  });

  await conn.query(sql);
  await conn.end();

  console.log('✓ Import thành công.');
}

run().catch((e) => { console.error('LỖI import:', e); process.exit(1); });
