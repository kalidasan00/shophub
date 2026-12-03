import Link from 'next/link'
import { ChevronDown } from 'lucide-react'

export default function Footer() {
  const footerLinks = {
    Company: [
      { label: 'About Us', href: '/about' },
      { label: 'Careers', href: '/careers' },
      { label: 'Press', href: '/press' },
      { label: 'Blog', href: '/blog' },
      { label: 'Become a Seller', href: '/seller' },
    ],
    Support: [
      { label: 'Help Center', href: '/help' },
      { label: 'Contact Us', href: '/contact' },
      { label: 'Returns', href: '/returns' },
      { label: 'Track Order', href: '/track' },
    ],
    Legal: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Cookie Policy', href: '/cookies' },
    ],
  }

  const socials = [
    { label: 'T', name: 'Twitter', href: '#' },
    { label: 'I', name: 'Instagram', href: '#' },
    { label: 'F', name: 'Facebook', href: '#' },
  ]

  return (
    <footer className="ftr-root" style={{ background: '#0A0A0A', borderTop: '1px solid #262626', marginTop: '5rem', fontFamily: 'Inter, sans-serif' }}>
      <style>{`
        .ftr-root { display: none; }
        @media (min-width: 640px) { .ftr-root { display: block; } }

        .ftr * { box-sizing: border-box; }
        .ftr-wrap {
          padding-left: 1.25rem; padding-right: 1.25rem; margin: 0 auto;
        }
        @media (min-width: 640px) { .ftr-wrap { padding-left: 2rem; padding-right: 2rem; } }
        @media (min-width: 1024px) { .ftr-wrap { padding-left: 3rem; padding-right: 3rem; max-width: 1280px; } }

        .ftr-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 0;
        }
        @media (min-width: 640px) {
          .ftr-grid { grid-template-columns: repeat(2, 1fr); gap: 2rem; }
        }
        @media (min-width: 1024px) {
          .ftr-grid { grid-template-columns: 2fr 1fr 1fr 1fr; gap: 2.5rem; }
        }

        .ftr-link {
          font-size: 0.875rem;
          color: #9CA3AF;
          text-decoration: none;
          transition: color 0.2s;
        }
        .ftr-link:hover { color: #FB923C; }

        .ftr-social {
          width: 36px; height: 36px;
          border-radius: 10px;
          border: 1px solid #333333;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.75rem; font-weight: 600;
          color: #9CA3AF; text-decoration: none;
          transition: all 0.2s;
        }
        .ftr-social:hover { color: #FFFFFF; border-color: #3B82F6; background: rgba(59,130,246,0.15); }

        /* Mobile accordion for link columns — native <details>, no JS.
           Desktop (640px+) forces every section open and hides the toggle. */
        .ftr-accordion {
          border-top: 1px solid #262626;
        }
        .ftr-accordion:last-of-type {
          border-bottom: 1px solid #262626;
        }
        .ftr-summary {
          cursor: pointer;
          list-style: none;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem 0;
          font-size: 0.875rem;
          font-weight: 600;
          color: #FFFFFF;
        }
        .ftr-summary::-webkit-details-marker { display: none; }
        .ftr-summary::marker { content: ''; }
        .ftr-chevron { transition: transform 0.2s; color: #6B7280; flex-shrink: 0; }
        .ftr-accordion[open] .ftr-chevron { transform: rotate(180deg); }
        .ftr-accordion-content {
          list-style: none;
          margin: 0;
          padding: 0 0 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        @media (min-width: 640px) {
          .ftr-accordion, .ftr-accordion:last-of-type { border: none; }
          .ftr-summary { cursor: default; pointer-events: none; padding: 0 0 1rem; }
          .ftr-chevron { display: none; }
          .ftr-accordion-content { display: flex !important; padding: 0; }
        }

        .ftr-newsletter-row {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          align-items: stretch;
        }
        @media (min-width: 640px) {
          .ftr-newsletter-row {
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
          }
        }

        .ftr-newsletter-form {
          display: flex;
          gap: 0.5rem;
          width: 100%;
        }
        @media (min-width: 640px) {
          .ftr-newsletter-form { width: auto; }
        }

        .ftr-email-input {
          flex: 1;
          min-width: 0;
          height: 44px;
          padding: 0 1rem;
          border: 1px solid #333333;
          border-radius: 0.75rem;
          font-size: 0.875rem;
          font-family: Inter, sans-serif;
          outline: none;
          color: #FFFFFF;
          background: #171717;
          transition: border-color 0.2s;
        }
        .ftr-email-input:focus { border-color: #3B82F6; }
        .ftr-email-input::placeholder { color: #6B7280; }
        @media (min-width: 640px) { .ftr-email-input { width: 256px; } }

        .ftr-subscribe-btn {
          height: 44px;
          padding: 0 1.5rem;
          background: #EA580C;
          color: white;
          border: none;
          border-radius: 0.75rem;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          font-family: Inter, sans-serif;
          transition: background 0.2s;
        }
        .ftr-subscribe-btn:hover { background: #C2410C; }

        .ftr-bottom-row {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          align-items: center;
          text-align: center;
        }
        @media (min-width: 640px) {
          .ftr-bottom-row { flex-direction: row; justify-content: space-between; text-align: left; }
        }
      `}</style>

      <div className="ftr">

        {/* ── Main links ── */}
        <div className="ftr-wrap" style={{ paddingTop: '2.5rem', paddingBottom: '0.5rem' }}>
          <div className="ftr-grid">

            {/* Brand column — always visible, never collapses */}
            <div style={{ paddingBottom: '1.5rem' }}>
              <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '1rem', textDecoration: 'none' }}>
                <div style={{ width: '32px', height: '32px', background: '#2563EB', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ color: 'white', fontWeight: 700, fontSize: '0.875rem' }}>S</span>
                </div>
                <span style={{ fontSize: '1.125rem', fontWeight: 600, color: '#FFFFFF' }}>
                  Shop<span style={{ color: '#60A5FA' }}>Hub</span>
                </span>
              </Link>
              <p style={{ fontSize: '0.875rem', color: '#9CA3AF', lineHeight: 1.7, maxWidth: '300px', margin: 0 }}>
                Discover thousands of local shops and products across all categories. Your one-stop marketplace for everything.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginTop: '1.5rem' }}>
                {socials.map((s) => (
                  <a key={s.label} href={s.href} className="ftr-social" aria-label={s.name}>{s.label}</a>
                ))}
              </div>
            </div>

            {/* Link columns — collapsible on mobile, always-open columns on desktop */}
            {Object.entries(footerLinks).map(([title, links]) => (
              <details key={title} className="ftr-accordion">
                <summary className="ftr-summary">
                  {title}
                  <ChevronDown size={16} className="ftr-chevron" />
                </summary>
                <ul className="ftr-accordion-content">
                  {links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className="ftr-link">{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </div>

        {/* ── Newsletter ── */}
        <div style={{ borderTop: '1px solid #262626' }}>
          <div className="ftr-wrap" style={{ paddingTop: '1.5rem', paddingBottom: '1.5rem' }}>
            <div className="ftr-newsletter-row">
              <p style={{ fontSize: '0.875rem', color: '#9CA3AF', margin: 0 }}>
                Subscribe to get deals and new shop alerts
              </p>
              <div className="ftr-newsletter-form">
                <input type="email" placeholder="Enter your email" aria-label="Email address" className="ftr-email-input" />
                <button type="button" className="ftr-subscribe-btn">Subscribe</button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom bar ── */}
        <div style={{ borderTop: '1px solid #262626' }}>
          <div className="ftr-wrap" style={{ paddingTop: '1.25rem', paddingBottom: '1.25rem' }}>
            <div className="ftr-bottom-row">
              <p style={{ fontSize: '0.75rem', color: '#8B8B8B', margin: 0 }}>
                © 2026 ShopHub. All rights reserved.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                <Link href="/privacy" className="ftr-link" style={{ fontSize: '0.75rem' }}>Privacy</Link>
                <Link href="/terms" className="ftr-link" style={{ fontSize: '0.75rem' }}>Terms</Link>
                <Link href="/cookies" className="ftr-link" style={{ fontSize: '0.75rem' }}>Cookies</Link>
















              </div>
            </div>
          </div>
        </div>

      </div>
    </footer>
  )
}