import { useEffect, useState } from 'react';
import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiGrid, FiBox, FiShoppingBag, FiUsers, FiPercent, FiStar, FiSettings, FiMenu, FiX, FiLogOut, FiExternalLink, FiLayers, FiMail } from 'react-icons/fi';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';

const LINKS = [
  ['/admin', 'Dashboard', FiGrid, true], ['/admin/products', 'Products', FiBox], ['/admin/categories', 'Categories', FiLayers],
  ['/admin/orders', 'Orders', FiShoppingBag], ['/admin/customers', 'Customers', FiUsers], ['/admin/coupons', 'Coupons', FiPercent],
  ['/admin/reviews', 'Reviews', FiStar], ['/admin/messages', 'Messages', FiMail], ['/admin/settings', 'Settings', FiSettings],
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  // Page title shown in the mobile top bar, taken from the current route.
  const current = [...LINKS].reverse().find(([to, , , end]) => (end ? pathname === to : pathname.startsWith(to)));
  const title = current ? current[1] : 'Admin';

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open]);

  const nav = (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-4" aria-label="Admin">
      {LINKS.map(([to, label, Icon, end]) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition lg:py-2.5 ${isActive ? 'bg-brand text-white shadow-soft' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}><Icon className="text-lg" /> {label}</NavLink>
      ))}
      <div className="mt-auto space-y-1 border-t border-white/10 pt-4">
        <Link to="/" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/10 hover:text-white lg:py-2.5"><FiExternalLink /> View store</Link>
        <button onClick={() => { logout(); navigate('/login'); }} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/10 hover:text-white lg:py-2.5"><FiLogOut /> Log out</button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-gray-50 lg:flex">
      {/* Desktop: fixed sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-ink lg:flex">
        <div className="border-b border-white/10 p-5"><Logo light to="/admin" /><p className="mt-1 pl-11 text-[10px] uppercase tracking-widest text-white/50">Admin</p></div>
        {nav}
      </aside>

      {/* Mobile / tablet: slide-in drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} aria-hidden="true" />
            <motion.aside
              role="dialog" aria-modal="true" aria-label="Admin menu"
              className="fixed inset-y-0 left-0 z-50 flex w-[80%] max-w-xs flex-col bg-ink lg:hidden"
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'tween', duration: 0.25 }}
              drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={{ left: 0.4, right: 0 }}
              onDragEnd={(_, info) => { if (info.offset.x < -80 || info.velocity.x < -500) setOpen(false); }}
            >
              <div className="flex items-center justify-between border-b border-white/10 p-5">
                <div><Logo light to="/admin" /><p className="mt-1 pl-11 text-[10px] uppercase tracking-widest text-white/50">Admin</p></div>
                <button onClick={() => setOpen(false)} aria-label="Close menu" className="flex h-10 w-10 items-center justify-center rounded-full text-xl text-white hover:bg-white/10"><FiX /></button>
              </div>
              {nav}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-gray-100 bg-white px-4 sm:px-8">
          <button className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-gray-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}><FiMenu className="text-xl" /></button>
          <h1 className="text-base font-bold lg:hidden">{title}</h1>
          <p className="ml-auto hidden text-sm text-ink-soft sm:block">Signed in as <b className="text-ink">{user.full_name}</b></p>
          <span className="ml-auto flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-bold text-white sm:hidden" aria-label={user.full_name}>{user.full_name?.[0]?.toUpperCase()}</span>
        </header>
        <main className="p-4 sm:p-8"><Outlet /></main>
      </div>
    </div>
  );
}