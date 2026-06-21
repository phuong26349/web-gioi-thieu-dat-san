import { useEffect, useState } from 'react';
import { Link, Route, Routes, NavLink, useNavigate } from 'react-router-dom';
import {
  Package,
  Store,
  Plus,
  Trash2,
  MapPin,
  Image as ImageIcon,
  DollarSign,
  Phone,
  FileText,
  Locate,
  Save,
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
        <NavLink to="/owner" end className={cls}><Package className="w-4 h-4" />Sản phẩm của tôi</NavLink>
        <NavLink to="/owner/them-san-pham" className={cls}><Plus className="w-4 h-4" />Đăng sản phẩm</NavLink>
        <NavLink to="/owner/cua-hang" className={cls}><Store className="w-4 h-4" />Cửa hàng của tôi</NavLink>
        <NavLink to="/owner/them-cua-hang" className={cls}><Plus className="w-4 h-4" />Thêm cửa hàng</NavLink>
      </div>
      {children}
    </div>
  );
}

function MyProducts() {
  const [items, setItems] = useState([]);
  const load = () => api.get('/products/owner/mine').then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);
  const del = async (id) => {
    if (!confirm('Xoá sản phẩm này?')) return;
    await api.delete(`/products/${id}`);
    load();
  };
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4 inline-flex items-center gap-2">
        <Package className="w-6 h-6 text-brand-600" />Sản phẩm của tôi ({items.length})
      </h1>
      <div className="card overflow-x-auto shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-orange-50 text-left">
            <tr>
              <th className="p-3">Ảnh</th><th className="p-3">Tên</th><th className="p-3">Địa danh</th><th className="p-3">Giá</th><th className="p-3">Trạng thái</th><th className="p-3">Lượt xem</th><th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id} className="border-t hover:bg-orange-50/40 transition">
                <td className="p-3"><img src={p.image} className="w-14 h-14 object-cover rounded-lg" alt="" /></td>
                <td className="p-3 font-medium"><Link to={`/dac-san/${p.id}`} className="hover:underline">{p.name}</Link></td>
                <td className="p-3">{p.region_name}</td>
                <td className="p-3 text-brand-700 font-semibold">{formatVND(p.price)}</td>
                <td className="p-3">
                  <span className={'badge ' + (p.status === 'approved' ? 'bg-green-100 text-green-700' : p.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-rose-100 text-rose-700')}>
                    {p.status === 'approved' ? 'Đã duyệt' : p.status === 'pending' ? 'Chờ duyệt' : 'Từ chối'}
                  </span>
                </td>
                <td className="p-3">{p.views}</td>
                <td className="p-3">
                  <button onClick={() => del(p.id)} className="inline-flex items-center gap-1 text-rose-600 hover:underline">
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

function AddProduct() {
  const [data, setData] = useState({ name: '', description: '', short_desc: '', price: 0, image: '', region_id: '' });
  const [regions, setRegions] = useState([]);
  const [msg, setMsg] = useState('');
  const nav = useNavigate();
  useEffect(() => { api.get('/regions').then((r) => setRegions(r.data)); }, []);
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/products', data);
      setMsg('Đã đăng sản phẩm, chờ admin duyệt!');
      setTimeout(() => nav('/owner'), 1500);
    } catch (e) {
      setMsg(e.response?.data?.message || 'Lỗi');
    }
  };
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-4 inline-flex items-center gap-2">
        <Plus className="w-6 h-6 text-brand-600" />Đăng sản phẩm mới
      </h1>
      <form onSubmit={submit} className="card p-6 space-y-3 shadow-sm">
        <div>
          <label className="text-sm font-medium">Tên sản phẩm</label>
          <input
            className="input mt-1"
            value={data.name}
            onChange={(e) => setData({ ...data, name: e.target.value })}
            required
            placeholder="Ví dụ: Nho xanh Ninh Thuận"
          />
        </div>
        <div>
          <label className="text-sm font-medium">Mô tả ngắn</label>
          <input
            className="input mt-1"
            value={data.short_desc}
            onChange={(e) => setData({ ...data, short_desc: e.target.value })}
            placeholder="Mô tả ngắn gọn dưới 1 dòng"
          />
        </div>
        <div>
          <label className="text-sm font-medium">Mô tả chi tiết</label>
          <textarea
            className="input mt-1"
            rows={4}
            value={data.description}
            onChange={(e) => setData({ ...data, description: e.target.value })}
            placeholder="Mô tả chi tiết về sản phẩm, hương vị, cách chế biến..."
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium">Giá (VND)</label>
            <div className="relative mt-1">
              <DollarSign className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="number"
                className="input !pl-10"
                value={data.price}
                onChange={(e) => setData({ ...data, price: parseInt(e.target.value) || 0 })}
                placeholder="Ví dụ: 80000"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Địa danh</label>
            <select
              className="input mt-1"
              value={data.region_id}
              onChange={(e) => setData({ ...data, region_id: e.target.value })}
            >
              <option value="">-- Chọn địa danh --</option>
              {regions.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="text-sm font-medium">URL ảnh</label>
          <div className="relative mt-1">
            <ImageIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              className="input !pl-10"
              value={data.image}
              onChange={(e) => setData({ ...data, image: e.target.value })}
              placeholder="https://example.com/anh-san-pham.jpg"
            />
          </div>
        </div>
        {msg && <div className="text-sm text-green-600">{msg}</div>}
        <button className="btn btn-primary"><Plus className="w-4 h-4" />Đăng sản phẩm</button>
      </form>
    </div>
  );
}

