import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import api, { formatVND } from '../api';

export default function RegionDetail() {
  const { id } = useParams();
  const [r, setR] = useState(null);
  useEffect(() => { api.get(`/regions/${id}`).then((res) => setR(res.data)); }, [id]);
  if (!r) return <div className="text-center py-20 text-gray-500">Đang tải...</div>;
  return (
    <div>
      <div className="relative">
        <div className="aspect-[16/6] overflow-hidden">
          <img src={r.image} alt={r.name} className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 max-w-7xl mx-auto px-4 py-10 text-white">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur text-sm mb-3">
            <MapPin className="w-4 h-4" />Địa danh nổi tiếng
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-2 drop-shadow">{r.name}</h1>
          <p className="text-lg max-w-3xl opacity-95">{r.description}</p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 py-10">
        <h2 className="text-2xl font-bold mb-5">Đặc sản tại đây</h2>
        {r.products?.length === 0 ? (
          <div className="text-gray-500">Chưa có đặc sản</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {r.products?.map((p) => (
              <Link key={p.id} to={`/dac-san/${p.id}`} className="card overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 group">
                <div className="aspect-square overflow-hidden">
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                </div>
                <div className="p-3">
                  <div className="font-semibold text-sm text-gray-900 line-clamp-1">{p.name}</div>
                  <div className="text-brand-700 font-bold text-sm mt-1">{formatVND(p.price)}</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
