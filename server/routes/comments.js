const express = require('express');
const db = require('../db');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.get('/product/:productId', async (req, res) => {
  const [rows] = await db.query(
    `SELECT c.*, u.name AS user_name, u.avatar AS user_avatar, s.name AS store_name
     FROM comments c
     JOIN users u ON u.id=c.user_id
     LEFT JOIN stores s ON s.id=c.store_id
     WHERE c.product_id=? ORDER BY c.created_at DESC`,
    [req.params.productId]
  );
  res.json(rows);
});

router.post('/', auth(), async (req, res) => {
  const { product_id, content, rating, store_id } = req.body;
  if (!product_id || !content) return res.status(400).json({ message: 'Thiếu nội dung' });

  const [stores] = await db.query(
    `SELECT s.id FROM stores s JOIN store_products sp ON sp.store_id=s.id WHERE sp.product_id=?`,
    [product_id]
  );
  if (stores.length === 0) {
    return res.status(400).json({ message: 'Sản phẩm chưa được bán tại cửa hàng nào' });
  }
  const storeIds = stores.map((s) => s.id);

  const [checks] = await db.query(
    `SELECT store_id FROM checkins WHERE user_id=? AND store_id IN (${storeIds.map(() => '?').join(',')}) ORDER BY created_at DESC LIMIT 1`,
    [req.user.id, ...storeIds]
  );
  if (!checks.length) {
    return res.status(403).json({
      message: 'Bạn cần check-in tại địa điểm bán sản phẩm này (trong bán kính 200m) để được bình luận.',
      need_checkin: true,
      stores: storeIds,
    });
  }

  const usedStore = store_id && storeIds.includes(parseInt(store_id)) ? store_id : checks[0].store_id;
  const [r] = await db.query(
    'INSERT INTO comments (user_id,product_id,store_id,rating,content,verified_checkin) VALUES (?,?,?,?,?,1)',
    [req.user.id, product_id, usedStore, rating || 5, content]
  );
  res.json({ id: r.insertId });
});

router.delete('/:id', auth(), async (req, res) => {
  const [rows] = await db.query('SELECT user_id FROM comments WHERE id=?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Không tìm thấy' });
  if (req.user.role !== 'admin' && rows[0].user_id !== req.user.id) return res.status(403).json({ message: 'Không có quyền' });
  await db.query('DELETE FROM comments WHERE id=?', [req.params.id]);
  res.json({ ok: true });
});

module.exports = router;
