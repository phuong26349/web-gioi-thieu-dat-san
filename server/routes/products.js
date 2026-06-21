const express = require('express');
const db = require('../db');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

function slugify(s) {
  return s
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    + '-' + Date.now().toString(36);
}

router.get('/', async (req, res) => {
  const { q, region, sort, all } = req.query;
  const conds = [];
  const params = [];
  if (!all) { conds.push("p.status='approved'"); }
  if (q) { conds.push('(p.name LIKE ? OR p.description LIKE ?)'); params.push('%' + q + '%', '%' + q + '%'); }
  if (region) { conds.push('p.region_id=?'); params.push(region); }
  const where = conds.length ? 'WHERE ' + conds.join(' AND ') : '';
  let order = 'p.created_at DESC';
  if (sort === 'price_asc') order = 'p.price ASC';
  if (sort === 'price_desc') order = 'p.price DESC';
  if (sort === 'views') order = 'p.views DESC';
  const [rows] = await db.query(
    `SELECT p.*, r.name AS region_name FROM products p LEFT JOIN regions r ON r.id=p.region_id ${where} ORDER BY ${order}`,
    params
  );
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const [rows] = await db.query(
    `SELECT p.*, r.name AS region_name, u.name AS owner_name FROM products p
     LEFT JOIN regions r ON r.id=p.region_id
     LEFT JOIN users u ON u.id=p.owner_id
     WHERE p.id=?`,
    [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ message: 'Không tìm thấy' });
  await db.query('UPDATE products SET views=views+1 WHERE id=?', [req.params.id]);
  const product = rows[0];
  const [stores] = await db.query(
    `SELECT s.* FROM stores s JOIN store_products sp ON sp.store_id=s.id WHERE sp.product_id=?`,
    [req.params.id]
  );
  product.stores = stores;
  res.json(product);
});

router.post('/', auth(), requireRole('owner', 'admin'), async (req, res) => {
  const { name, description, short_desc, price, image, region_id } = req.body;
  if (!name) return res.status(400).json({ message: 'Thiếu tên sản phẩm' });
  const slug = slugify(name);
  const [r] = await db.query(
    'INSERT INTO products (owner_id,region_id,name,slug,description,short_desc,price,image,status) VALUES (?,?,?,?,?,?,?,?,?)',
    [req.user.id, region_id || null, name, slug, description || '', short_desc || '', price || 0, image || '', req.user.role === 'admin' ? 'approved' : 'pending']
  );
  res.json({ id: r.insertId });
});

router.put('/:id', auth(), requireRole('owner', 'admin'), async (req, res) => {
  const [rows] = await db.query('SELECT owner_id FROM products WHERE id=?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Không tìm thấy' });
  if (req.user.role !== 'admin' && rows[0].owner_id !== req.user.id) return res.status(403).json({ message: 'Không có quyền' });
  const { name, description, short_desc, price, image, region_id } = req.body;
  await db.query(
    'UPDATE products SET name=?, description=?, short_desc=?, price=?, image=?, region_id=? WHERE id=?',
    [name, description, short_desc, price, image, region_id || null, req.params.id]
  );
  res.json({ ok: true });
});

router.delete('/:id', auth(), requireRole('owner', 'admin'), async (req, res) => {
  const [rows] = await db.query('SELECT owner_id FROM products WHERE id=?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Không tìm thấy' });
  if (req.user.role !== 'admin' && rows[0].owner_id !== req.user.id) return res.status(403).json({ message: 'Không có quyền' });
  await db.query('DELETE FROM products WHERE id=?', [req.params.id]);
  res.json({ ok: true });
});

router.get('/owner/mine', auth(), requireRole('owner', 'admin'), async (req, res) => {
  const [rows] = await db.query('SELECT p.*, r.name AS region_name FROM products p LEFT JOIN regions r ON r.id=p.region_id WHERE p.owner_id=? ORDER BY p.created_at DESC', [req.user.id]);
  res.json(rows);
});

module.exports = router;
