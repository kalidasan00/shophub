'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { CreditCard, Smartphone, Banknote, Package, Check, ChevronLeft } from 'lucide-react'
import useCartStore from '@/store/useCartStore'
import useAuthStore from '@/store/useAuthStore'
import { ordersAPI } from '@/lib/api'
import { colors, font, radius, shadow, transition } from '@/lib/styles'

// TODO: confirm real delivery charges. Keep these the same as app/cart/page.jsx.
const FREE_SHIPPING_MIN = 50
const SHIPPING_FEE = 9.99

// Card and UPI stay disabled until a real payment gateway is connected.
const paymentMethods = [
  { value: 'card', label: 'Credit / Debit Card', icon: <CreditCard size={17} strokeWidth={1.5} />, disabled: true },
  { value: 'upi',  label: 'UPI',                  icon: <Smartphone  size={17} strokeWidth={1.5} />, disabled: true },
  { value: 'cod',  label: 'Cash on Delivery',     icon: <Banknote    size={17} strokeWidth={1.5} />, disabled: false },
]

// Images may be URL strings or { url, public_id } objects
const imageSrc = (item) => {
  const raw = item.images?.[0]
  return typeof raw === 'string' ? raw : raw?.url
}

// Accepts "98765 43210", "+91 9876543210", "09876543210" and returns 10 digits
const normalisePhone = (value) => {
  const digits = value.replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2)
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1)
  return digits
}

