import { useState } from 'react';

export default function SafeImg({ src, alt = '', className = '', placeholder, ...rest }) {
  const [err, setErr] = useState(false);
  const fallback = placeholder || 'https://placehold.co/600x400/f97316/fff/png?text=' + encodeURIComponent(alt || 'Hình ảnh');
  return <img src={err || !src ? fallback : src} alt={alt} className={className} loading="lazy" onError={() => setErr(true)} {...rest} />;
}
