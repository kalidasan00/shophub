'use client'

import Link from 'next/link'
import { ShoppingCart, ChevronLeft, X, Lock, RotateCcw, Zap, Package, Plus, Minus } from 'lucide-react'
import useCartStore from '@/store/useCartStore'
import { colors, font, radius, shadow } from '@/lib/styles'

// TODO: confirm real delivery charges. These were left at dollar-style
// values (free above ₹50, else ₹9.99). Change them here only.
const FREE_SHIPPING_MIN = 50
const SHIPPING_FEE = 9.99

// Same variant key the cart store uses (id + size + colour)
const itemKey = (item) =>
  `${item.id || item._id}__${item.selectedSize ?? ''}__${item.selectedColor ?? ''}`

// Images may be URL strings or { url, public_id } objects
const imageSrc = (item) => {
  const raw = item.images?.[0]
  return typeof raw === 'string' ? raw : raw?.url
}

export default function CartPage() {
  const items = useCartStore((state) => state.items)
  const removeItem = useCartStore((state) => state.removeItem)
  const updateQuantity = useCartStore((state) => state.updateQuantity)

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const shipping = subtotal > FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE
  const total = subtotal + shipping
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  if (items.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '8rem 1rem', textAlign: 'center', fontFamily: font.family }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '20px', backgroundColor: colors.surface, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', border: `1px solid ${colors.border}` }}>
          <ShoppingCart size={36} color={colors.muted} strokeWidth={1.5} />
        </div>
        <h2 style={{ fontSize: font.xl, fontWeight: '600', color: colors.dark, marginBottom: '8px' }}>Your cart is empty</h2>
        <p style={{ fontSize: font.base, color: colors.muted, marginBottom: '2rem' }}>Add products from any shop to see them here.</p>
        <Link href="/shops" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: colors.dark, color: colors.white, textDecoration: 'none', padding: '12px 24px', borderRadius: radius.md, fontSize: font.base, fontWeight: '500' }}>
          Browse shops
        </Link>
      </div>
    )
  }

  return (
    <div className="cart-page" style={{ minHeight: '100vh', backgroundColor: colors.surface, fontFamily: font.family }}>
      <style>{`
        /* Page padding leaves room for the sticky checkout bar */
        .cart-page { padding-bottom: 96px; }
        .checkout-bar { bottom: 0; }

        /* On mobile the floating bottom nav is visible: sit just above it */
        @media (max-width: 768px) {
          .cart-page { padding-bottom: 72px; }
          .checkout-bar { bottom: calc(86px + env(safe-area-inset-bottom)); }
        }
      `}</style>

      {/* Header */}
      <div style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: colors.white, borderBottom: `1px solid ${colors.border}`, display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 1rem' }}>
        <Link href="/shops" aria-label="Back to shops" style={{ display: 'flex', color: colors.dark }}>
          <ChevronLeft size={20} />
        </Link>
        <span style={{ fontSize: '15px', fontWeight: '700', color: colors.dark }}>
          My cart <span style={{ fontWeight: '400', color: colors.muted }}>({itemCount} item{itemCount === 1 ? '' : 's'})</span>
        </span>
      </div>

      <div style={{ maxWidth: '560px', margin: '0 auto', padding: '10px 1rem 0' }}>

        {/* Cart items */}
        <div style={{ backgroundColor: colors.white, borderRadius: radius.lg, border: `1px solid ${colors.border}`, overflow: 'hidden' }}>
          {items.map((item, i) => (
            <CartItem
              key={itemKey(item)}
              item={item}
              isFirst={i === 0}
              onRemove={removeItem}
              onUpdateQty={updateQuantity}
            />
          ))}
        </div>

        <Link
          href="/shops"
          style={{ display: 'inline-flex', alignItems: 'center', minHeight: '40px', fontSize: font.sm, color: colors.primary, textDecoration: 'none', fontWeight: '500', marginTop: '4px' }}
        >
          Continue shopping
        </Link>

        {/* Price details (coupons are applied at checkout, where they are sent with the order) */}
        <div style={{ backgroundColor: colors.white, borderRadius: radius.lg, border: `1px solid ${colors.border}`, padding: '14px', marginTop: '8px' }}>
          <p style={{ fontSize: font.sm, fontWeight: '700', color: colors.dark, margin: '0 0 10px' }}>Price details</p>

          <PriceRow label="Subtotal" value={`₹${Math.round(subtotal)}`} />
          <PriceRow label="Shipping" value={shipping === 0 ? 'Free' : `₹${shipping.toFixed(2)}`} valueColor={shipping === 0 ? '#16A34A' : undefined} />
          {shipping > 0 && (
            <p style={{ fontSize: font.xs, color: colors.muted, margin: '2px 0 0' }}>
              Add ₹{Math.max(1, Math.ceil(FREE_SHIPPING_MIN - subtotal))} more for free shipping
            </p>
          )}

          <div style={{ borderTop: `1px dashed ${colors.border}`, margin: '10px 0' }} />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontSize: font.md, fontWeight: '700', color: colors.dark }}>Total</span>
            <span style={{ fontSize: '18px', fontWeight: '800', color: colors.dark }}>₹{Math.round(total)}</span>
          </div>
          <p style={{ fontSize: font.xs, color: colors.muted, margin: '6px 0 0' }}>Have a coupon? Add it at checkout.</p>
        </div>

        {/* Trust badges. TODO: keep only the ones that are true for the business */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', margin: '12px 0 0' }}>
          {[
            { icon: <Lock size={16} strokeWidth={1.5} color={colors.muted} />, label: 'Secure pay' },
            { icon: <RotateCcw size={16} strokeWidth={1.5} color={colors.muted} />, label: 'Easy returns' },
            { icon: <Zap size={16} strokeWidth={1.5} color={colors.muted} />, label: 'Fast ship' },
          ].map((badge) => (
            <div key={badge.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', padding: '10px 4px', backgroundColor: colors.white, border: `1px solid ${colors.border}`, borderRadius: radius.md }}>
              {badge.icon}
              <span style={{ fontSize: font.xs, color: colors.muted, fontWeight: '500', textAlign: 'center' }}>{badge.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sticky checkout bar: sits above the floating bottom nav on mobile */}
      <div className="checkout-bar" style={{ position: 'fixed', left: 0, right: 0, backgroundColor: colors.white, borderTop: `1px solid ${colors.border}`, boxShadow: shadow.card, padding: '10px 1rem', zIndex: 20 }}>
        <div style={{ maxWidth: '560px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <p style={{ margin: 0, fontSize: '17px', fontWeight: '800', color: colors.dark }}>₹{Math.round(total)}</p>
          <Link
            href="/checkout"
            style={{ backgroundColor: colors.primary, color: colors.white, textDecoration: 'none', textAlign: 'center', borderRadius: radius.md, padding: '12px 28px', fontSize: font.base, fontWeight: '700' }}
          >
            Proceed to checkout
          </Link>
        </div>
      </div>
    </div>
  )
}

function CartItem({ item, isFirst, onRemove, onUpdateQty }) {
  const id = item.id || item._id
  const { selectedSize, selectedColor } = item
  const src = imageSrc(item)

  const remove = () => onRemove(id, selectedSize, selectedColor)

  const decrease = () => {
    if (item.quantity <= 1) remove()
    else onUpdateQty(id, selectedSize, selectedColor, item.quantity - 1)
  }

  const increase = () => onUpdateQty(id, selectedSize, selectedColor, item.quantity + 1)

  const shopName = typeof item.shop === 'object' ? item.shop?.name : item.shop
  const details = [
    shopName,
    selectedSize && `Size: ${selectedSize}`,
    selectedColor && `Colour: ${selectedColor}`,
  ].filter(Boolean).join(' · ')

  const stepBtn = {
    width: '30px', height: '30px', borderRadius: '50%', border: 'none',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', padding: 0,
  }

  return (
    <div style={{ display: 'flex', gap: '10px', padding: '12px', borderTop: isFirst ? 'none' : `1px solid ${colors.border}` }}>

      {/* Image or fallback */}
      <div style={{ width: '68px', height: '68px', minWidth: '68px', backgroundColor: colors.surface, border: `1px solid ${colors.border}`, borderRadius: '10px', overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {src ? (
          <img src={src} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <Package size={24} color={colors.muted} strokeWidth={1.5} />
        )}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '6px' }}>
          <p style={{ margin: 0, fontSize: '12.5px', fontWeight: '600', color: colors.dark, lineHeight: '1.3', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
            {item.name}
          </p>
          <button
            type="button"
            onClick={remove}
            aria-label={`Remove ${item.name} from cart`}
            style={{ background: 'none', border: 'none', cursor: 'pointer', width: '32px', height: '32px', margin: '-8px -8px 0 0', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: colors.muted }}
          >
            <X size={16} />
          </button>
        </div>

        {details && (
          <p style={{ margin: 0, fontSize: '11px', color: colors.muted }}>{details}</p>
        )}

        <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
          <span style={{ fontSize: '13px', fontWeight: '700', color: colors.dark }}>₹{Math.round(item.price)}</span>
          {item.originalPrice > item.price && (
            <span style={{ fontSize: '10.5px', color: colors.muted, textDecoration: 'line-through' }}>₹{Math.round(item.originalPrice)}</span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '2px' }}>
          <span style={{ fontSize: '12.5px', fontWeight: '700', color: colors.dark }}>₹{Math.round(item.price * item.quantity)}</span>
          <div role="group" aria-label={`${item.name} quantity`} style={{ display: 'flex', alignItems: 'center', gap: '4px', border: `1px solid ${colors.primary}`, borderRadius: radius.full, padding: '2px' }}>
            <button
              type="button"
              onClick={decrease}
              aria-label={item.quantity <= 1 ? `Remove ${item.name} from cart` : 'Decrease quantity'}
              style={{ ...stepBtn, backgroundColor: 'transparent', color: colors.primary }}
            >
              <Minus size={15} strokeWidth={2.75} />
            </button>
            <span aria-live="polite" style={{ fontSize: '13px', fontWeight: '700', color: colors.dark, minWidth: '16px', textAlign: 'center' }}>
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={increase}
              aria-label="Increase quantity"
              style={{ ...stepBtn, backgroundColor: colors.primary, color: colors.white }}
            >
              <Plus size={15} strokeWidth={2.75} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function PriceRow({ label, value, valueColor }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}>
      <span style={{ fontSize: font.sm, color: colors.muted }}>{label}</span>
      <span style={{ fontSize: font.sm, fontWeight: '600', color: valueColor || colors.dark }}>{value}</span>
    </div>
  )
}