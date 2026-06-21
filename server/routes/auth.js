const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Thiếu thông tin' });
    const [exists] = await db.query('SELECT id FROM users WHERE email=?', [email]);
    if (exists.length) return res.status(400).json({ message: 'Email đã tồn tại' });
    const hashed = bcrypt.hashSync(password, 10);
    const userRole = role === 'owner' ? 'owner' : 'user';
    const [r] = await db.query('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)', [name, email, hashed, userRole]);
    const user = { id: r.insertId, name, email, role: userRole };
    const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Lỗi máy chủ' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await db.query('SELECT * FROM users WHERE email=?', [email]);
    if (!rows.length) return res.status(400).json({ message: 'Sai email hoặc mật khẩu' });
    const u = rows[0];
    if (u.status === 'banned') return res.status(403).json({ message: 'Tài khoản đã bị khoá' });
    if (!bcrypt.compareSync(password, u.password)) return res.status(400).json({ message: 'Sai email hoặc mật khẩu' });
    const user = { id: u.id, name: u.name, email: u.email, role: u.role };
    const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Lỗi máy chủ' });
  }
});

router.get('/me', auth(), async (req, res) => {
  const [rows] = await db.query('SELECT id,name,email,role,avatar,phone,created_at FROM users WHERE id=?', [req.user.id]);
  res.json(rows[0] || null);
});

router.put('/me', auth(), async (req, res) => {
  const { name, phone, avatar, password } = req.body;
  const fields = [];
  const values = [];
  if (name) { fields.push('name=?'); values.push(name); }
  if (phone !== undefined) { fields.push('phone=?'); values.push(phone); }
  if (avatar !== undefined) { fields.push('avatar=?'); values.push(avatar); }
  if (password) { fields.push('password=?'); values.push(bcrypt.hashSync(password, 10)); }
  if (!fields.length) return res.json({ ok: true });
  values.push(req.user.id);
  await db.query(`UPDATE users SET ${fields.join(',')} WHERE id=?`, values);
  res.json({ ok: true });
});

module.exports = router;
