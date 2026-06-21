import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, MapPin, Heart, Eye, ArrowRight, Sparkles } from 'lucide-react';
import api, { formatVND } from '../api';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [regions, setRegions] = useState([]);
  useEffect(() => {
    api.get('/products?sort=views').then((r) => setProducts(r.data.slice(0, 6)));
    api.get('/regions').then((r) => setRegions(r.data.slice(0, 6)));
  }, []);

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-600 via-brand-700 to-amber-900" />
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1600)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 py-24 md:py-28 text-white">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur border border-white/20 text-sm font-medium mb-5">
            <Sparkles className="w-4 h-4" />
            Khám phá đặc sản chính gốc
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold mb-5 drop-shadow-md leading-tight">
            Hương vị <span className="text-amber-200">Ninh Thuận</span>
          </h1>
          <p className="text-lg md:text-xl max-w-2xl text-orange-50 mb-9 leading-relaxed">
            Khám phá đặc sản và địa danh độc đáo của vùng đất nắng gió Phan Rang - Tháp Chàm. Nho, táo, tỏi, gốm Chăm, hải sản Vĩnh Hy...
          </p>
          <div className="flex gap-3 flex-wrap">
            <Link to="/dac-san" className="btn bg-white text-brand-700 hover:bg-orange-50 px-6 py-3 text-base font-semibold shadow-lg">
              <Heart className="w-5 h-5" />Khám phá đặc sản
            </Link>
            <Link to="/dia-danh" className="btn border-2 border-white text-white hover:bg-white/10 px-6 py-3 text-base font-semibold">
              <MapPin className="w-5 h-5" />Xem địa danh
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Đặc sản nổi bật</h2>
            <p className="text-gray-500 mt-1">Những sản phẩm được yêu thích nhất</p>
          </div>
          <Link to="/dac-san" className="inline-flex items-center gap-1 text-brand-600 hover:text-brand-700 text-sm font-semibold">
            Xem tất cả <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <Link key={p.id} to={`/dac-san/${p.id}`} className="card overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 group">
              <div className="aspect-video bg-orange-100 overflow-hidden">
                <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
              </div>
              <div className="p-4">
                <div className="inline-flex items-center gap-1 text-xs text-brand-600 font-medium mb-1">
                  <MapPin className="w-3.5 h-3.5" />{p.region_name}
                </div>
                <div className="font-semibold text-gray-900 line-clamp-1">{p.name}</div>
                <div className="text-sm text-gray-500 line-clamp-2 mt-1">{p.short_desc}</div>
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
      </section>

      <section className="bg-gradient-to-br from-orange-100 via-amber-50 to-orange-50 py-14">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Địa danh nổi tiếng</h2>
              <p className="text-gray-500 mt-1">Những điểm đến không thể bỏ qua khi tới Ninh Thuận</p>
            </div>
            <Link to="/dia-danh" className="inline-flex items-center gap-1 text-brand-600 hover:text-brand-700 text-sm font-semibold">
              Xem tất cả <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {regions.map((r) => (
              <Link key={r.id} to={`/dia-danh/${r.id}`} className="card overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 group relative">
                <div className="aspect-[4/3] overflow-hidden">
                  <img src={r.image} alt={r.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                  <div className="inline-flex items-center gap-1 font-bold text-lg">
                    <MapPin className="w-5 h-5" />{r.name}
                  </div>
                  <div className="text-xs opacity-90 mt-0.5">{r.product_count} đặc sản liên quan</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-14 grid md:grid-cols-3 gap-6">
        {[
          { Icon: Award, t: 'Đặc sản chất lượng', d: 'Sản phẩm được kiểm duyệt bởi quản trị viên, đảm bảo nguồn gốc rõ ràng.', color: 'from-amber-100 to-orange-100', iconColor: 'text-amber-600' },
          { Icon: MapPin, t: 'Check-in xác thực', d: 'Bình luận chỉ mở khi bạn đã thực sự đến cửa hàng (xác minh GPS, bán kính 200m).', color: 'from-rose-100 to-orange-100', iconColor: 'text-rose-600' },
          { Icon: Heart, t: 'Lưu yêu thích', d: 'Lưu các đặc sản yêu thích để dễ dàng theo dõi và mua sau.', color: 'from-pink-100 to-rose-100', iconColor: 'text-pink-600' },
        ].map((f, i) => (
          <div key={i} className="card p-7 text-center hover:shadow-lg transition">
            <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center shadow-sm`}>
              <f.Icon className={`w-8 h-8 ${f.iconColor}`} />
            </div>
            <div className="font-bold text-lg text-gray-900 mb-1">{f.t}</div>
            <div className="text-sm text-gray-500 leading-relaxed">{f.d}</div>
          </div>
        ))}
      </section>
    </div>
  );
}
