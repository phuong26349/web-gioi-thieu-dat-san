import { useState, useEffect, useRef } from 'react';
import { Routes, Route, Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import {
  Home as HomeIcon,
  Store,
  MapPin,
  Heart,
  User,
  LogIn,
  LogOut,
  Settings,
  ShieldCheck,
  Mail,
  Phone,
  UserPlus,
  ChevronDown,
  Menu,
  X,
  ShoppingBag,
} from 'lucide-react';
import Home from './pages/Home.jsx';
import Products from './pages/Products.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Regions from './pages/Regions.jsx';
import RegionDetail from './pages/RegionDetail.jsx';
import Stores from './pages/Stores.jsx';
import StoreDetail from './pages/StoreDetail.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Profile from './pages/Profile.jsx';
import Favorites from './pages/Favorites.jsx';
import OwnerDashboard from './pages/OwnerDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

const mainNav = [
  { to: '/', label: 'Trang chủ', Icon: HomeIcon, end: true },
  { to: '/dac-san', label: 'Đặc sản', Icon: ShoppingBag },
  { to: '/dia-danh', label: 'Địa danh', Icon: MapPin },
  { to: '/cua-hang', label: 'Cửa hàng', Icon: Store },
];

function UserDropdown({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const initial = user.name?.[0]?.toUpperCase() || 'U';
  const roleLabel = user.role === 'admin' ? 'Quản trị viên' : user.role === 'owner' ? 'Chủ cửa hàng' : 'Người dùng';
  const roleColor = user.role === 'admin' ? 'bg-purple-100 text-purple-700' : user.role === 'owner' ? 'bg-amber-100 text-amber-700' : 'bg-brand-100 text-brand-700';

  const close = () => setOpen(false);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full hover:bg-orange-100 transition border border-transparent hover:border-orange-200"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white font-semibold text-sm shadow-sm">{initial}</div>
        <span className="hidden lg:inline text-sm font-medium text-gray-800 max-w-[120px] truncate">{user.name}</span>
        <ChevronDown className={'w-4 h-4 text-gray-500 transition-transform ' + (open ? 'rotate-180' : '')} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 card shadow-xl py-2 z-40 border border-orange-100">
          <div className="px-4 py-3 border-b border-orange-50">
            <div className="font-semibold text-gray-900 truncate">{user.name}</div>
            <div className="text-xs text-gray-500 truncate">{user.email}</div>
            <div className="mt-1.5">
              <span className={'badge ' + roleColor}>{roleLabel}</span>
            </div>
          </div>
          <div className="py-1">
            <Link to="/tai-khoan" onClick={close} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-brand-700">
              <User className="w-4 h-4" />Tài khoản cá nhân
            </Link>
            <Link to="/yeu-thich" onClick={close} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-brand-700">
              <Heart className="w-4 h-4" />Sản phẩm yêu thích
            </Link>
            {(user.role === 'owner' || user.role === 'admin') && (
              <Link to="/owner" onClick={close} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-brand-700">
                <Settings className="w-4 h-4" />Quản lý cửa hàng
              </Link>
            )}
            {user.role === 'admin' && (
              <Link to="/admin" onClick={close} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-brand-700">
                <ShieldCheck className="w-4 h-4" />Trang quản trị
              </Link>
            )}
          </div>
          <div className="border-t border-orange-50 pt-1">
            <button onClick={() => { close(); onLogout(); }} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50">
              <LogOut className="w-4 h-4" />Đăng xuất
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Header() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const nl = ({ isActive }) =>
    'inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg transition whitespace-nowrap ' +
    (isActive ? 'bg-brand-100 text-brand-700' : 'text-gray-700 hover:bg-orange-100 hover:text-brand-700');

  const handleLogout = () => { logout(); nav('/'); };

  return (
    <header className="bg-white/95 backdrop-blur border-b border-orange-100 sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white font-bold shadow-md">NT</div>
          <div className="hidden sm:block">
            <div className="font-bold text-brand-700 leading-tight whitespace-nowrap">Đặc sản Ninh Thuận</div>
            <div className="text-xs text-gray-500 leading-tight whitespace-nowrap">Hương vị nắng gió Phan Rang</div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1 flex-1 justify-center">
          {mainNav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={nl}>
              <n.Icon className="w-4 h-4" />{n.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 ml-auto md:ml-0">
          {!user ? (
            <>
              <Link to="/dang-nhap" className="btn btn-ghost hidden sm:inline-flex">
                <LogIn className="w-4 h-4" />Đăng nhập
              </Link>
              <Link to="/dang-ky" className="btn btn-primary">
                <UserPlus className="w-4 h-4" />Đăng ký
              </Link>
            </>
          ) : (
            <UserDropdown user={user} onLogout={handleLogout} />
          )}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg hover:bg-orange-100 text-gray-700"
            aria-label="Mở menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-orange-100 bg-white">
          <nav className="max-w-7xl mx-auto px-2 py-2 flex flex-col gap-1">
            {mainNav.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} onClick={() => setMobileOpen(false)} className={nl}>
                <n.Icon className="w-4 h-4" />{n.label}
              </NavLink>
            ))}
            {!user && (
              <NavLink to="/dang-nhap" onClick={() => setMobileOpen(false)} className={nl}>
                <LogIn className="w-4 h-4" />Đăng nhập
              </NavLink>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="bg-gradient-to-br from-brand-700 via-brand-800 to-amber-900 text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12 grid md:grid-cols-3 gap-10">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center font-bold">NT</div>
            <div className="font-bold text-lg">Đặc sản Ninh Thuận</div>
          </div>
          <p className="text-sm text-orange-100 leading-relaxed">Nền tảng giới thiệu và quảng bá đặc sản, địa danh nổi tiếng của vùng đất nắng gió Phan Rang - Ninh Thuận.</p>
        </div>
        <div>
          <div className="font-semibold mb-3 text-orange-50">Liên kết nhanh</div>
          <ul className="text-sm space-y-2 text-orange-100">
            <li><Link to="/dac-san" className="inline-flex items-center gap-2 hover:text-white transition"><ShoppingBag className="w-4 h-4" />Danh sách đặc sản</Link></li>
            <li><Link to="/dia-danh" className="inline-flex items-center gap-2 hover:text-white transition"><MapPin className="w-4 h-4" />Địa danh nổi tiếng</Link></li>
            <li><Link to="/cua-hang" className="inline-flex items-center gap-2 hover:text-white transition"><Store className="w-4 h-4" />Hệ thống cửa hàng</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-3 text-orange-50">Liên hệ</div>
          <ul className="text-sm space-y-2 text-orange-100">
            <li className="inline-flex items-center gap-2"><Mail className="w-4 h-4" />contact@dacsan-ninhthuan.vn</li>
            <li className="flex items-center gap-2"><Phone className="w-4 h-4" />0259 3888 666</li>
            <li className="flex items-center gap-2"><MapPin className="w-4 h-4" />TP Phan Rang - Tháp Chàm</li>
          </ul>
        </div>
      </div>
      <div className="text-center text-xs py-4 border-t border-white/10">© 2026 Đặc sản Ninh Thuận. Đã đăng ký bản quyền.</div>
    </footer>
  );
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-orange-50">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dac-san" element={<Products />} />
          <Route path="/dac-san/:id" element={<ProductDetail />} />
          <Route path="/dia-danh" element={<Regions />} />
          <Route path="/dia-danh/:id" element={<RegionDetail />} />
          <Route path="/cua-hang" element={<Stores />} />
          <Route path="/cua-hang/:id" element={<StoreDetail />} />
          <Route path="/dang-nhap" element={<Login />} />
          <Route path="/dang-ky" element={<Register />} />
          <Route path="/tai-khoan" element={<Profile />} />
          <Route path="/yeu-thich" element={<Favorites />} />
          <Route path="/owner/*" element={<OwnerDashboard />} />
          <Route path="/admin/*" element={<AdminDashboard />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
