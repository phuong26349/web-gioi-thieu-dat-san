import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, LogIn, Info } from 'lucide-react';
import { useAuth } from '../auth.jsx';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const u = await login(email, password);
      if (u.role === 'admin') nav('/admin');
      else if (u.role === 'owner') nav('/owner');
      else nav('/');
    } catch (e) {
      setErr(e.response?.data?.message || 'Đăng nhập thất bại');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="card p-8 shadow-md">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white shadow-md mb-4">
          <LogIn className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Đăng nhập</h1>
        <p className="text-gray-500 mb-6">Đăng nhập để bình luận, lưu yêu thích và check-in</p>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-700">Email</label>
            <div className="relative mt-1">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                required
                className="input !pl-10"
                placeholder="Nhập email của bạn, ví dụ: ban@email.com"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Mật khẩu</label>
            <div className="relative mt-1">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                required
                className="input !pl-10"
                placeholder="Nhập mật khẩu của bạn"
              />
            </div>
          </div>
          {err && <div className="text-sm text-rose-600">{err}</div>}
          <button disabled={busy} className="btn btn-primary w-full">
            <LogIn className="w-4 h-4" />
            {busy ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>
        <div className="mt-4 text-sm text-gray-500">
          Chưa có tài khoản? <Link to="/dang-ky" className="text-brand-600 font-medium hover:underline">Đăng ký ngay</Link>
        </div>
        <div className="mt-6 p-4 bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200 rounded-lg text-xs text-orange-900">
          <div className="inline-flex items-center gap-1.5 font-semibold mb-2">
            <Info className="w-4 h-4" />Tài khoản demo:
          </div>
          <div>Admin: <code className="bg-white/60 px-1.5 py-0.5 rounded">admin@nt.vn / admin123</code></div>
          <div>Owner: <code className="bg-white/60 px-1.5 py-0.5 rounded">owner@nt.vn / owner123</code></div>
          <div>User: <code className="bg-white/60 px-1.5 py-0.5 rounded">user@nt.vn / user123</code></div>
        </div>
      </div>
    </div>
  );
}
