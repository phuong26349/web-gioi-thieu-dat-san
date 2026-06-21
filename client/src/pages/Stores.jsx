import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Store as StoreIcon } from 'lucide-react';
import api from '../api';

export default function Stores() {
  const [items, setItems] = useState([]);
  useEffect(() => { api.get('/stores').then((r) => setItems(r.data)); }, []);
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-1">Hệ thống cửa hàng</h1>
      <p className="text-gray-500 mb-6">Địa điểm bán đặc sản chính thống tại Ninh Thuận. Đến cửa hàng để check-in và bình luận!</p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((s) => (
          <Link key={s.id} to={`/cua-hang/${s.id}`} className="card overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-200 group">
            <div className="aspect-video overflow-hidden relative">
              <img src={s.image} alt={s.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
              <div className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur text-xs font-medium text-brand-700 shadow">
                <StoreIcon className="w-3.5 h-3.5" />Cửa hàng
              </div>
            </div>
            <div className="p-5">
              <div className="inline-flex items-center gap-1 text-xs text-brand-600 font-medium mb-1">
                <MapPin className="w-3.5 h-3.5" />{s.region_name}
              </div>
              <div className="font-bold text-lg text-gray-900 mb-2">{s.name}</div>
              <div className="text-sm text-gray-600 mb-1.5 inline-flex items-start gap-1.5">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-gray-400" />
                <span>{s.address}</span>
              </div>
              {s.phone && (
                <div className="text-sm text-gray-600 inline-flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-gray-400" />{s.phone}
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
