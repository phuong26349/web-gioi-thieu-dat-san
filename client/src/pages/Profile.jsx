import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Mail, Phone, Lock, History, MapPin, Save, CheckCircle2 } from 'lucide-react';
import api from '../api';
import { useAuth } from '../auth.jsx';

export default function Profile() {
  const { user } = useAuth();
  const [me, setMe] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', password: '' });
  const [msg, setMsg] = useState('');
  const [checkins, setCheckins] = useState([]);

  useEffect(() => {
    if (!user) return;
    api.get('/auth/me').then((r) => {
      setMe(r.data);
      setForm({ name: r.data.name, phone: r.data.phone || '', password: '' });
    });
    api.get('/checkin/my').then((r) => setCheckins(r.data));
  }, [user]);

  const save = async (e) => {
    e.preventDefault();
    setMsg('');
    const payload = { name: form.name, phone: form.phone };
    if (form.password) payload.password = form.password;
    await api.put('/auth/me', payload);
    setMsg('Đã lưu thông tin');
    setForm({ ...form, password: '' });
  };

  if (!user) return <div className="max-w-md mx-auto py-12 text-center">Vui lòng <Link to="/dang-nhap" className="text-brand-600 underline">đăng nhập</Link></div>;
  if (!me) return <div className="text-center py-20 text-gray-500">Đang tải...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 grid md:grid-cols-2 gap-6">
      <div className="card p-6 shadow-sm">
        <div className="inline-flex items-center gap-2 mb-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white">
            <User className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold">Tài khoản cá nhân</h1>
        </div>
        <p className="text-sm text-gray-500 mb-5">Quản lý thông tin của bạn</p>
        <form onSubmit={save} className="space-y-3">
          <div>
            <label className="text-sm font-medium">Họ tên</label>
            <div className="relative mt-1">
              <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                className="input !pl-10"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nhập họ và tên đầy đủ"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Email</label>
            <div className="relative mt-1">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                className="input !pl-10 bg-gray-50"
                value={me.email}
                disabled
                placeholder="Email không thể thay đổi"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Số điện thoại</label>
            <div className="relative mt-1">
              <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                className="input !pl-10"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Số điện thoại liên hệ, ví dụ: 0987 654 321"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Đổi mật khẩu (để trống nếu không đổi)</label>
            <div className="relative mt-1">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="password"
                className="input !pl-10"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
              />
            </div>
          </div>
          {msg && (
            <div className="text-sm text-green-600 inline-flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />{msg}
            </div>
          )}
          <button className="btn btn-primary"><Save className="w-4 h-4" />Lưu thay đổi</button>
        </form>
        <div className="mt-5 text-sm text-gray-500">
          Vai trò: <span className="badge bg-brand-100 text-brand-700">{me.role}</span>
        </div>
      </div>

      <div className="card p-6 shadow-sm">
        <div className="inline-flex items-center gap-2 mb-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white">
            <History className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold">Lịch sử check-in</h2>
        </div>
        <p className="text-sm text-gray-500 mb-4">Các cửa hàng bạn đã ghé thăm</p>
        {checkins.length === 0 ? (
          <div className="text-gray-500 text-sm">Bạn chưa check-in tại cửa hàng nào</div>
        ) : (
          <div className="space-y-3">
            {checkins.map((c) => (
              <div key={c.id} className="border-l-4 border-brand-500 pl-3 py-1">
                <Link to={`/cua-hang/${c.store_id}`} className="font-medium text-gray-900 hover:text-brand-700 inline-flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-brand-600" />{c.store_name}
                </Link>
                <div className="text-sm text-gray-500">{c.address}</div>
                <div className="text-xs text-gray-400">Thời gian: {new Date(c.created_at).toLocaleString('vi-VN')} · Khoảng cách: {c.distance_m}m</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
