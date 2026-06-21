import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, MapPin, AlertTriangle, Star, Eye, User, Store, CheckCircle2, Send } from 'lucide-react';
import api, { formatVND } from '../api';
import { useAuth } from '../auth.jsx';

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [p, setP] = useState(null);
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(5);
  const [msg, setMsg] = useState('');
  const [favorited, setFavorited] = useState(false);

  const load = async () => {
    const r = await api.get(`/products/${id}`);
    setP(r.data);
    const c = await api.get(`/comments/product/${id}`);
    setComments(c.data);
    if (user) {
      const f = await api.get(`/favorites/check/${id}`);
      setFavorited(f.data.favorited);
    }
  };
  useEffect(() => { load(); }, [id, user]);

  const toggleFav = async () => {
    if (!user) return alert('Vui lòng đăng nhập');
    if (favorited) {
      await api.delete(`/favorites/${id}`);
      setFavorited(false);
    } else {
      await api.post(`/favorites/${id}`);
      setFavorited(true);
    }
  };

  const submitComment = async (e) => {
    e.preventDefault();
    setMsg('');
    if (!user) return setMsg('Vui lòng đăng nhập để bình luận');
    try {
      await api.post('/comments', { product_id: parseInt(id), content, rating });
      setContent('');
      setMsg('Đã đăng bình luận!');
      load();
    } catch (e) {
      setMsg(e.response?.data?.message || 'Lỗi');
    }
  };

  if (!p) return <div className="text-center py-20 text-gray-500">Đang tải...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-8 mb-8">
        <div className="card overflow-hidden shadow-md">
          <img src={p.image} alt={p.name} className="w-full h-full object-cover aspect-square" />
        </div>
        <div>
          <div className="text-sm text-brand-600 font-medium mb-2 inline-flex items-center gap-1">
            <Link to="/dac-san" className="hover:underline">Đặc sản</Link>
            {p.region_name && (
              <>
                <span>/</span>
                <MapPin className="w-3.5 h-3.5" />
                <Link to={`/dia-danh/${p.region_id}`} className="hover:underline">{p.region_name}</Link>
              </>
            )}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">{p.name}</h1>
          <div className="flex items-center gap-4 mb-5">
            <span className="text-3xl font-bold text-brand-700">{formatVND(p.price)}</span>
            <span className="inline-flex items-center gap-1 text-xs text-gray-400">
              <Eye className="w-4 h-4" />{p.views} lượt xem
            </span>
          </div>
          <p className="text-gray-700 leading-relaxed mb-6">{p.description}</p>
          <div className="flex flex-wrap gap-3 mb-6 items-center">
            <button
              onClick={toggleFav}
              className={'btn ' + (favorited ? 'bg-rose-100 text-rose-700 border border-rose-300 hover:bg-rose-200' : 'btn-outline')}
            >
              <Heart className={'w-4 h-4 ' + (favorited ? 'fill-rose-600 text-rose-600' : '')} />
              {favorited ? 'Đã yêu thích' : 'Lưu yêu thích'}
            </button>
            <span className="inline-flex items-center gap-1 text-sm text-gray-500">
              <User className="w-4 h-4" />Người đăng: <b className="text-gray-700">{p.owner_name}</b>
            </span>
          </div>

          <div>
            <h3 className="inline-flex items-center gap-2 font-semibold text-gray-900 mb-3">
              <Store className="w-5 h-5 text-brand-600" />Cửa hàng bán đặc sản này:
            </h3>
            {p.stores?.length === 0 ? (
              <div className="text-gray-500 text-sm">Chưa có cửa hàng</div>
            ) : (
              <div className="space-y-2">
                {p.stores?.map((s) => (
                  <Link key={s.id} to={`/cua-hang/${s.id}`} className="block card p-3 hover:shadow-md hover:border-brand-300 transition">
                    <div className="font-medium text-gray-900 inline-flex items-center gap-1.5">
                      <Store className="w-4 h-4 text-brand-600" />{s.name}
                    </div>
                    <div className="text-sm text-gray-500 inline-flex items-center gap-1.5 mt-1">
                      <MapPin className="w-3.5 h-3.5" />{s.address}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card p-6 shadow-sm">
        <h2 className="text-xl font-bold mb-1">Bình luận ({comments.length})</h2>
        <p className="inline-flex items-start gap-1.5 text-sm text-gray-500 mb-5">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          Lưu ý: Chỉ người đã check-in (đến cửa hàng trong bán kính 200m) mới có thể bình luận.
        </p>

        {user && (
          <form onSubmit={submitComment} className="mb-6 border-b pb-6">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium">Đánh giá:</span>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  type="button"
                  key={n}
                  onClick={() => setRating(n)}
                  className="transition hover:scale-110"
                  aria-label={`${n} sao`}
                >
                  <Star className={'w-6 h-6 ' + (n <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300')} />
                </button>
              ))}
            </div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              rows={3}
              placeholder="Chia sẻ trải nghiệm của bạn về đặc sản này..."
              className="input mb-2"
            />
            <div className="flex justify-between items-center">
              {msg && <span className={'text-sm ' + (msg.includes('Đã đăng') ? 'text-green-600' : 'text-rose-600')}>{msg}</span>}
              <button className="btn btn-primary ml-auto"><Send className="w-4 h-4" />Đăng bình luận</button>
            </div>
          </form>
        )}

        <div className="space-y-4">
          {comments.length === 0 && <div className="text-gray-500 text-sm">Chưa có bình luận</div>}
          {comments.map((c) => (
            <div key={c.id} className="border-b pb-4 last:border-0">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-200 to-brand-100 flex items-center justify-center text-brand-700 font-semibold">{c.user_name[0]}</div>
                <div>
                  <div className="font-medium text-gray-900 text-sm">{c.user_name}</div>
                  <div className="text-xs text-gray-400">{new Date(c.created_at).toLocaleString('vi-VN')}</div>
                </div>
                {c.verified_checkin === 1 && (
                  <span className="badge bg-green-100 text-green-700 ml-auto inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />Đã check-in tại {c.store_name}
                  </span>
                )}
              </div>
              <div className="flex gap-0.5 mb-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className={'w-4 h-4 ' + (n <= c.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300')} />
                ))}
              </div>
              <p className="text-gray-700 text-sm">{c.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
