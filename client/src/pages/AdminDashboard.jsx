import { useEffect, useState } from 'react';
import { Route, Routes, NavLink, Link } from 'react-router-dom';
import {
  BarChart3,
  Users,
  CheckCircle,
  Database,
  Download,
  Upload,
  Trash2,
  Award,
  Eye,
  ShoppingBag,
  Clock,
  Store,
  MessageSquare,
  MapPinned,
  Crown,
  X,
  AlertTriangle,
  Terminal,
} from 'lucide-react';
import api, { formatVND } from '../api';
import { useAuth } from '../auth.jsx';

function Layout({ children }) {
  const cls = ({ isActive }) =>
    'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ' +
    (isActive ? 'bg-brand-100 text-brand-700' : 'text-gray-700 hover:bg-orange-100');
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex gap-2 mb-6 border-b pb-3 flex-wrap">
        <NavLink to="/admin" end className={cls}><BarChart3 className="w-4 h-4" />Thống kê</NavLink>
        <NavLink to="/admin/nguoi-dung" className={cls}><Users className="w-4 h-4" />Người dùng</NavLink>
        <NavLink to="/admin/duyet-san-pham" className={cls}><CheckCircle className="w-4 h-4" />Duyệt sản phẩm</NavLink>
        <NavLink to="/admin/sao-luu" className={cls}><Database className="w-4 h-4" />Sao lưu CSDL</NavLink>
      </div>
      {children}
    </div>
  );
}

