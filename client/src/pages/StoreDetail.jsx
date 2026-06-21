import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, Phone, Map as MapIcon, CheckCircle2, MapPinned, AlertTriangle, Info } from 'lucide-react';
import api, { formatVND } from '../api';
import { useAuth } from '../auth.jsx';

export default function StoreDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState('');
  const [msgKind, setMsgKind] = useState('info');
  const [busy, setBusy] = useState(false);
  const [checkedIn, setCheckedIn] = useState(false);

  const load = async () => {
    const r = await api.get(`/stores/${id}`);
    setS(r.data);
    if (user) {
      const c = await api.get(`/checkin/check/${id}`).catch(() => ({ data: { checked_in: false } }));
      setCheckedIn(c.data.checked_in);
    }
  };
  useEffect(() => { load(); }, [id, user]);

  const setStatus = (m, kind) => { setMsg(m); setMsgKind(kind); };

  const doCheckin = () => {
    if (!user) { alert('Vui lòng đăng nhập trước khi check-in'); return; }
    if (!navigator.geolocation) { setStatus('Trình duyệt không hỗ trợ định vị', 'error'); return; }
    setBusy(true);
    setStatus('Đang lấy vị trí của bạn...', 'info');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const r = await api.post('/checkin', {
            store_id: parseInt(id),
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
          setStatus(`${r.data.message} (cách ${r.data.distance}m)`, 'success');
          setCheckedIn(true);
        } catch (e) {
          setStatus(e.response?.data?.message || 'Lỗi check-in', 'error');
        } finally {
          setBusy(false);
        }
      },
      (err) => {
        setBusy(false);
        setStatus('Không thể lấy vị trí: ' + err.message + '. Hãy cấp quyền định vị cho trình duyệt.', 'error');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const simulateCheckin = async () => {
    if (!user) { alert('Vui lòng đăng nhập'); return; }
    setBusy(true);
    setStatus('Đang giả lập vị trí ngay tại cửa hàng (chỉ dùng để demo)...', 'info');
    try {
      const r = await api.post('/checkin', { store_id: parseInt(id), lat: s.lat, lng: s.lng });
      setStatus(r.data.message, 'success');
      setCheckedIn(true);
    } catch (e) {
      setStatus(e.response?.data?.message || 'Lỗi', 'error');
    } finally {
      setBusy(false);
    }
  };

  if (!s) return <div className="text-center py-20 text-gray-500">Đang tải...</div>;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lng}`;
  const msgCls = msgKind === 'success' ? 'text-green-700' : msgKind === 'error' ? 'text-rose-700' : 'text-gray-700';
  const MsgIcon = msgKind === 'success' ? CheckCircle2 : msgKind === 'error' ? AlertTriangle : Info;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="card overflow-hidden mb-6 shadow-md">
        <div className="grid md:grid-cols-2">
          <div className="aspect-video md:aspect-auto md:h-full overflow-hidden">
            <img src={s.image} alt={s.name} className="w-full h-full object-cover" />
          </div>
          <div className="p-6 md:p-8">
            <div className="inline-flex items-center gap-1 text-xs text-brand-600 font-medium mb-1">
              <MapPin className="w-3.5 h-3.5" />{s.region_name}
            </div>
            <h1 className="text-3xl font-bold mb-4">{s.name}</h1>
            <div className="space-y-2.5 text-gray-700 mb-5">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-1 text-brand-600 shrink-0" />
                <div><b>Địa chỉ:</b> {s.address}</div>
              </div>
              {s.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-brand-600 shrink-0" />
                  <div><b>Số điện thoại:</b> {s.phone}</div>
                </div>
              )}
              <div className="flex items-start gap-2">
                <MapIcon className="w-4 h-4 mt-1 text-brand-600 shrink-0" />
                <div>
                  <b>Toạ độ:</b> {parseFloat(s.lat).toFixed(5)}, {parseFloat(s.lng).toFixed(5)}{' '}
                  (<a href={mapUrl} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">xem Google Maps</a>)
                </div>
              </div>
            </div>
            <p className="text-gray-600 mb-5 leading-relaxed">{s.description}</p>

            <div className="bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200 rounded-xl p-5 mb-3 shadow-sm">
              <div className="inline-flex items-center gap-2 font-semibold text-orange-900 mb-2">
                <MapPinned className="w-5 h-5" />Check-in tại đây
              </div>
              <p className="text-sm text-orange-800 mb-3">
                Khi bạn đến cửa hàng (trong bán kính 200m), nhấn nút check-in để xác thực. Sau khi check-in, bạn có thể bình luận các sản phẩm bán tại đây.
              </p>
              {checkedIn && (
                <div className="badge bg-green-100 text-green-700 mb-3 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />Bạn đã check-in tại cửa hàng này
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <button onClick={doCheckin} disabled={busy} className="btn btn-primary">
                  <MapPinned className="w-4 h-4" />
                  {busy ? 'Đang xử lý...' : 'Check-in bằng GPS'}
                </button>
                <button onClick={simulateCheckin} disabled={busy} className="btn btn-outline">
                  <CheckCircle2 className="w-4 h-4" />Check-in (giả lập Demo)
                </button>
              </div>
              {msg && (
                <div className={'mt-3 text-sm font-medium inline-flex items-start gap-1.5 ' + msgCls}>
                  <MsgIcon className="w-4 h-4 mt-0.5 shrink-0" />{msg}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <h2 className="text-2xl font-bold mb-4">Đặc sản bán tại đây</h2>
      {s.products?.length === 0 ? (
        <div className="text-gray-500">Chưa có đặc sản</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {s.products?.map((p) => (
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
  );
}
