import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, UserPlus, Users } from 'lucide-react';
import { useAuth } from '../auth.jsx';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [data, setData] = useState({ name: '', email: '', password: '', role: 'user' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      await register(data);
      nav('/dang-nhap');
    } catch (e) {
      setErr(e.response?.data?.message || 'Đăng ký thất bại');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="card p-8 shadow-md">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white shadow-md mb-4">
          <UserPlus className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Đăng ký tài khoản</h1>
        <p className="text-gray-500 mb-6">Tham gia cộng đồng yêu đặc sản Ninh Thuận</p>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-700">Họ tên</label>
            <div className="relative mt-1">
              <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                value={data.name}
                onChange={(e) => setData({ ...data, name: e.target.value })}
                required
                className="input !pl-10"
                placeholder="Họ và tên đầy đủ"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Email</label>
            <div className="relative mt-1">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="email"
                value={data.email}
                onChange={(e) => setData({ ...data, email: e.target.value })}
                required
                className="input !pl-10"
                placeholder="Nhập địa chỉ email"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Mật khẩu</label>
            <div className="relative mt-1">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="password"
                value={data.password}
                onChange={(e) => setData({ ...data, password: e.target.value })}
                required
                minLength={6}
                className="input !pl-10"
                placeholder="Mật khẩu tối thiểu 6 ký tự"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Bạn là</label>
            <div className="relative mt-1">
              <Users className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <select
                value={data.role}
                onChange={(e) => setData({ ...data, role: e.target.value })}
                className="input !pl-10"
              >
                <option value="user">Người dùng (mua, bình luận)</option>
                <option value="owner">Chủ cửa hàng (đăng sản phẩm)</option>
              </select>
            </div>
          </div>
          {err && <div className="text-sm text-rose-600">{err}</div>}
          <button disabled={busy} className="btn btn-primary w-full">
            <UserPlus className="w-4 h-4" />
            {busy ? 'Đang xử lý...' : 'Đăng ký'}
          </button>
        </form>
        <div className="mt-4 text-sm text-gray-500">
          Đã có tài khoản? <Link to="/dang-nhap" className="text-brand-600 font-medium hover:underline">Đăng nhập</Link>
        </div>
      </div>
    </div>
  );
}
