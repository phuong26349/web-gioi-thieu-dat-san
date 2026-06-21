const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const mysql = require('mysql2/promise');
const db = require('../db');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();
const upload = multer({ dest: path.join(__dirname, '..', 'uploads'), limits: { fileSize: 50 * 1024 * 1024 } });
router.use(auth(), requireRole('admin'));

router.get('/stats', async (req, res) => {
  const [[a]] = await db.query("SELECT COUNT(*) AS c FROM users");
  const [[b]] = await db.query("SELECT COUNT(*) AS c FROM users WHERE role='owner'");
  const [[c]] = await db.query("SELECT COUNT(*) AS c FROM products");
  const [[d]] = await db.query("SELECT COUNT(*) AS c FROM products WHERE status='pending'");
  const [[e]] = await db.query("SELECT COUNT(*) AS c FROM products WHERE status='approved'");
  const [[f]] = await db.query("SELECT COUNT(*) AS c FROM stores");
  const [[g]] = await db.query("SELECT COUNT(*) AS c FROM checkins");
  const [[h]] = await db.query("SELECT COUNT(*) AS c FROM comments");
  const [topProducts] = await db.query("SELECT id,name,views FROM products WHERE status='approved' ORDER BY views DESC LIMIT 5");
  res.json({
    users: a.c, owners: b.c, products: c.c, pending: d.c, approved: e.c,
    stores: f.c, checkins: g.c, comments: h.c, topProducts
  });
});

router.get('/users', async (req, res) => {
  const [rows] = await db.query('SELECT id,name,email,role,phone,status,created_at FROM users ORDER BY created_at DESC');
  res.json(rows);
});

router.put('/users/:id', async (req, res) => {
  const { role, status } = req.body;
  const fields = [];
  const params = [];
  if (role) { fields.push('role=?'); params.push(role); }
  if (status) { fields.push('status=?'); params.push(status); }
  if (!fields.length) return res.json({ ok: true });
  params.push(req.params.id);
  await db.query(`UPDATE users SET ${fields.join(',')} WHERE id=?`, params);
  res.json({ ok: true });
});

router.delete('/users/:id', async (req, res) => {
  await db.query('DELETE FROM users WHERE id=?', [req.params.id]);
  res.json({ ok: true });
});

router.get('/products/pending', async (req, res) => {
  const [rows] = await db.query(
    `SELECT p.*, u.name AS owner_name, r.name AS region_name FROM products p
     LEFT JOIN users u ON u.id=p.owner_id
     LEFT JOIN regions r ON r.id=p.region_id
     WHERE p.status='pending' ORDER BY p.created_at DESC`
  );
  res.json(rows);
});

router.put('/products/:id/approve', async (req, res) => {
  await db.query("UPDATE products SET status='approved' WHERE id=?", [req.params.id]);
  res.json({ ok: true });
});

router.put('/products/:id/reject', async (req, res) => {
  await db.query("UPDATE products SET status='rejected' WHERE id=?", [req.params.id]);
  res.json({ ok: true });
});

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

router.get('/db/export', async (req, res) => {
  try {
    const dbName = process.env.DB_NAME;
    const [tables] = await db.query('SHOW TABLES');
    const key = `Tables_in_${dbName}`;
    const order = ['users', 'regions', 'products', 'stores', 'store_products', 'checkins', 'comments', 'favorites'];
    const names = tables.map((r) => r[key]).sort((a, b) => {
      const ia = order.indexOf(a); const ib = order.indexOf(b);
      return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
    });

    let sql = `-- Sao lưu CSDL: ${dbName}\n-- Thời điểm: ${new Date().toLocaleString('vi-VN')}\n\n`;
    sql += `SET FOREIGN_KEY_CHECKS = 0;\nSET NAMES utf8mb4;\n`;
    sql += `DROP DATABASE IF EXISTS \`${dbName}\`;\nCREATE DATABASE \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\nUSE \`${dbName}\`;\n\n`;

    for (const t of names) {
      const [[cr]] = await db.query(`SHOW CREATE TABLE \`${t}\``);
      sql += `DROP TABLE IF EXISTS \`${t}\`;\n${cr['Create Table']};\n\n`;
    }
    for (const t of names) {
      const [rows] = await db.query(`SELECT * FROM \`${t}\``);
      if (!rows.length) continue;
      const cols = Object.keys(rows[0]);
      sql += `INSERT INTO \`${t}\` (${cols.map((c) => `\`${c}\``).join(',')}) VALUES\n`;
      sql += rows.map((r) => `  (${cols.map((c) => esc(r[c])).join(',')})`).join(',\n') + ';\n\n';
    }
    sql += `SET FOREIGN_KEY_CHECKS = 1;\n`;

    const fname = `${dbName}_${new Date().toISOString().slice(0, 10)}.sql`;
    res.setHeader('Content-Type', 'application/sql; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${fname}"`);
    res.send(sql);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Lỗi export' });
  }
});

router.post('/db/import', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Chưa chọn file' });
  try {
    const sql = fs.readFileSync(req.file.path, 'utf8');
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST, port: process.env.DB_PORT,
      user: process.env.DB_USER, password: process.env.DB_PASS,
      multipleStatements: true,
    });
    await conn.query(sql);
    await conn.end();
    fs.unlinkSync(req.file.path);
    res.json({ ok: true, message: 'Import thành công' });
  } catch (e) {
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    console.error(e);
    res.status(500).json({ message: 'Lỗi import: ' + e.message });
  }
});

module.exports = router;
