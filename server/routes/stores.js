const express = require('express');
const db = require('../db');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  const [rows] = await db.query(
    `SELECT s.*, r.name AS region_name FROM stores s LEFT JOIN regions r ON r.id=s.region_id ORDER BY s.created_at DESC`
  );
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const [rows] = await db.query(
    `SELECT s.*, r.name AS region_name FROM stores s LEFT JOIN regions r ON r.id=s.region_id WHERE s.id=?`,
    [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ message: 'Không tìm thấy' });
  const store = rows[0];
  const [products] = await db.query(
    `SELECT p.* FROM products p JOIN store_products sp ON sp.product_id=p.id WHERE sp.store_id=? AND p.status='approved'`,
    [req.params.id]
  );
  store.products = products;
  res.json(store);
});

router.post('/', auth(), requireRole('owner', 'admin'), async (req, res) => {
  const { name, address, phone, description, image, lat, lng, region_id } = req.body;
  if (!name || !address || lat == null || lng == null) return res.status(400).json({ message: 'Thiếu thông tin' });
  const [r] = await db.query(
    'INSERT INTO stores (owner_id,region_id,name,address,phone,description,image,lat,lng) VALUES (?,?,?,?,?,?,?,?,?)',
    [req.user.id, region_id || null, name, address, phone || '', description || '', image || '', lat, lng]
  );
  res.json({ id: r.insertId });
});

router.put('/:id', auth(), requireRole('owner', 'admin'), async (req, res) => {
  const [rows] = await db.query('SELECT owner_id FROM stores WHERE id=?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Không tìm thấy' });
  if (req.user.role !== 'admin' && rows[0].owner_id !== req.user.id) return res.status(403).json({ message: 'Không có quyền' });
  const { name, address, phone, description, image, lat, lng, region_id } = req.body;
  await db.query(
    'UPDATE stores SET name=?, address=?, phone=?, description=?, image=?, lat=?, lng=?, region_id=? WHERE id=?',
    [name, address, phone, description, image, lat, lng, region_id || null, req.params.id]
  );
  res.json({ ok: true });
});

router.delete('/:id', auth(), requireRole('owner', 'admin'), async (req, res) => {
  const [rows] = await db.query('SELECT owner_id FROM stores WHERE id=?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Không tìm thấy' });
  if (req.user.role !== 'admin' && rows[0].owner_id !== req.user.id) return res.status(403).json({ message: 'Không có quyền' });
  await db.query('DELETE FROM stores WHERE id=?', [req.params.id]);
  res.json({ ok: true });
});

router.get('/owner/mine', auth(), requireRole('owner', 'admin'), async (req, res) => {
  const [rows] = await db.query('SELECT s.*, r.name AS region_name FROM stores s LEFT JOIN regions r ON r.id=s.region_id WHERE s.owner_id=? ORDER BY s.created_at DESC', [req.user.id]);
  res.json(rows);
});

router.post('/:id/link-product', auth(), requireRole('owner', 'admin'), async (req, res) => {
  const { product_id } = req.body;
  await db.query('INSERT IGNORE INTO store_products (store_id,product_id) VALUES (?,?)', [req.params.id, product_id]);
  res.json({ ok: true });
});

router.delete('/:id/unlink-product/:productId', auth(), requireRole('owner', 'admin'), async (req, res) => {
  await db.query('DELETE FROM store_products WHERE store_id=? AND product_id=?', [req.params.id, req.params.productId]);
  res.json({ ok: true });
});

module.exports = router;
