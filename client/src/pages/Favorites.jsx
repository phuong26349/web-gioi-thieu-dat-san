import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, HeartOff } from 'lucide-react';
import api, { formatVND } from '../api';
import { useAuth } from '../auth.jsx';

export default function Favorites() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  useEffect(() => { if (user) api.get('/favorites').then((r) => setItems(r.data)); }, [user]);
  if (!user) return <div className="max-w-md mx-auto py-12 text-center">Vui lòng <Link to="/dang-nhap" className="text-brand-600 underline">đăng nhập</Link></div>;
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl md:text-4xl font-bold mb-1 inline-flex items-center gap-2">
        <Heart className="w-8 h-8 fill-rose-500 text-rose-500" />Sản phẩm yêu thích
      </h1>
      <p className="text-gray-500 mb-6">{items.length} sản phẩm đã lưu</p>
      {items.length === 0 ? (
        <div className="card p-12 text-center shadow-sm">
          <HeartOff className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 mb-4">Bạn chưa lưu sản phẩm nào</p>
          <Link to="/dac-san" className="btn btn-primary inline-flex">
            <Heart className="w-4 h-4" />Khám phá đặc sản
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {items.map((p) => (
            <Link key={p.id} to={`/dac-san/${p.id}`} className="card overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 group">
              <div className="aspect-square overflow-hidden relative">
                <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                <div className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/95 backdrop-blur flex items-center justify-center shadow">
                  <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
                </div>
              </div>
              <div className="p-4">
                <div className="inline-flex items-center gap-1 text-xs text-brand-600 font-medium mb-1">
                  <MapPin className="w-3.5 h-3.5" />{p.region_name}
                </div>
                <div className="font-semibold text-gray-900 line-clamp-1">{p.name}</div>
                <div className="text-brand-700 font-bold mt-2">{formatVND(p.price)}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