function MyStores() {
  const [items, setItems] = useState([]);
  useEffect(() => { api.get('/stores/owner/mine').then((r) => setItems(r.data)); }, []);
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4 inline-flex items-center gap-2">
        <Store className="w-6 h-6 text-brand-600" />Cửa hàng của tôi ({items.length})
      </h1>
      <div className="grid md:grid-cols-2 gap-4">
        {items.map((s) => (
          <Link key={s.id} to={`/cua-hang/${s.id}`} className="card overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 flex">
            <img src={s.image} className="w-32 h-32 object-cover" alt="" />
            <div className="p-4 flex-1">
              <div className="font-bold inline-flex items-center gap-1.5">
                <Store className="w-4 h-4 text-brand-600" />{s.name}
              </div>
              <div className="text-sm text-gray-500 inline-flex items-start gap-1.5 mt-1">
                <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />{s.address}
              </div>
              <div className="text-xs text-gray-400 mt-1">{parseFloat(s.lat).toFixed(4)}, {parseFloat(s.lng).toFixed(4)}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function AddStore() {
  const [data, setData] = useState({ name: '', address: '', phone: '', description: '', image: '', lat: 11.5797, lng: 108.9580, region_id: '' });
  const [regions, setRegions] = useState([]);
  const [msg, setMsg] = useState('');
  const nav = useNavigate();
  useEffect(() => { api.get('/regions').then((r) => setRegions(r.data)); }, []);
  const useMyLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => setData({ ...data, lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setMsg('Không lấy được vị trí')
    );
  };
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/stores', data);
      setMsg('Đã thêm cửa hàng');
      setTimeout(() => nav('/owner/cua-hang'), 1200);
    } catch (e) {
      setMsg(e.response?.data?.message || 'Lỗi');
    }
  };
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-4 inline-flex items-center gap-2">
        <Plus className="w-6 h-6 text-brand-600" />Thêm cửa hàng mới
      </h1>
      <form onSubmit={submit} className="card p-6 space-y-3 shadow-sm">
        <div>
          <label className="text-sm font-medium">Tên cửa hàng</label>
          <div className="relative mt-1">
            <Store className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              className="input !pl-10"
              value={data.name}
              onChange={(e) => setData({ ...data, name: e.target.value })}
              required
              placeholder="Tên cửa hàng, ví dụ: Vườn nho Ba Mọi"
            />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium">Địa chỉ</label>
          <div className="relative mt-1">
            <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              className="input !pl-10"
              value={data.address}
              onChange={(e) => setData({ ...data, address: e.target.value })}
              required
              placeholder="Số nhà, đường, xã/phường, huyện/thành phố"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium">Số điện thoại</label>
            <div className="relative mt-1">
              <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                className="input !pl-10"
                value={data.phone}
                onChange={(e) => setData({ ...data, phone: e.target.value })}
                placeholder="0259 3888 666"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Địa danh</label>
            <select
              className="input mt-1"
              value={data.region_id}
              onChange={(e) => setData({ ...data, region_id: e.target.value })}
            >
              <option value="">-- Chọn địa danh --</option>
              {regions.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium">Vĩ độ (lat)</label>
            <input
              type="number"
              step="any"
              className="input mt-1"
              value={data.lat}
              onChange={(e) => setData({ ...data, lat: parseFloat(e.target.value) })}
              required
              placeholder="Ví dụ: 11.5797"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Kinh độ (lng)</label>
            <input
              type="number"
              step="any"
              className="input mt-1"
              value={data.lng}
              onChange={(e) => setData({ ...data, lng: parseFloat(e.target.value) })}
              required
              placeholder="Ví dụ: 108.9580"
            />
          </div>
        </div>
        <button type="button" onClick={useMyLocation} className="btn btn-outline text-sm">
          <Locate className="w-4 h-4" />Lấy vị trí hiện tại
        </button>
        <div>
          <label className="text-sm font-medium">Mô tả</label>
          <div className="relative mt-1">
            <FileText className="w-4 h-4 absolute left-3 top-3 text-gray-400 pointer-events-none" />
            <textarea
              className="input !pl-10"
              rows={3}
              value={data.description}
              onChange={(e) => setData({ ...data, description: e.target.value })}
              placeholder="Mô tả về cửa hàng, giờ mở cửa, đặc điểm nổi bật..."
            />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium">URL ảnh</label>
          <div className="relative mt-1">
            <ImageIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              className="input !pl-10"
              value={data.image}
              onChange={(e) => setData({ ...data, image: e.target.value })}
              placeholder="https://example.com/anh-cua-hang.jpg"
            />
          </div>
        </div>
        {msg && <div className="text-sm text-green-600">{msg}</div>}
        <button className="btn btn-primary"><Save className="w-4 h-4" />Lưu cửa hàng</button>
      </form>
    </div>
  );
}

export default function OwnerDashboard() {
  const { user } = useAuth();
  if (!user || (user.role !== 'owner' && user.role !== 'admin')) {
    return <div className="max-w-md mx-auto py-12 text-center">Bạn cần là chủ cửa hàng để truy cập</div>;
  }
  return (
    <Layout>
      <Routes>
        <Route path="" element={<MyProducts />} />
        <Route path="them-san-pham" element={<AddProduct />} />
        <Route path="cua-hang" element={<MyStores />} />
        <Route path="them-cua-hang" element={<AddStore />} />
      </Routes>
    </Layout>
  );
}
