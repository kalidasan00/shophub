'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Store, LayoutGrid, ShoppingCart, User } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import useAuthStore from '@/store/useAuthStore'
import useCartStore from '@/store/useCartStore'
import { colors, font } from '@/lib/styles'

// Dark bar colours
const INACTIVE = 'rgba(255, 255, 255, 0.6)' // grey-white for tabs not selected
const BADGE = '#F97316' // orange, matches the "Explore Shops" button

type NavItem = {
  label: string
  href: string
  Icon: LucideIcon
  active: boolean
  badge?: number
}

export default function BottomNavBar() {
  const pathname = usePathname()
  const user = useAuthStore((state) => state.user)
  const totalItems = useCartStore((state) => state.getTotalItems())

  // Cart count comes from browser storage, so only show it after the page
  // has loaded in the browser (avoids a server/browser mismatch warning).
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const items: NavItem[] = [
    { label: 'Home', href: '/', Icon: Home, active: pathname === '/' },
    { label: 'Shops', href: '/shops', Icon: Store, active: pathname.startsWith('/shops') },
    { label: 'Categories', href: '/categories', Icon: LayoutGrid, active: pathname.startsWith('/categories') },
    {
      label: 'Cart',
      href: '/cart',
      Icon: ShoppingCart,
      active: pathname.startsWith('/cart'),
      badge: mounted ? totalItems : 0,
    },
    {
      label: user ? 'Account' : 'Login',
      href: user ? '/account' : '/auth/login',
      Icon: User,
      active:
        pathname.startsWith('/account') ||
        pathname.startsWith('/orders') ||
        pathname.startsWith('/auth') ||
        pathname.startsWith('/seller'),
    },
  ]

  return (
    <>
      <style>{`
        .bottom-nav,
        .bottom-nav-spacer {
          display: none;
        }
        @media (max-width: 768px) {
          .bottom-nav { display: flex; }
          .bottom-nav-spacer { display: block; }
        }
        .bn-item {
          -webkit-tap-highlight-color: transparent;
          transition: transform 0.15s ease;
        }
        .bn-item:active {
          transform: scale(0.92);
        }
        .bn-pill {
          transition: background-color 0.2s ease, width 0.2s ease;
        }
      `}</style>

      {/* Spacer so page content doesn't get hidden behind the floating bar */}
      <div
        className="bottom-nav-spacer"
        style={{ height: 'calc(88px + env(safe-area-inset-bottom))' }}
      />

      <nav
        className="bottom-nav"
        aria-label="Main navigation"
        style={{
          position: 'fixed',
          left: '12px',
          right: '12px',
          bottom: 'max(12px, env(safe-area-inset-bottom))',
          zIndex: 50,
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '8px 6px',
          borderRadius: '22px',
          backgroundColor: 'rgba(17, 17, 24, 0.92)',
          backdropFilter: 'blur(16px) saturate(180%)',
          WebkitBackdropFilter: 'blur(16px) saturate(180%)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.28), 0 2px 8px rgba(0, 0, 0, 0.18)',
        }}
      >
        {items.map(({ label, href, Icon, active, badge }) => (
          <Link
            key={href}
            href={href}
            className="bn-item"
            aria-current={active ? 'page' : undefined}
            style={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px',
              textDecoration: 'none',
            }}
          >
            {/* Pill behind the icon shows the active tab */}
            <span
              className="bn-pill"
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: active ? '52px' : '40px',
                height: '30px',
                borderRadius: '999px',
                backgroundColor: active ? colors.primary : 'transparent',
              }}
            >
              <Icon
                size={21}
                color={active ? '#FFFFFF' : INACTIVE}
                strokeWidth={active ? 2.4 : 1.8}
              />

              {badge && badge > 0 ? (
                <span
                  aria-label={`${badge} items in cart`}
                  style={{
                    position: 'absolute',
                    top: '-3px',
                    right: active ? '6px' : '0px',
                    minWidth: '17px',
                    height: '17px',
                    padding: '0 4px',
                    borderRadius: '999px',
                    backgroundColor: BADGE,
                    color: '#fff',
                    fontSize: '10px',
                    fontWeight: 700,
                    fontFamily: font.family,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid #111118',
                    lineHeight: 1,
                  }}
                >
                  {badge > 9 ? '9+' : badge}
                </span>
              ) : null}
            </span>

            <span
              style={{
                fontSize: '10.5px',
                fontWeight: active ? 700 : 500,
                color: active ? '#FFFFFF' : INACTIVE,
                fontFamily: font.family,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '100%',
              }}
            >
              {label}
            </span>
          </Link>
        ))}
      </nav>
    </>
  )
}