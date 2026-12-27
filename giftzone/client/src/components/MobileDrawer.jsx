import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiX, FiSearch, FiHome, FiGift, FiGrid, FiHeart, FiShoppingBag, FiInfo, FiMail, FiUser, FiPackage, FiLogOut, FiChevronDown } from 'react-icons/fi';
import Logo from './Logo';

const Badge = ({ n }) => (n > 0 ? <span className="ml-auto rounded-full bg-brand px-2 py-0.5 text-xs font-bold text-white">{n > 99 ? '99+' : n}</span> : null);

const item = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-semibold transition ${isActive ? 'bg-brand-soft text-brand' : 'text-ink hover:bg-gray-50'}`;

/**
 * Slide-in navigation drawer for screens below the lg breakpoint.
 * Rendered in a portal on <body>: the sticky header uses backdrop-blur, which would otherwise
 * make "position: fixed" relative to the header (64px tall) instead of the screen.
 * Closes on: backdrop tap, Escape, swipe left, any navigation.
 */
export default function MobileDrawer({ open, onClose, categories = [], user, isAdmin, logout, cartCount = 0, wishlistCount = 0, search }) {
  const [catsOpen, setCatsOpen] = useState(false);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} aria-hidden="true" />
          <motion.aside
            role="dialog" aria-modal="true" aria-label="Main menu"
            className="fixed inset-y-0 left-0 z-[61] flex w-[85%] max-w-sm flex-col bg-white shadow-2xl"
            style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
            initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'tween', duration: 0.25 }}
            drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={{ left: 0.4, right: 0 }}
            onDragEnd={(_, info) => { if (info.offset.x < -80 || info.velocity.x < -500) onClose(); }}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <Logo />
              <button ref={closeRef} onClick={onClose} aria-label="Close menu" className="flex h-10 w-10 items-center justify-center rounded-full text-xl hover:bg-gray-100"><FiX /></button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
              {user ? (
                <div className="mb-4 flex items-center gap-3 rounded-2xl bg-brand-soft p-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-lg font-bold text-white">{user.full_name?.[0]?.toUpperCase()}</span>
                  <div className="min-w-0"><p className="truncate font-semibold">{user.full_name}</p><p className="truncate text-xs text-ink-soft">{user.email}</p></div>
                </div>
              ) : (
                <div className="mb-4 flex gap-2">
                  <Link to="/login" className="btn-outline flex-1">Log in</Link>
                  <Link to="/register" className="btn-primary flex-1">Register</Link>
                </div>
              )}

              <form onSubmit={search.onSubmit} role="search" className="relative mb-4">
                <FiSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={search.value} onChange={(e) => search.onChange(e.target.value)} aria-label="Search gifts" placeholder="Search gifts…" className="input pl-11" />
              </form>

              <nav className="flex flex-col gap-0.5" aria-label="Main">
                <NavLink to="/" end className={item}><FiHome className="text-lg" /> Home</NavLink>
                <NavLink to="/shop" className={item}><FiGift className="text-lg" /> Shop all gifts</NavLink>

                <button onClick={() => setCatsOpen((o) => !o)} aria-expanded={catsOpen} className="flex items-center gap-3 rounded-xl px-3 py-3 text-left text-[15px] font-semibold text-ink hover:bg-gray-50">
                  <FiGrid className="text-lg" /> Categories <FiChevronDown className={`ml-auto transition ${catsOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {catsOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <div className="ml-6 flex flex-col border-l-2 border-brand-soft pl-3">
                        {categories.map((c) => <Link key={c.id} to={`/category/${c.slug}`} className="rounded-lg px-3 py-2 text-sm hover:bg-brand-soft hover:text-brand">{c.name}</Link>)}
                        <Link to="/categories" className="rounded-lg px-3 py-2 text-sm font-semibold text-brand">Browse all →</Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <NavLink to="/wishlist" className={item}><FiHeart className="text-lg" /> Wishlist <Badge n={wishlistCount} /></NavLink>
                <NavLink to="/cart" className={item}><FiShoppingBag className="text-lg" /> Cart <Badge n={cartCount} /></NavLink>
              </nav>

              <div className="my-3 border-t border-gray-100" />
              <nav className="flex flex-col gap-0.5" aria-label="Company">
                <NavLink to="/about" className={item}><FiInfo className="text-lg" /> About</NavLink>
                <NavLink to="/contact" className={item}><FiMail className="text-lg" /> Contact</NavLink>
              </nav>

              {user && (
                <>
                  <div className="my-3 border-t border-gray-100" />
                  <nav className="flex flex-col gap-0.5" aria-label="Account">
                    {isAdmin
                      ? <NavLink to="/admin" className={item}><FiGrid className="text-lg" /> Admin dashboard</NavLink>
                      : <>
                        <NavLink to="/account" end className={item}><FiUser className="text-lg" /> My account</NavLink>
                        <NavLink to="/account/orders" className={item}><FiPackage className="text-lg" /> My orders</NavLink>
                      </>}
                    <button onClick={logout} className="flex items-center gap-3 rounded-xl px-3 py-3 text-left text-[15px] font-semibold text-red-500 hover:bg-red-50"><FiLogOut className="text-lg" /> Log out</button>
                  </nav>
                </>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}