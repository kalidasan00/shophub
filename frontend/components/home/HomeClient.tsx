'use client'

import { useRef } from 'react'
import Link from 'next/link'
import ShopCard from '@/components/ui/ShopCard'
import ProductCard from '@/components/ui/ProductCard'
import useCartStore from '@/store/useCartStore'
import {
  Shirt, Laptop, UtensilsCrossed, Sparkles, Dumbbell, BookOpen, Home as HomeIcon, Gamepad2,
  ChevronLeft, ChevronRight, ArrowRight, Store, Star, Zap,
} from 'lucide-react'
import { colors, font, cssVars } from '@/lib/styles'

const categories = [
  { label: 'Fashion',     Icon: Shirt,           bg: 'linear-gradient(135deg,#FEF3C7,#FDE68A)', iconColor: '#D97706' },
  { label: 'Electronics', Icon: Laptop,          bg: 'linear-gradient(135deg,#DBEAFE,#BFDBFE)', iconColor: '#2563EB' },
  { label: 'Food',        Icon: UtensilsCrossed, bg: 'linear-gradient(135deg,#FEE2E2,#FECACA)', iconColor: '#EF4444' },
  { label: 'Beauty',      Icon: Sparkles,        bg: 'linear-gradient(135deg,#FCE7F3,#FBCFE8)', iconColor: '#EC4899' },
  { label: 'Sports',      Icon: Dumbbell,        bg: 'linear-gradient(135deg,#D1FAE5,#A7F3D0)', iconColor: '#10B981' },
  { label: 'Books',       Icon: BookOpen,        bg: 'linear-gradient(135deg,#FEF9C3,#FEF08A)', iconColor: '#CA8A04' },
  { label: 'Home',        Icon: HomeIcon,        bg: 'linear-gradient(135deg,#E0F2FE,#BAE6FD)', iconColor: '#0EA5E9' },
  { label: 'Toys',        Icon: Gamepad2,        bg: 'linear-gradient(135deg,#F3E8FF,#E9D5FF)', iconColor: '#A855F7' },
]

type Props = {
  shops: any[]
  dealProducts: any[]
  topRatedProducts: any[]
  stats: { shopCount: number; productCount: number }
  loadError: boolean
}

function SectionHeader({
  title, iconBg, icon, href, children,
}: {
  title: string
  iconBg?: string
  icon?: React.ReactNode
  href?: string
  children?: React.ReactNode
}) {
  return (
    <div className="sec-head">
      <div className="sec-title">
        {icon && <div className="sec-icon" style={{ background: iconBg }}>{icon}</div>}
        <h2>{title}</h2>
      </div>
      {children}
      {href && (
        <Link href={href} className="sec-link">
          View all <ArrowRight size={13} strokeWidth={2.5} />
        </Link>
      )}
    </div>
  )
}

