require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

function esc(v) {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return v;
  if (v instanceof Date) {
    const pad = (n) => String(n).padStart(2, '0');
    return `'${v.getFullYear()}-${pad(v.getMonth() + 1)}-${pad(v.getDate())} ${pad(v.getHours())}:${pad(v.getMinutes())}:${pad(v.getSeconds())}'`;
  }
  if (Buffer.isBuffer(v)) v = v.toString('utf8');
  if (typeof v === 'object') v = JSON.stringify(v);
  return `'${String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\r/g, '\\r')}'`;
}

async function run() {
  const outDir = path.join(__dirname, '..', 'database');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, `${process.env.DB_NAME}_${new Date().toISOString().slice(0, 10)}.sql`);

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
  });

  const [tables] = await conn.query('SHOW TABLES');
  const tableKey = `Tables_in_${process.env.DB_NAME}`;
  const tableNames = tables.map((r) => r[tableKey]);

  // Sắp xếp các bảng theo thứ tự foreign key (parent trước, child sau)
  const order = ['users', 'regions', 'products', 'stores', 'store_products', 'checkins', 'comments', 'favorites'];
  tableNames.sort((a, b) => {
    const ia = order.indexOf(a); const ib = order.indexOf(b);
    return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
  });

  let sql = `-- ============================================================\n`;
  sql += `-- Sao lưu CSDL: ${process.env.DB_NAME}\n`;
  sql += `-- Thời điểm xuất: ${new Date().toLocaleString('vi-VN')}\n`;
  sql += `-- ============================================================\n\n`;
  sql += `SET FOREIGN_KEY_CHECKS = 0;\n`;
  sql += `SET NAMES utf8mb4;\n`;
  sql += `DROP DATABASE IF EXISTS \`${process.env.DB_NAME}\`;\n`;
  sql += `CREATE DATABASE \`${process.env.DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\n`;
  sql += `USE \`${process.env.DB_NAME}\`;\n\n`;

  for (const t of tableNames) {
    const [[create]] = await conn.query(`SHOW CREATE TABLE \`${t}\``);
    sql += `-- ---------- Bảng \`${t}\` ----------\n`;
    sql += `DROP TABLE IF EXISTS \`${t}\`;\n`;
    sql += create['Create Table'] + ';\n\n';
  }

  for (const t of tableNames) {
    const [rows] = await conn.query(`SELECT * FROM \`${t}\``);
    if (!rows.length) continue;
    const cols = Object.keys(rows[0]);
    sql += `-- ---------- Dữ liệu \`${t}\` (${rows.length} dòng) ----------\n`;
    sql += `INSERT INTO \`${t}\` (${cols.map((c) => `\`${c}\``).join(',')}) VALUES\n`;
    sql += rows.map((r) => `  (${cols.map((c) => esc(r[c])).join(',')})`).join(',\n') + ';\n\n';
  }

  sql += `SET FOREIGN_KEY_CHECKS = 1;\n`;

  fs.writeFileSync(outFile, sql, 'utf8');
  await conn.end();

  console.log('✓ Đã xuất CSDL ra file:');
  console.log('  ' + outFile);
  console.log('  Dung lượng: ' + (fs.statSync(outFile).size / 1024).toFixed(1) + ' KB');
}

run().catch((e) => { console.error('LỖI export:', e); process.exit(1); });
