'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Search, ShoppingCart, Menu, X, ChevronDown, Package, User, Store, LogOut } from 'lucide-react'
import useCartStore from '@/store/useCartStore'
import useAuthStore from '@/store/useAuthStore'

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Shops', href: '/shops' },
  { label: 'Categories', href: '/categories' },
]

const HEADER_HEIGHT = 64

// Brand name in one place: change it here if the spelling changes
const BRAND = 'Everlay'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const totalItems = useCartStore((state) => state.getTotalItems())
  // Session is checked once, globally, by <AuthInitializer /> in app/layout.tsx
  const { user, logout } = useAuthStore()

  const isSeller = user?.role === 'shopowner' || user?.role === 'admin'
  const firstName = user?.name?.split(' ')[0] || 'Account'
  const initial = user?.name?.[0]?.toUpperCase() || '?'

  // Account links. Fix: "My Profile" pointed to /profile and "Wishlist" to
  // /wishlist, but neither page exists (both showed a 404). Profile is
  // /account; wishlist is removed until that feature is built.
  const accountLinks = [
    { label: 'My orders', href: '/orders', Icon: Package },
    { label: 'My account', href: '/account', Icon: User },
    { label: isSeller ? 'Seller dashboard' : `Sell on ${BRAND}`, href: '/seller', Icon: Store },
  ]

  // Cart count comes from browser storage: show it only after mount
  useEffect(() => setMounted(true), [])

  // Close everything when the page changes
  useEffect(() => {
    setMenuOpen(false)
    setProfileOpen(false)
    setSearchOpen(false)
  }, [pathname])

  // Reset the "are you sure?" step whenever a menu closes
  useEffect(() => {
    if (!menuOpen && !profileOpen) setConfirmLogout(false)
  }, [menuOpen, profileOpen])

  // Esc closes any open menu
  useEffect(() => {
    if (!menuOpen && !profileOpen && !searchOpen) return
    const controller = new AbortController()
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        setProfileOpen(false)
        setSearchOpen(false)
      }
    }, { signal: controller.signal })
    return () => controller.abort()
  }, [menuOpen, profileOpen, searchOpen])

  // Stop the page behind the mobile menu from scrolling
  useEffect(() => {
    if (!menuOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [menuOpen])

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await logout()
      setProfileOpen(false)
      setMenuOpen(false)
      router.push('/')
    } finally {
      setLoggingOut(false)
      setConfirmLogout(false)
    }
  }

  // Log out row: first tap asks to confirm, second tap logs out
  const logoutBlock = confirmLogout ? (
    <div className="nb-confirm" role="group" aria-label="Confirm log out">
      <p className="nb-confirm-text">Log out of {BRAND}?</p>
      <div className="nb-confirm-actions">
        <button type="button" className="nb-btn nb-btn-ghost" onClick={() => setConfirmLogout(false)} disabled={loggingOut} autoFocus>
          Cancel
        </button>
        <button type="button" className="nb-btn nb-btn-danger" onClick={handleLogout} disabled={loggingOut}>
          {loggingOut ? 'Logging out…' : 'Log out'}
        </button>
      </div>
    </div>
  ) : (
    <button type="button" className="nb-row nb-row-quiet" onClick={() => setConfirmLogout(true)}>
      <LogOut size={18} strokeWidth={1.75} /> Log out
    </button>
  )

  const cartCount = mounted ? totalItems : 0

  return (
    <nav className="nb" aria-label="Main">
      <style>{`
        .nb {
          position: sticky; top: 0; z-index: 60;
          background: #fff; border-bottom: 1px solid #E5E7EB;
          font-family: Inter, sans-serif;
        }
        .nb-inner {
          max-width: 1400px; margin: 0 auto; padding: 0 1.25rem;
          height: ${HEADER_HEIGHT}px;
          display: flex; align-items: center; justify-content: space-between;
        }
        /* Wordmark only, no logo box */
        .nb-logo {
          display: flex; align-items: center; min-height: 40px; text-decoration: none;
          font-size: 21px; font-weight: 800; letter-spacing: -0.035em; color: #0F172A;
        }

        .nb-links { display: none; align-items: center; gap: 32px; }
        .nb-link { font-size: 14px; font-weight: 500; text-decoration: none; color: #6B7280; transition: color 0.15s; }
        .nb-link:hover, .nb-link[aria-current="page"] { color: #6366F1; }

        .nb-right { display: flex; align-items: center; gap: 4px; }
        .nb-icon {
          position: relative; width: 40px; height: 40px; border-radius: 10px;
          border: none; background: transparent; color: #4B5563; cursor: pointer;
          display: flex; align-items: center; justify-content: center; text-decoration: none;
        }
        .nb-icon:hover { background: #F3F4F6; }
        .nb-badge {
          position: absolute; top: 4px; right: 2px; min-width: 16px; height: 16px; padding: 0 4px;
          border-radius: 999px; background: #6366F1; color: #fff; font-size: 10px; font-weight: 700;
          display: flex; align-items: center; justify-content: center; box-sizing: border-box;
        }

        /* Desktop account area */
        .nb-desktop-auth { display: none; align-items: center; gap: 8px; margin-left: 6px; }
        .nb-btn {
          height: 38px; padding: 0 16px; border-radius: 999px; font-size: 14px; font-weight: 600;
          text-decoration: none; display: inline-flex; align-items: center; font-family: inherit;
        }
        .nb-btn-ghost { color: #111; border: 1px solid #E5E7EB; background: #fff; }
        .nb-btn-ghost:hover { border-color: #CBD5E1; }
        .nb-btn-dark { color: #fff; background: #0F172A; border: 1px solid #0F172A; }
        .nb-btn-dark:hover { opacity: 0.9; }

        .nb-profile-btn {
          display: flex; align-items: center; gap: 8px; height: 40px; padding: 0 10px 0 4px;
          border: 1px solid #E5E7EB; border-radius: 999px; background: #fff; cursor: pointer; font-family: inherit;
        }
        .nb-profile-btn:hover { border-color: #CBD5E1; }
        .nb-avatar {
          width: 32px; height: 32px; border-radius: 50%; background: #6366F1; color: #fff;
          display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; flex-shrink: 0;
        }
        .nb-dropdown {
          position: absolute; top: calc(100% + 8px); right: 0; min-width: 220px; z-index: 2;
          background: #fff; border: 1px solid #E5E7EB; border-radius: 14px;
          box-shadow: 0 12px 32px rgba(15, 23, 42, 0.12); overflow: hidden;
        }
        .nb-click-away { position: fixed; inset: 0; z-index: 1; background: transparent; border: none; cursor: default; }

        /* Shared menu rows (desktop dropdown + mobile sheet) */
        .nb-user { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-bottom: 1px solid #F1F5F9; }
        .nb-user-name { font-size: 14px; font-weight: 600; color: #0F172A; margin: 0; }
        .nb-user-email { font-size: 12px; color: #6B7280; margin: 2px 0 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .nb-row {
          display: flex; align-items: center; gap: 12px; width: 100%; min-height: 48px; padding: 0 16px;
          font-size: 15px; font-weight: 500; color: #0F172A; text-decoration: none;
          background: none; border: none; cursor: pointer; font-family: inherit; text-align: left; box-sizing: border-box;
        }
        .nb-row:hover { background: #F8FAFC; }
        .nb-row svg { color: #64748B; flex-shrink: 0; }
        .nb-row-quiet { color: #64748B; font-size: 14px; }
        .nb-sep { height: 1px; background: #F1F5F9; margin: 4px 0; }

        .nb-confirm { padding: 12px 16px 8px; }
        .nb-confirm-text { font-size: 14px; font-weight: 600; color: #0F172A; margin: 0 0 10px; }
        .nb-confirm-actions { display: flex; gap: 8px; }
        .nb-confirm-actions .nb-btn { flex: 1; justify-content: center; cursor: pointer; }
        .nb-confirm-actions .nb-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .nb-btn-danger { color: #fff; background: #DC2626; border: 1px solid #DC2626; }
        .nb-btn-danger:hover { background: #B91C1C; }

        /* Search */
        .nb-search { padding: 12px 1.25rem; border-top: 1px solid #E5E7EB; background: #fff; }
        .nb-search-field { position: relative; max-width: 600px; margin: 0 auto; }
        .nb-search-field svg { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: #9CA3AF; }
        .nb-search-input {
          width: 100%; height: 44px; box-sizing: border-box; border: 1px solid #CBD5E1; border-radius: 999px;
          padding: 0 16px 0 42px; font-size: 16px; font-family: inherit; color: #111; outline: none;
        }
        .nb-search-input:focus { border-color: #6366F1; box-shadow: 0 0 0 3px #6366F122; }

        /* Mobile menu: opens over the page instead of pushing it down */
        .nb-overlay { position: fixed; left: 0; right: 0; bottom: 0; top: ${HEADER_HEIGHT}px; z-index: 60; }
        .nb-backdrop { position: absolute; inset: 0; width: 100%; background: rgba(15, 23, 42, 0.4); border: none; cursor: pointer; }
        .nb-sheet {
          position: relative; background: #fff; padding: 8px 0 16px;
          border-radius: 0 0 20px 20px; box-shadow: 0 16px 32px rgba(15, 23, 42, 0.15);
          animation: nbSlide 0.18s ease-out;
        }
        .nb-sheet-actions { display: flex; flex-direction: column; gap: 10px; padding: 12px 16px 4px; }
        .nb-sheet-actions .nb-btn { justify-content: center; height: 46px; }
        @keyframes nbSlide { from { transform: translateY(-8px); opacity: 0; } to { transform: none; opacity: 1; } }

        .nb-menu-btn { display: flex; }

        @media (min-width: 769px) {
          .nb-links { display: flex; }
          .nb-desktop-auth { display: flex; }
          .nb-menu-btn { display: none; }
          .nb-overlay { display: none; }
        }

        .nb-icon:focus-visible, .nb-btn:focus-visible, .nb-row:focus-visible, .nb-link:focus-visible,
        .nb-profile-btn:focus-visible, .nb-logo:focus-visible {
          outline: 2px solid #6366F1; outline-offset: 2px;
        }
        @media (prefers-reduced-motion: reduce) {
          .nb-sheet { animation: none; }
          .nb-link { transition: none; }
        }
      `}</style>

      <div className="nb-inner">
        {/* Logo */}
        <Link href="/" className="nb-logo" aria-label={`${BRAND} home`}>
          {BRAND}
        </Link>

        {/* Desktop links */}
        <div className="nb-links">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="nb-link"
              aria-current={pathname === link.href ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div className="nb-right">
          <button
            type="button"
            className="nb-icon"
            aria-label={searchOpen ? 'Close search' : 'Search'}
            aria-expanded={searchOpen}
            onClick={() => { setSearchOpen(!searchOpen); setMenuOpen(false) }}
          >
            {searchOpen ? <X size={20} strokeWidth={1.8} /> : <Search size={20} strokeWidth={1.8} />}
          </button>

          <Link href="/cart" className="nb-icon" aria-label={cartCount > 0 ? `Cart, ${cartCount} items` : 'Cart'}>
            <ShoppingCart size={20} strokeWidth={1.8} />
            {cartCount > 0 && <span className="nb-badge">{cartCount > 9 ? '9+' : cartCount}</span>}
          </Link>

          {/* Desktop account */}
          <div className="nb-desktop-auth">
            {user ? (
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="nb-profile-btn"
                  aria-haspopup="menu"
                  aria-expanded={profileOpen}
                  onClick={() => setProfileOpen(!profileOpen)}
                >
                  <span className="nb-avatar">{initial}</span>
                  <span style={{ fontSize: '14px', fontWeight: 500, color: '#111', maxWidth: '90px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {firstName}
                  </span>
                  <ChevronDown size={14} color="#6B7280" />
                </button>

                {profileOpen && (
                  <>
                    {/* Fix: the dropdown never closed when clicking elsewhere */}
                    <button type="button" className="nb-click-away" aria-label="Close menu" onClick={() => setProfileOpen(false)} />
                    <div className="nb-dropdown" role="menu">
                      <div className="nb-user">
                        <div style={{ minWidth: 0 }}>
                          <p className="nb-user-name">{user.name}</p>
                          <p className="nb-user-email">{user.email}</p>
                        </div>
                      </div>
                      <div style={{ padding: '4px 0' }}>
                        {accountLinks.map(({ label, href, Icon }) => (
                          <Link key={href} href={href} className="nb-row" role="menuitem" style={{ fontSize: '14px', minHeight: '42px' }}>
                            <Icon size={17} strokeWidth={1.75} /> {label}
                          </Link>
                        ))}
                        <div className="nb-sep" />
                        {logoutBlock}
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <>
                <Link href="/auth/login" className="nb-btn nb-btn-ghost">Sign in</Link>
                <Link href="/auth/register" className="nb-btn nb-btn-dark">Create account</Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            className="nb-icon nb-menu-btn"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="nb-mobile-menu"
            onClick={() => { setMenuOpen(!menuOpen); setSearchOpen(false) }}
          >
            {menuOpen ? <X size={20} strokeWidth={1.8} /> : <Menu size={20} strokeWidth={1.8} />}
          </button>
        </div>
      </div>

      {/* Search bar */}
      {searchOpen && (
        <div className="nb-search">
          <form
            className="nb-search-field"
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              const q = search.trim()
              if (!q) return
              // Fix: the search text was not encoded, so "&" or "#" broke the search
              router.push(`/shops?search=${encodeURIComponent(q)}`)
              setSearchOpen(false)
              setSearch('')
            }}
          >
            <Search size={16} strokeWidth={2} />
            <input
              type="search"
              className="nb-search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search shops"
              aria-label="Search shops"
              enterKeyHint="search"
              autoFocus
            />
          </form>
        </div>
      )}

      {/* Mobile menu (only items the bottom bar doesn't already have) */}
      {menuOpen && (
        <div className="nb-overlay" id="nb-mobile-menu">
          <button type="button" className="nb-backdrop" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
          <div className="nb-sheet">
            {user ? (
              <>
                <div className="nb-user">
                  <span className="nb-avatar" style={{ width: '40px', height: '40px', fontSize: '15px' }}>{initial}</span>
                  <div style={{ minWidth: 0 }}>
                    <p className="nb-user-name">{user.name}</p>
                    <p className="nb-user-email">{user.email}</p>
                  </div>
                </div>
                <div style={{ padding: '4px 0' }}>
                  {accountLinks.map(({ label, href, Icon }) => (
                    <Link key={href} href={href} className="nb-row">
                      <Icon size={19} strokeWidth={1.75} /> {label}
                    </Link>
                  ))}
                  <div className="nb-sep" />
                  {logoutBlock}
                </div>
              </>
            ) : (
              <div className="nb-sheet-actions">
                <Link href="/auth/login" className="nb-btn nb-btn-dark">Sign in</Link>
                <Link href="/auth/register" className="nb-btn nb-btn-ghost">Create account</Link>
                <div className="nb-sep" style={{ margin: '6px 0' }} />
                <Link href="/seller" className="nb-row" style={{ padding: 0 }}>
                  <Store size={19} strokeWidth={1.75} /> Sell on {BRAND}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}