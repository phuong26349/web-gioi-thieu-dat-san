const express = require('express');
const db = require('../db');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.get('/', auth(), async (req, res) => {
  const [rows] = await db.query(
    `SELECT p.*, r.name AS region_name FROM favorites f JOIN products p ON p.id=f.product_id LEFT JOIN regions r ON r.id=p.region_id WHERE f.user_id=? ORDER BY f.created_at DESC`,
    [req.user.id]
  );
  res.json(rows);
});

router.post('/:productId', auth(), async (req, res) => {
  await db.query('INSERT IGNORE INTO favorites (user_id,product_id) VALUES (?,?)', [req.user.id, req.params.productId]);
  res.json({ ok: true });
});

router.delete('/:productId', auth(), async (req, res) => {
  await db.query('DELETE FROM favorites WHERE user_id=? AND product_id=?', [req.user.id, req.params.productId]);
  res.json({ ok: true });
});

router.get('/check/:productId', auth(), async (req, res) => {
  const [rows] = await db.query('SELECT 1 FROM favorites WHERE user_id=? AND product_id=?', [req.user.id, req.params.productId]);
  res.json({ favorited: rows.length > 0 });
});

module.exports = router;