export default function HomeClient({ shops, dealProducts, topRatedProducts, stats, loadError }: Props) {
  const addItem = useCartStore((state) => state.addItem)
  const dealsRef = useRef<HTMLDivElement>(null)

  const handleAddToCart = (product: any) => addItem({ ...product, id: product._id })

  const scrollDeals = (dir: 'left' | 'right') => {
    const el = dealsRef.current
    if (!el) return
    el.scrollBy({ left: (dir === 'left' ? -1 : 1) * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  const statItems = [
    { value: stats.productCount > 0 ? `${stats.productCount}+` : '—', label: 'Products' },
    { value: stats.shopCount > 0 ? `${stats.shopCount}+` : '—', label: 'Shops' },
    { value: '50K+', label: 'Customers' },
    { value: '4.8★', label: 'Rating' },
  ]

  return (
    <div style={{ fontFamily: font.family, backgroundColor: '#F8FAFF', minHeight: '100vh' }}>
      <style>{`
        ${cssVars}

        /* ── Layout ── */
        .container { width: 100%; max-width: 1200px; margin: 0 auto; padding: 0 1.25rem; }
        @media (min-width: 1024px) { .container { padding: 0 2rem; } }

        .section { padding-bottom: clamp(1.5rem, 4vw, 2.5rem); }

        /* ── Section header ── */
        .sec-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 0.85rem; }
        .sec-title { display: flex; align-items: center; gap: 8px; }
        .sec-title h2 { font-size: 16px; font-weight: 700; color: #0F172A; margin: 0; }
        .sec-icon { width: 26px; height: 26px; border-radius: 8px; display: flex; align-items: center; justify-content: center; }
        .sec-link {
          font-size: 13px; font-weight: 600; color: var(--hs-primary); text-decoration: none;
          display: inline-flex; align-items: center; gap: 4px; min-height: 36px; margin-left: auto;
        }
        .sec-link:hover { text-decoration: underline; }
        @media (min-width: 1024px) {
          .sec-title h2 { font-size: 20px; }
          .sec-icon { width: 32px; height: 32px; }
        }

        /* ── Hero ── */
        .hero {
          background: var(--hs-hero);
          padding: clamp(1.75rem, 5vw, 3.5rem) 0 clamp(2rem, 6vw, 4rem);
          position: relative; overflow: hidden;
        }
        .hero-inner { display: grid; gap: 1.75rem; position: relative; }
        @media (min-width: 1024px) {
          .hero-inner { grid-template-columns: 1.2fr 1fr; align-items: center; gap: 4rem; }
        }
        .hero h1 {
          font-size: clamp(1.75rem, 4.5vw, 3.1rem); font-weight: 800; color: #fff;
          line-height: 1.12; letter-spacing: -0.025em; margin: 0 0 0.75rem;
        }
        .hero h1 .hl { color: #FDBA74; }
        .hero p.sub {
          font-size: clamp(0.9rem, 2vw, 1.05rem); color: rgba(255,255,255,0.85);
          line-height: 1.6; margin: 0 0 1.5rem; max-width: 460px;
        }
        .hero-badge {
          display: inline-flex; align-items: center; gap: 6px;
          background: rgba(255,255,255,0.15); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);
          border-radius: 999px; padding: 5px 12px; margin-bottom: 1rem;
        }
        .hero-btns { display: flex; flex-wrap: wrap; gap: 10px; }
        .btn {
          display: inline-flex; align-items: center; justify-content: center; gap: 6px;
          min-height: 44px; padding: 0 22px; border-radius: 12px;
          font-weight: 700; font-size: 14px; text-decoration: none;
          transition: transform 0.15s, box-shadow 0.15s;
        }
        .btn-accent { background: var(--hs-accent-btn); color: #fff; box-shadow: 0 4px 16px rgba(234,88,12,0.4); }
        .btn-glass {
          background: rgba(255,255,255,0.15); color: #fff; font-weight: 600;
          -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);
          border: 1px solid rgba(255,255,255,0.3);
        }

        .hero-stats {
          display: grid; grid-template-columns: repeat(4, 1fr);
          background: rgba(255,255,255,0.12); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px);
          border-radius: 16px; padding: 0.9rem 0.25rem; border: 1px solid rgba(255,255,255,0.2);
        }
        .hero-stat { text-align: center; padding: 0 4px; }
        .hero-stat + .hero-stat { border-left: 1px solid rgba(255,255,255,0.15); }
        .hero-stat .v { font-size: clamp(1rem, 2.5vw, 1.5rem); font-weight: 800; color: #fff; margin: 0; }
        .hero-stat .l { font-size: 11px; color: rgba(255,255,255,0.75); margin: 2px 0 0; font-weight: 500; }
        @media (min-width: 1024px) {
          .hero-stats { padding: 1.5rem 0.75rem; border-radius: 20px; }
          .hero-stat .l { font-size: 13px; }
        }

        /* ── Error ── */
        .err {
          background: #FEF2F2; border: 1px solid #FECACA; border-radius: 12px;
          padding: 12px 14px; font-size: 14px; color: #991B1B; margin-top: 1rem;
        }

        /* ── Categories ── */
        .cat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
        .cat-card {
          background: #fff; border-radius: 14px; padding: 12px 6px 10px;
          display: flex; flex-direction: column; align-items: center; gap: 8px;
          border: 1px solid #E2E8F0; box-shadow: 0 1px 4px rgba(0,0,0,0.04);
          transition: transform 0.15s, box-shadow 0.15s, border-color 0.15s;
        }
        .cat-icon { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; }
        .cat-label { font-size: 11px; font-weight: 600; color: #0F172A; text-align: center; line-height: 1.2; }
        @media (min-width: 768px) {
          .cat-grid { grid-template-columns: repeat(8, 1fr); gap: 12px; }
          .cat-card { padding: 16px 8px 14px; }
          .cat-icon { width: 48px; height: 48px; border-radius: 12px; }
          .cat-label { font-size: 13px; }
        }

        /* ── Deals scroller ── */
        .deals-scroll {
          display: flex; gap: 10px; overflow-x: auto;
          margin: 0 -1.25rem; padding: 4px 1.25rem 8px;
          scroll-snap-type: x mandatory; scroll-padding-left: 1.25rem;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none; -ms-overflow-style: none;
        }
        .deals-scroll::-webkit-scrollbar { display: none; }
        .deal-item { flex: 0 0 auto; width: 160px; scroll-snap-align: start; }
        .deal-arrows { display: none; gap: 8px; margin-left: auto; }
        .arrow-btn {
          width: 36px; height: 36px; border-radius: 50%; border: 1px solid #E2E8F0; background: #fff;
          display: flex; align-items: center; justify-content: center; cursor: pointer;
          transition: background 0.15s, border-color 0.15s;
        }
        .arrow-btn:hover { background: var(--hs-primary-light); border-color: var(--hs-primary); }
        @media (min-width: 768px) {
          .deal-item { width: 210px; }
          .deals-scroll { gap: 16px; }
          .deal-arrows { display: flex; }
        }
        @media (min-width: 1024px) {
          .deal-item { width: 230px; }
          .deals-scroll { margin: 0 -2rem; padding: 4px 2rem 8px; scroll-padding-left: 2rem; }
        }

        /* ── Product / shop grids ── */
        .shop-grid, .top-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
        @media (min-width: 768px) {
          .shop-grid, .top-grid { grid-template-columns: repeat(4, 1fr); gap: 20px; }
        }

        /* ── Seller CTA ── */
        .cta {
          background: var(--hs-dark);
          border-radius: 20px; padding: clamp(1.5rem, 4vw, 2.75rem);
          position: relative; overflow: hidden;
          display: flex; flex-direction: column; gap: 1.25rem;
        }
        .cta-body { position: relative; }
        .cta .eyebrow { font-size: 11px; font-weight: 700; color: #FDBA74; letter-spacing: 0.08em; text-transform: uppercase; margin: 0 0 8px; }
        .cta h2 { font-size: clamp(1.25rem, 3vw, 2rem); font-weight: 800; color: #fff; margin: 0 0 8px; letter-spacing: -0.02em; line-height: 1.2; }
        .cta p.sub { font-size: 14px; color: rgba(255,255,255,0.7); margin: 0; line-height: 1.6; max-width: 460px; }
        .cta .btn { position: relative; align-self: flex-start; }
        @media (min-width: 768px) {
          .cta { flex-direction: row; align-items: center; justify-content: space-between; }
          .cta .btn { align-self: center; }
        }

        /* ── Hover (laptop / mouse only) ── */
        @media (hover: hover) {
          .cat-card:hover { transform: translateY(-3px); box-shadow: 0 6px 18px rgba(37,99,235,0.15); border-color: #BFDBFE; }
          .btn:hover { transform: translateY(-1px); }
        }

        /* ── Entrance animation ── */
        @keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        .fade-up { animation: fadeUp 0.5s ease both; }
        @media (prefers-reduced-motion: reduce) {
          .fade-up { animation: none; }
          .cat-card, .btn { transition: none; }
          .deals-scroll { scroll-behavior: auto; }
        }
      `}</style>

      {/* ── HERO ── */}
      <section className="hero">
        <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: '220px', height: '220px', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-60px', left: '-30px', width: '260px', height: '260px', borderRadius: '50%', background: 'rgba(249,115,22,0.12)', pointerEvents: 'none' }} />

        <div className="container">
          <div className="hero-inner fade-up">
            <div>
              <div className="hero-badge">
                <span style={{ width: '6px', height: '6px', background: colors.green, borderRadius: '50%', display: 'inline-block' }} />
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#fff', letterSpacing: '0.06em' }}>
                  {stats.shopCount > 0 ? `${stats.shopCount}+ Shops Live` : 'Shops Now Live'}
                </span>
              </div>

              <h1>
                Discover Shops, <span className="hl">Find Everything</span> You Need
              </h1>

              <p className="sub">
                Hundreds of local and online shops — fashion, electronics, food and more, all in one place.
              </p>

              <div className="hero-btns">
                <Link href="/shops" className="btn btn-accent">
                  Explore Shops <ArrowRight size={15} strokeWidth={2.5} />
                </Link>
                <Link href="/seller" className="btn btn-glass">
                  List Your Shop
                </Link>
              </div>
            </div>

            <div className="hero-stats">
              {statItems.map((s) => (
                <div key={s.label} className="hero-stat">
                  <p className="v">{s.value}</p>
                  <p className="l">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── ERROR STATE ── */}
      {loadError && (
        <div className="container">
          <div className="err">We couldn't load some homepage content. Please refresh, or check back shortly.</div>
        </div>
      )}

      {/* ── CATEGORIES ── */}
      <section className="section" style={{ paddingTop: 'clamp(1.25rem, 4vw, 2.5rem)' }}>
        <div className="container">
          <SectionHeader title="Shop by Category" href="/shops" />
          <div className="cat-grid">
            {categories.map(({ label, Icon, bg, iconColor }) => (
              <Link key={label} href={`/shops?category=${label.toLowerCase()}`} style={{ textDecoration: 'none' }}>
                <div className="cat-card">
                  <div className="cat-icon" style={{ background: bg }}>
                    <Icon size={20} color={iconColor} strokeWidth={1.75} />
                  </div>
                  <span className="cat-label">{label}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── TOP DEALS ── */}
      {dealProducts.length > 0 && (
        <section className="section">
          <div className="container">
            <SectionHeader
              title="Top Deals"
              iconBg="linear-gradient(135deg,#FFEDD5,#FED7AA)"
              icon={<Zap size={14} color={colors.accentDark} strokeWidth={2.5} fill={colors.accent} />}
            >
              <div className="deal-arrows">
                <button className="arrow-btn" onClick={() => scrollDeals('left')} aria-label="Scroll deals left">
                  <ChevronLeft size={16} color="#0F172A" />
                </button>
                <button className="arrow-btn" onClick={() => scrollDeals('right')} aria-label="Scroll deals right">
                  <ChevronRight size={16} color="#0F172A" />
                </button>
              </div>
            </SectionHeader>

            <div ref={dealsRef} className="deals-scroll">
              {dealProducts.map((product) => (
                <div key={product._id} className="deal-item">
                  <ProductCard product={{ ...product, id: product._id }} onAddToCart={handleAddToCart} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── FEATURED SHOPS ── */}
      {shops.length > 0 && (
        <section className="section">
          <div className="container">
            <SectionHeader
              title="Featured Shops"
              iconBg="linear-gradient(135deg,#DBEAFE,#BFDBFE)"
              icon={<Store size={14} color={colors.primary} strokeWidth={2} />}
              href="/shops"
            />
            <div className="shop-grid">
              {shops.slice(0, 4).map((shop) => (
                <ShopCard
                  key={shop._id}
                  shop={{ ...shop, id: shop._id, reviews: shop.numReviews, products: shop.productCount || 0 }}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── TOP RATED ── */}
      {topRatedProducts.length > 0 && (
        <section className="section">
          <div className="container">
            <SectionHeader
              title="Top Rated"
              iconBg="linear-gradient(135deg,#FEF9C3,#FEF08A)"
              icon={<Star size={14} color="#CA8A04" strokeWidth={2} fill="#CA8A04" />}
              href="/shops"
            />
            <div className="top-grid">
              {topRatedProducts.slice(0, 4).map((product) => (
                <ProductCard key={product._id} product={{ ...product, id: product._id }} onAddToCart={handleAddToCart} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── SELLER CTA ── */}
      <section className="section" style={{ paddingBottom: 'clamp(2rem, 6vw, 4rem)' }}>
        <div className="container">
          <div className="cta">
            <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '160px', height: '160px', borderRadius: '50%', background: 'rgba(59,130,246,0.3)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: '-40px', left: '30px', width: '120px', height: '120px', borderRadius: '50%', background: 'rgba(249,115,22,0.18)', pointerEvents: 'none' }} />
            <div className="cta-body">
              <p className="eyebrow">For Sellers</p>
              <h2>Own a Shop? List it Free.</h2>
              <p className="sub">Reach thousands of customers. Setup takes less than 5 minutes.</p>
            </div>
            <Link href="/seller" className="btn btn-accent">
              Get Started Free <ArrowRight size={15} strokeWidth={2.5} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}