import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import api from '../api';

export default function Regions() {
  const [items, setItems] = useState([]);
  useEffect(() => { api.get('/regions').then((r) => setItems(r.data)); }, []);
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-1">Địa danh Ninh Thuận</h1>
      <p className="text-gray-500 mb-6">Khám phá những điểm đến nổi tiếng của vùng đất Phan Rang</p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((r) => (
          <Link key={r.id} to={`/dia-danh/${r.id}`} className="card overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-200 group">
            <div className="aspect-video overflow-hidden relative">
              <img src={r.image} alt={r.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
              <div className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur text-xs font-medium text-brand-700 shadow">
                <MapPin className="w-3.5 h-3.5" />Địa danh
              </div>
            </div>
            <div className="p-5">
              <div className="font-bold text-lg text-gray-900 mb-1">{r.name}</div>
              <div className="text-sm text-gray-500 line-clamp-3 mb-3">{r.description}</div>
              <div className="flex items-center justify-between text-sm">
                <span className="badge bg-brand-100 text-brand-700">{r.product_count} đặc sản</span>
                <span className="inline-flex items-center gap-1 text-brand-600 font-medium group-hover:gap-2 transition-all">
                  Xem chi tiết <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
