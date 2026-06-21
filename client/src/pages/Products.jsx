import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, MapPin, Eye, SearchX } from 'lucide-react';
import api, { formatVND } from '../api';

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [region, setRegion] = useState(params.get('region') || '');
  const [sort, setSort] = useState(params.get('sort') || '');
  const [products, setProducts] = useState([]);
  const [regions, setRegions] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    const p = {};
    if (q) p.q = q;
    if (region) p.region = region;
    if (sort) p.sort = sort;
    const r = await api.get('/products', { params: p });
    setProducts(r.data);
    setLoading(false);
  };

  useEffect(() => { api.get('/regions').then((r) => setRegions(r.data)); }, []);
  useEffect(() => { load(); }, [region, sort]);

  const submit = (e) => {
    e.preventDefault();
    setParams({ q, region, sort });
    load();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-1">Danh sách đặc sản</h1>
        <p className="text-gray-500">Khám phá toàn bộ đặc sản Ninh Thuận</p>
      </div>

      <form onSubmit={submit} className="card p-4 mb-6 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none z-10" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm tên đặc sản, ví dụ: nho, táo, tỏi..."
            className="input !pl-10"
          />
        </div>
        <select value={region} onChange={(e) => setRegion(e.target.value)} className="input md:w-56">
          <option value="">Tất cả địa danh</option>
          {regions.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="input md:w-48">
          <option value="">Mới nhất</option>
          <option value="views">Xem nhiều nhất</option>
          <option value="price_asc">Giá tăng dần</option>
          <option value="price_desc">Giá giảm dần</option>
        </select>
        <button className="btn btn-primary"><Search className="w-4 h-4" />Tìm kiếm</button>
      </form>

      {loading ? (
        <div className="text-center py-16 text-gray-500">Đang tải...</div>
      ) : products.length === 0 ? (
        <div className="card p-12 text-center">
          <SearchX className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">Không tìm thấy đặc sản phù hợp</p>
          <p className="text-sm text-gray-400 mt-1">Thử thay đổi từ khoá hoặc bộ lọc</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {products.map((p) => (
            <Link key={p.id} to={`/dac-san/${p.id}`} className="card overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 group">
              <div className="aspect-square bg-orange-100 overflow-hidden">
                <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
              </div>
              <div className="p-4">
                <div className="inline-flex items-center gap-1 text-xs text-brand-600 font-medium mb-1">
                  <MapPin className="w-3.5 h-3.5" />{p.region_name}
                </div>
                <div className="font-semibold text-gray-900 line-clamp-1">{p.name}</div>
                <div className="text-sm text-gray-500 line-clamp-2 mt-1 min-h-[2.5rem]">{p.short_desc}</div>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-brand-700 font-bold">{formatVND(p.price)}</span>
                  <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                    <Eye className="w-3.5 h-3.5" />{p.views}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
