const express = require('express');
const db = require('../db');
const { auth, requireRole } = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
  const [rows] = await db.query(
    `SELECT r.*, (SELECT COUNT(*) FROM products p WHERE p.region_id=r.id AND p.status='approved') AS product_count FROM regions r ORDER BY r.id`
  );
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM regions WHERE id=?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Không tìm thấy' });
  const r = rows[0];
  const [products] = await db.query("SELECT * FROM products WHERE region_id=? AND status='approved' ORDER BY views DESC", [req.params.id]);
  r.products = products;
  res.json(r);
});

router.post('/', auth(), requireRole('admin'), async (req, res) => {
  const { name, description, image, lat, lng } = req.body;
  const slug = name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36);
  const [r] = await db.query('INSERT INTO regions (name,slug,description,image,lat,lng) VALUES (?,?,?,?,?,?)', [name, slug, description || '', image || '', lat || null, lng || null]);
  res.json({ id: r.insertId });
});

router.put('/:id', auth(), requireRole('admin'), async (req, res) => {
  const { name, description, image, lat, lng } = req.body;
  await db.query('UPDATE regions SET name=?, description=?, image=?, lat=?, lng=? WHERE id=?', [name, description, image, lat, lng, req.params.id]);
  res.json({ ok: true });
});

router.delete('/:id', auth(), requireRole('admin'), async (req, res) => {
  await db.query('DELETE FROM regions WHERE id=?', [req.params.id]);
  res.json({ ok: true });
});

module.exports = router;
