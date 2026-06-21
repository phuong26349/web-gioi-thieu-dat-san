const express = require('express');
const db = require('../db');
const { auth } = require('../middleware/auth');

const router = express.Router();

const CHECKIN_RADIUS_M = 200;

function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

router.post('/', auth(), async (req, res) => {
  const { store_id, lat, lng } = req.body;
  if (store_id == null || lat == null || lng == null) return res.status(400).json({ message: 'Thiếu thông tin vị trí' });
  const [rows] = await db.query('SELECT id, name, lat, lng FROM stores WHERE id=?', [store_id]);
  if (!rows.length) return res.status(404).json({ message: 'Không tìm thấy cửa hàng' });
  const store = rows[0];
  const distance = haversineMeters(parseFloat(lat), parseFloat(lng), parseFloat(store.lat), parseFloat(store.lng));
  if (distance > CHECKIN_RADIUS_M) {
    return res.status(400).json({
      message: `Bạn đang cách "${store.name}" khoảng ${Math.round(distance)} m. Cần đến trong bán kính ${CHECKIN_RADIUS_M} m để check-in.`,
      distance: Math.round(distance),
      required: CHECKIN_RADIUS_M,
    });
  }
  await db.query('INSERT INTO checkins (user_id,store_id,lat,lng,distance_m) VALUES (?,?,?,?,?)', [req.user.id, store_id, lat, lng, Math.round(distance)]);
  res.json({ ok: true, distance: Math.round(distance), message: `Check-in thành công tại "${store.name}"!` });
});

router.get('/my', auth(), async (req, res) => {
  const [rows] = await db.query(
    `SELECT c.*, s.name AS store_name, s.address FROM checkins c JOIN stores s ON s.id=c.store_id WHERE c.user_id=? ORDER BY c.created_at DESC`,
    [req.user.id]
  );
  res.json(rows);
});

router.get('/check/:storeId', auth(), async (req, res) => {
  const [rows] = await db.query(
    'SELECT id FROM checkins WHERE user_id=? AND store_id=? ORDER BY created_at DESC LIMIT 1',
    [req.user.id, req.params.storeId]
  );
  res.json({ checked_in: rows.length > 0 });
});

module.exports = router;