export default function CheckoutPage() {
  const router = useRouter()
  const items = useCartStore((state) => state.items)
  const clearCart = useCartStore((state) => state.clearCart)
  const user = useAuthStore((state) => state.user)
  const initialized = useAuthStore((state) => state.initialized)

  const [address, setAddress] = useState({
    fullName: '', phone: '', street: '', city: '', state: '', zip: '', country: 'India',
  })
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [couponCode, setCouponCode] = useState('')
  const [placing, setPlacing] = useState(false)
  const [placed, setPlaced] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (initialized && !user) router.push('/auth/login?redirect=/checkout')
  }, [user, initialized])

  // Prefill the name (and phone, if the account has one) once the user is known
  useEffect(() => {
    if (!user) return
    setAddress((a) => ({
      ...a,
      fullName: a.fullName || user.name || '',
      phone: a.phone || user.phone || '',
    }))
  }, [user])

  useEffect(() => {
    if (items.length === 0 && !placed) router.push('/cart')
  }, [items, placed])

  const subtotal     = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const discount     = couponCode.toLowerCase() === 'save10' ? subtotal * 0.1 : 0
  const shippingCost = subtotal > FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE
  const total        = subtotal - discount + shippingCost
  const itemCount    = items.reduce((sum, item) => sum + item.quantity, 0)

  const handleAddressChange = (e) => setAddress({ ...address, [e.target.name]: e.target.value })

  // Returns an error message, or null when the address is good to go
  const validateAddress = () => {
    if (Object.values(address).some((v) => v.trim() === '')) {
      return 'Fill in all delivery details to place your order.'
    }
    if (!/^[6-9]\d{9}$/.test(normalisePhone(address.phone))) {
      return 'Enter a valid 10-digit mobile number so the courier can reach you.'
    }
    if (address.country.trim().toLowerCase() === 'india' && !/^\d{6}$/.test(address.zip.trim())) {
      return 'Enter a valid 6-digit pincode.'
    }
    return null
  }

  const handlePlaceOrder = async () => {
    const problem = validateAddress()
    if (problem) { setError(problem); return }
    setError(null)
    setPlacing(true)
    try {
      const orderItems = items.map((item) => ({
        product:  item.id || item._id,
        name:     item.name,
        price:    item.price,
        quantity: item.quantity,
        // The Order model stores these as `size` / `color`. Both spellings
        // are sent so the order keeps the chosen size and colour whichever
        // one the backend reads.
        size:          item.selectedSize  || '',
        color:         item.selectedColor || '',
        selectedSize:  item.selectedSize  || '',
        selectedColor: item.selectedColor || '',
      }))
      const res = await ordersAPI.create({
        items: orderItems,
        shippingAddress: {
          ...Object.fromEntries(Object.entries(address).map(([k, v]) => [k, v.trim()])),
          phone: normalisePhone(address.phone),
        },
        paymentMethod,
        couponCode: couponCode || undefined,
      })
      setPlaced(true)
      clearCart()
      router.push(`/orders/${res.data.order._id}?success=1`)
    } catch (err) {
      setError(err.response?.data?.message || 'Your order was not placed. Check your connection and try again.')
      setPlacing(false)
    }
  }

  if (!initialized) return null
  if (!user || (items.length === 0 && !placed)) return null

  return (
    <div className="checkout-page" style={{ minHeight: '100vh', backgroundColor: colors.surface, fontFamily: font.family }}>
      <style>{`
        /* Page padding leaves room for the sticky place-order bar */
        .checkout-page { padding-bottom: 96px; }
        .place-order-bar { bottom: 0; }

        /* On mobile the floating bottom nav is visible: sit just above it */
        @media (max-width: 768px) {
          .checkout-page { padding-bottom: 72px; }
          .place-order-bar { bottom: calc(86px + env(safe-area-inset-bottom)); }
        }
      `}</style>

      {/* Header */}
      <div style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: colors.white, borderBottom: `1px solid ${colors.border}`, display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 1rem' }}>
        <Link href="/cart" aria-label="Back to cart" style={{ display: 'flex', color: colors.dark }}>
          <ChevronLeft size={20} />
        </Link>
        <span style={{ fontSize: '15px', fontWeight: '700', color: colors.dark }}>Checkout</span>
      </div>

      <div style={{ maxWidth: '560px', margin: '0 auto', padding: '10px 1rem 0', display: 'flex', flexDirection: 'column', gap: '12px' }}>

        {/* Delivery details */}
        <Section title="Delivery details">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <FormField label="Full name" name="fullName" value={address.fullName} onChange={handleAddressChange} placeholder="Name of the person receiving the order" autoComplete="name" />
            <FormField label="Mobile number" name="phone" value={address.phone} onChange={handleAddressChange} placeholder="98765 43210" type="tel" inputMode="tel" autoComplete="tel" hint="The courier will call this number for delivery." />
            <FormField label="Street address" name="street" value={address.street} onChange={handleAddressChange} placeholder="House no., building, street" autoComplete="street-address" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <FormField label="City" name="city" value={address.city} onChange={handleAddressChange} placeholder="Kozhikode" autoComplete="address-level2" />
              <FormField label="State" name="state" value={address.state} onChange={handleAddressChange} placeholder="Kerala" autoComplete="address-level1" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <FormField label="Pincode" name="zip" value={address.zip} onChange={handleAddressChange} placeholder="673001" inputMode="numeric" autoComplete="postal-code" />
              <FormField label="Country" name="country" value={address.country} onChange={handleAddressChange} placeholder="India" autoComplete="country-name" />
            </div>
          </div>
        </Section>

        {/* Payment Method */}
        <Section title="Payment method">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {paymentMethods.map((method) => (
              <label
                key={method.value}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '11px 12px',
                  border: `1px solid ${paymentMethod === method.value ? colors.primary : colors.border}`,
                  borderRadius: radius.md,
                  cursor: method.disabled ? 'not-allowed' : 'pointer',
                  backgroundColor: method.disabled ? colors.surface : (paymentMethod === method.value ? colors.primary + '0D' : colors.white),
                  opacity: method.disabled ? 0.55 : 1,
                  transition: transition.base,
                }}
              >
                <input
                  type="radio" name="paymentMethod" value={method.value}
                  checked={paymentMethod === method.value}
                  disabled={method.disabled}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  style={{ accentColor: colors.primary, width: '15px', height: '15px', cursor: method.disabled ? 'not-allowed' : 'pointer' }}
                />
                <span style={{ color: paymentMethod === method.value ? colors.primary : colors.muted, display: 'flex' }}>
                  {method.icon}
                </span>
                <span style={{ fontSize: '13px', fontWeight: 500, color: colors.dark, flex: 1 }}>{method.label}</span>
                {method.disabled && (
                  <span style={{ fontSize: '10.5px', fontWeight: 600, color: colors.muted, backgroundColor: colors.border, padding: '2px 7px', borderRadius: radius.full }}>
                    Coming soon
                  </span>
                )}
              </label>
            ))}
          </div>
        </Section>

        {/* Order Items */}
        <Section title={`Order items (${itemCount})`}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {items.map((item) => {
              const src = imageSrc(item)
              return (
                <div key={`${item.id || item._id}-${item.selectedSize || ''}-${item.selectedColor || ''}`} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '44px', height: '44px', minWidth: '44px', backgroundColor: colors.surface, border: `1px solid ${colors.border}`, borderRadius: '8px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {src
                      ? <img src={src} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <Package size={18} color={colors.muted} strokeWidth={1.5} />
                    }
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '12.5px', fontWeight: 500, color: colors.dark, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>
                      {item.name}
                    </p>
                    <p style={{ fontSize: '11px', color: colors.muted, margin: 0 }}>
                      Qty: {item.quantity}
                      {item.selectedSize && ` · Size: ${item.selectedSize}`}
                      {item.selectedColor && ` · ${item.selectedColor}`}
                    </p>
                  </div>
                  <span style={{ fontSize: '12.5px', fontWeight: 700, color: colors.dark }}>
                    ₹{Math.round(item.price * item.quantity)}
                  </span>
                </div>
              )
            })}
          </div>
        </Section>

        {/* Coupon */}
        <Section title="Coupon code">
          <input
            type="text" placeholder="Enter code" value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            aria-label="Coupon code"
            style={{ width: '100%', border: `1px solid ${colors.border}`, borderRadius: radius.md, padding: '10px 12px', fontSize: '16px', fontFamily: font.family, outline: 'none', color: colors.dark, backgroundColor: colors.white, boxSizing: 'border-box' }}
            onFocus={(e) => e.target.style.borderColor = colors.primary}
            onBlur={(e)  => e.target.style.borderColor = colors.border}
          />
          {couponCode.toLowerCase() === 'save10' && (
            <p style={{ fontSize: '12px', color: '#16A34A', marginTop: '6px', marginBottom: 0, display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Check size={13} strokeWidth={2.5} /> 10% discount applied
            </p>
          )}
        </Section>

        {/* Price summary */}
        <Section title="Price details">
          <Row label="Subtotal" value={`₹${Math.round(subtotal)}`} />
          {discount > 0 && <Row label="Discount" value={`− ₹${Math.round(discount)}`} green />}
          <Row label="Shipping" value={shippingCost === 0 ? 'Free' : `₹${shippingCost.toFixed(2)}`} green={shippingCost === 0} />
          <div style={{ borderTop: `1px dashed ${colors.border}`, margin: '8px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontSize: '13.5px', fontWeight: 700, color: colors.dark }}>Total</span>
            <span style={{ fontSize: '18px', fontWeight: 800, color: colors.dark }}>₹{Math.round(total)}</span>
          </div>
        </Section>

        {error && (
          <div role="alert" style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: radius.md, padding: '10px 14px', fontSize: '12.5px', color: colors.red }}>
            {error}
          </div>
        )}

        <p style={{ fontSize: '11px', color: colors.muted, textAlign: 'center', margin: '4px 0 0' }}>
          By placing this order, you agree to our Terms of Service
        </p>
      </div>

      {/* Sticky place-order bar: sits above the floating bottom nav on mobile */}
      <div className="place-order-bar" style={{ position: 'fixed', left: 0, right: 0, backgroundColor: colors.white, borderTop: `1px solid ${colors.border}`, boxShadow: shadow.card, padding: '10px 1rem', zIndex: 20 }}>
        <div style={{ maxWidth: '560px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <p style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: colors.dark }}>₹{Math.round(total)}</p>
          <button
            type="button"
            onClick={handlePlaceOrder}
            disabled={placing}
            style={{
              flex: '0 0 auto',
              padding: '12px 26px',
              backgroundColor: colors.primary,
              opacity: placing ? 0.6 : 1,
              color: colors.white, border: 'none', textAlign: 'center',
              borderRadius: radius.md, fontSize: '14px', fontWeight: 700,
              fontFamily: font.family, cursor: placing ? 'not-allowed' : 'pointer',
            }}
          >
            {placing ? 'Placing order...' : 'Place order'}
          </button>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div style={{ backgroundColor: colors.white, borderRadius: radius.lg, border: `1px solid ${colors.border}`, padding: '14px' }}>
      <h2 style={{ fontSize: '13px', fontWeight: 700, color: colors.dark, margin: '0 0 10px' }}>{title}</h2>
      {children}
    </div>
  )
}

function Row({ label, value, green }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}>
      <span style={{ fontSize: '12.5px', color: colors.muted }}>{label}</span>
      <span style={{ fontSize: '12.5px', fontWeight: 600, color: green ? '#16A34A' : colors.dark }}>{value}</span>
    </div>
  )
}

function FormField({ label, name, value, onChange, placeholder, type = 'text', inputMode, autoComplete, hint }) {
  const id = `checkout-${name}`
  return (
    <div>
      <label htmlFor={id} style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: colors.dark, marginBottom: '5px' }}>
        {label}
      </label>
      <input
        id={id}
        type={type} name={name} value={value} onChange={onChange} placeholder={placeholder}
        inputMode={inputMode} autoComplete={autoComplete}
        // 16px stops iPhones zooming in when the field is tapped
        style={{ width: '100%', border: `1px solid ${colors.border}`, borderRadius: radius.md, padding: '10px 12px', fontSize: '16px', fontFamily: font.family, outline: 'none', color: colors.dark, backgroundColor: colors.white, boxSizing: 'border-box' }}
        onFocus={(e) => e.target.style.borderColor = colors.primary}
        onBlur={(e)  => e.target.style.borderColor = colors.border}
      />
      {hint && (
        <p style={{ fontSize: '11px', color: colors.muted, margin: '4px 0 0' }}>{hint}</p>
      )}
    </div>
  )
}