function Stats() {
  const [s, setS] = useState(null);
  useEffect(() => { api.get('/admin/stats').then((r) => setS(r.data)); }, []);
  if (!s) return <div className="text-gray-500">Đang tải...</div>;
  const cards = [
    { t: 'Tổng người dùng', v: s.users, c: 'from-blue-500 to-blue-600', Icon: Users },
    { t: 'Chủ cửa hàng', v: s.owners, c: 'from-purple-500 to-purple-600', Icon: Crown },
    { t: 'Sản phẩm đã duyệt', v: s.approved, c: 'from-green-500 to-green-600', Icon: CheckCircle },
    { t: 'Sản phẩm chờ duyệt', v: s.pending, c: 'from-yellow-500 to-amber-500', Icon: Clock },
    { t: 'Tổng cửa hàng', v: s.stores, c: 'from-pink-500 to-rose-500', Icon: Store },
    { t: 'Lượt check-in', v: s.checkins, c: 'from-indigo-500 to-indigo-600', Icon: MapPinned },
    { t: 'Bình luận', v: s.comments, c: 'from-teal-500 to-cyan-500', Icon: MessageSquare },
    { t: 'Tổng sản phẩm', v: s.products, c: 'from-brand-500 to-brand-600', Icon: ShoppingBag },
  ];
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4 inline-flex items-center gap-2">
        <BarChart3 className="w-6 h-6 text-brand-600" />Thống kê tổng quan
      </h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {cards.map((c) => (
          <div key={c.t} className="card p-5 hover:shadow-md transition">
            <div className={'w-11 h-11 rounded-xl bg-gradient-to-br ' + c.c + ' mb-3 flex items-center justify-center text-white shadow-sm'}>
              <c.Icon className="w-5 h-5" />
            </div>
            <div className="text-3xl font-bold text-gray-900">{c.v}</div>
            <div className="text-sm text-gray-500">{c.t}</div>
          </div>
        ))}
      </div>
      <div className="card p-6 shadow-sm">
        <h2 className="font-bold text-lg mb-3 inline-flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-500" />Top sản phẩm xem nhiều
        </h2>
        <table className="w-full text-sm">
          <thead className="bg-orange-50 text-left">
            <tr><th className="p-2">#</th><th className="p-2">Tên</th><th className="p-2">Lượt xem</th></tr>
          </thead>
          <tbody>
            {s.topProducts.map((p, i) => (
              <tr key={p.id} className="border-t">
                <td className="p-2">{i + 1}</td>
                <td className="p-2"><Link to={`/dac-san/${p.id}`} className="hover:underline text-brand-700 font-medium">{p.name}</Link></td>
                <td className="p-2 inline-flex items-center gap-1"><Eye className="w-4 h-4 text-gray-400" />{p.views}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UsersPage() {
  const [items, setItems] = useState([]);
  const load = () => api.get('/admin/users').then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);
  const update = async (id, payload) => { await api.put(`/admin/users/${id}`, payload); load(); };
  const del = async (id) => { if (confirm('Xoá user này?')) { await api.delete(`/admin/users/${id}`); load(); } };
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4 inline-flex items-center gap-2">
        <Users className="w-6 h-6 text-brand-600" />Quản lý người dùng ({items.length})
      </h1>
      <div className="card overflow-x-auto shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-orange-50 text-left"><tr>
            <th className="p-3">Họ tên</th><th className="p-3">Email</th><th className="p-3">Vai trò</th><th className="p-3">Trạng thái</th><th className="p-3">Hành động</th>
          </tr></thead>
          <tbody>
            {items.map((u) => (
              <tr key={u.id} className="border-t hover:bg-orange-50/40 transition">
                <td className="p-3 font-medium">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">
                  <select className="input py-1" value={u.role} onChange={(e) => update(u.id, { role: e.target.value })}>
                    <option value="user">user</option>
                    <option value="owner">owner</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="p-3">
                  <button onClick={() => update(u.id, { status: u.status === 'active' ? 'banned' : 'active' })}
                    className={'badge ' + (u.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-rose-100 text-rose-700')}>
                    {u.status === 'active' ? 'Hoạt động' : 'Đã khoá'}
                  </button>
                </td>
                <td className="p-3">
                  <button onClick={() => del(u.id)} className="inline-flex items-center gap-1 text-rose-600 hover:underline">
                    <Trash2 className="w-4 h-4" />Xoá
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PendingProducts() {
  const [items, setItems] = useState([]);
  const load = () => api.get('/admin/products/pending').then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);
  const approve = async (id) => { await api.put(`/admin/products/${id}/approve`); load(); };
  const reject = async (id) => { await api.put(`/admin/products/${id}/reject`); load(); };
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4 inline-flex items-center gap-2">
        <CheckCircle className="w-6 h-6 text-brand-600" />Sản phẩm chờ duyệt ({items.length})
      </h1>
      {items.length === 0 ? <div className="text-gray-500">Không có sản phẩm chờ duyệt</div> : (
        <div className="grid md:grid-cols-2 gap-4">
          {items.map((p) => (
            <div key={p.id} className="card overflow-hidden flex shadow-sm">
              <img src={p.image} className="w-32 h-32 object-cover" alt="" />
              <div className="p-4 flex-1">
                <div className="font-bold">{p.name}</div>
                <div className="text-xs text-gray-500">{p.region_name} · bởi {p.owner_name}</div>
                <div className="text-brand-700 font-semibold mt-1">{formatVND(p.price)}</div>
                <div className="text-sm text-gray-500 line-clamp-2 my-1">{p.short_desc}</div>
                <div className="flex gap-2 mt-2">
                  <button onClick={() => approve(p.id)} className="btn bg-green-600 text-white hover:bg-green-700 text-xs">
                    <CheckCircle className="w-3.5 h-3.5" />Duyệt
                  </button>
                  <button onClick={() => reject(p.id)} className="btn bg-rose-600 text-white hover:bg-rose-700 text-xs">
                    <X className="w-3.5 h-3.5" />Từ chối
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Backup() {
  const [msg, setMsg] = useState('');
  const [kind, setKind] = useState('info');
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState(null);

  const handleExport = async () => {
    setMsg('Đang chuẩn bị file SQL...'); setKind('info');
    try {
      const res = await api.get('/admin/db/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/sql' }));
      const cd = res.headers['content-disposition'] || '';
      const m = cd.match(/filename="([^"]+)"/);
      const fname = m ? m[1] : 'backup.sql';
      const a = document.createElement('a');
      a.href = url; a.download = fname; a.click();
      window.URL.revokeObjectURL(url);
      setMsg('Đã tải xuống ' + fname); setKind('success');
    } catch (e) {
      setMsg('Lỗi export: ' + (e.message || '')); setKind('error');
    }
  };

  const handleImport = async (e) => {
    e.preventDefault();
    if (!file) { setMsg('Chọn file .sql trước'); setKind('error'); return; }
    if (!confirm('Cảnh báo: thao tác này sẽ XOÁ toàn bộ dữ liệu hiện tại và thay bằng file SQL. Tiếp tục?')) return;
    setBusy(true); setMsg('Đang import...'); setKind('info');
    const fd = new FormData();
    fd.append('file', file);
    try {
      await api.post('/admin/db/import', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setMsg('Import thành công! Trang sẽ tải lại sau 2 giây.'); setKind('success');
      setTimeout(() => window.location.reload(), 2000);
    } catch (err) {
      setMsg('Lỗi: ' + (err.response?.data?.message || err.message)); setKind('error');
    } finally {
      setBusy(false);
    }
  };

  const msgCls = kind === 'success' ? 'text-green-700' : kind === 'error' ? 'text-rose-700' : 'text-gray-700';

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4 inline-flex items-center gap-2">
        <Database className="w-6 h-6 text-brand-600" />Sao lưu / Phục hồi CSDL
      </h1>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-6 shadow-sm">
          <h2 className="font-bold text-lg mb-2 inline-flex items-center gap-2">
            <Download className="w-5 h-5 text-green-600" />Xuất CSDL (Export)
          </h2>
          <p className="text-sm text-gray-500 mb-4">Tải xuống toàn bộ cấu trúc và dữ liệu hệ thống dưới dạng file .sql (UTF-8). File có thể import vào MySQL Workbench, phpMyAdmin hoặc command line.</p>
          <button onClick={handleExport} className="btn btn-primary">
            <Download className="w-4 h-4" />Tải xuống file .sql
          </button>
        </div>
        <div className="card p-6 shadow-sm">
          <h2 className="font-bold text-lg mb-2 inline-flex items-center gap-2">
            <Upload className="w-5 h-5 text-rose-600" />Nhập CSDL (Import)
          </h2>
          <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded p-3 mb-4 inline-flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span><b>Cảnh báo:</b> Import sẽ ghi đè toàn bộ CSDL hiện tại. Hãy export sao lưu trước khi thực hiện.</span>
          </p>
          <form onSubmit={handleImport} className="space-y-3">
            <input
              type="file"
              accept=".sql"
              onChange={(e) => setFile(e.target.files[0])}
              className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-orange-100 file:px-3 file:py-2 file:text-brand-700 file:font-medium hover:file:bg-orange-200"
              required
            />
            <button disabled={busy} className="btn btn-outline">
              <Upload className="w-4 h-4" />{busy ? 'Đang import...' : 'Bắt đầu import'}
            </button>
          </form>
        </div>
      </div>
      {msg && <div className={'mt-4 text-sm font-medium ' + msgCls}>{msg}</div>}

      <div className="card p-6 mt-6 shadow-sm">
        <h2 className="font-bold text-lg mb-2 inline-flex items-center gap-2">
          <Terminal className="w-5 h-5 text-gray-700" />Sử dụng từ dòng lệnh
        </h2>
        <pre className="bg-gray-900 text-gray-100 text-xs p-4 rounded-lg overflow-x-auto">{`# Export ra database/<tên_db>_<ngày>.sql
cd server && npm run export

# Import file .sql mới nhất từ database/
cd server && npm run import

# Hoặc import file cụ thể
cd server && node import.js path/to/file.sql

# Hoặc dùng trực tiếp MySQL CLI:
mysql -uroot -proot < database/ninhthuan_dacsan.sql`}</pre>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  if (!user || user.role !== 'admin') return <div className="max-w-md mx-auto py-12 text-center">Cần quyền Admin</div>;
  return (
    <Layout>
      <Routes>
        <Route path="" element={<Stats />} />
        <Route path="nguoi-dung" element={<UsersPage />} />
        <Route path="duyet-san-pham" element={<PendingProducts />} />
        <Route path="sao-luu" element={<Backup />} />
      </Routes>
    </Layout>
  );
}
