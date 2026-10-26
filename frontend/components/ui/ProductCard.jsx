'use client'

import { useState } from 'react'
import Link from 'next/link'
import Badge from './Badge'
import StarRating from './StarRating'
import { colors, shadow, transition, font } from '@/lib/styles'
import useCartStore from '@/store/useCartStore'

export default function ProductCard({ product, onAddToCart }) {
  const [hovered, setHovered] = useState(false)
  const [imgError, setImgError] = useState(false)

  const productId = product._id || product.id

  // Derive qty from the cart store so the card always matches the real cart
  const cartItem = useCartStore((state) =>
    state.items.find((i) => i.id === productId && !i.selectedSize && !i.selectedColor)
  )
  const removeItem = useCartStore((state) => state.removeItem)
  const updateQuantity = useCartStore((state) => state.updateQuantity)
  const qty = cartItem?.quantity ?? 0

  // Images may be URL strings or { url, public_id } objects
  const rawImage = product.images?.[0]
  const mainImage = typeof rawImage === 'string' ? rawImage : rawImage?.url

  const handleIncrement = (e) => {
    e.preventDefault()
    onAddToCart?.(product)
  }

  const handleDecrement = (e) => {
    e.preventDefault()
    if (qty <= 1) {
      removeItem(productId, undefined, undefined)
    } else {
      updateQuantity(productId, undefined, undefined, qty - 1)
    }
  }

  const hasOffer = product.originalPrice && product.originalPrice > product.price
  const discount = hasOffer
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  const fmt = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`

  // Hover effects only for a real mouse, not for taps on touch screens
  const onEnter = (e) => { if (e.pointerType === 'mouse') setHovered(true) }
  const onLeave = () => setHovered(false)

  return (
    <div
      style={{
        backgroundColor: colors.white,
        borderRadius: '12px',
        border: `1px solid ${hovered ? colors.primary + '40' : colors.border}`,
        overflow: 'hidden',
        transition: transition.slow,
        boxShadow: hovered ? shadow.hover : shadow.card,
        transform: hovered ? 'translateY(-2px)' : 'none',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        position: 'relative',
      }}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
    >
      {/* IMAGE */}
      <Link
        href={`/products/${productId}`}
        aria-label={product.name}
        style={{ textDecoration: 'none', display: 'block', position: 'relative' }}
      >
        <div style={{
          aspectRatio: '1 / 1',
          backgroundColor: '#F1F5F9',
          overflow: 'hidden',
          position: 'relative',
        }}>
          {mainImage && !imgError ? (
            <img
              src={mainImage}
              alt={product.name}
              loading="lazy"
              decoding="async"
              onError={() => setImgError(true)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                transition: transition.slow,
                transform: hovered ? 'scale(1.05)' : 'scale(1)',
                display: 'block',
              }}
            />
          ) : (
            <div style={{
              width: '100%',
              height: '100%',
              backgroundColor: hovered ? colors.primaryLight : colors.surface,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '32px',
              transition: transition.base,
            }}>
              {product.icon || '📦'}
            </div>
          )}

          {/* discount pill */}
          {discount && (
            <span style={{
              position: 'absolute', top: '8px', left: '8px',
              backgroundColor: colors.red, color: '#fff',
              fontSize: '11px', fontWeight: 700,
              padding: '2px 7px', borderRadius: '999px',
              fontFamily: font.family, lineHeight: 1.4,
            }}>
              -{discount}%
            </span>
          )}

          {/* tag badge */}
          {product.tag && (
            <span style={{ position: 'absolute', top: '8px', right: '8px' }}>
              <Badge label={product.tag} variant="primary" />
            </span>
          )}
        </div>
      </Link>

      {/* INFO */}
      <div style={{
        padding: 'clamp(8px, 2.2vw, 12px)',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        flex: 1,
      }}>
        <Link href={`/products/${productId}`} style={{ textDecoration: 'none' }}>
          <p style={{
            margin: 0,
            fontSize: 'clamp(13px, 3.4vw, 14px)',
            fontWeight: 600,
            color: hovered ? colors.primary : colors.dark,
            fontFamily: font.family,
            lineHeight: 1.3,
            minHeight: '2.6em', // always reserves 2 lines so cards in a row align
            transition: transition.base,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>
            {product.name}
          </p>
        </Link>

        <StarRating rating={product.rating} reviews={product.reviews || product.numReviews} />

        {/* Price + cart. Price on the left (old price underneath), action on the right */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '6px',
          marginTop: 'auto',
          paddingTop: '4px',
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <span style={{
              fontSize: 'clamp(15px, 4vw, 16px)',
              fontWeight: 800,
              color: colors.dark,
              fontFamily: font.family,
              lineHeight: 1.2,
              whiteSpace: 'nowrap',
            }}>
              {fmt(product.price)}
            </span>
            {hasOffer && (
              <span style={{
                fontSize: '12px',
                color: colors.muted,
                textDecoration: 'line-through',
                fontFamily: font.family,
                lineHeight: 1.3,
                whiteSpace: 'nowrap',
              }}>
                {fmt(product.originalPrice)}
              </span>
            )}
          </div>

          {/* Action slot: fixed height so swapping button <-> stepper never shifts the card */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', flexShrink: 0, height: '34px' }}>
            {qty === 0 ? (
              <button
                type="button"
                onClick={handleIncrement}
                aria-label={`Add ${product.name} to cart`}
                style={{
                  backgroundColor: colors.accentDark,
                  color: '#fff',
                  border: 'none',
                  borderRadius: '50%',
                  width: '34px',
                  height: '34px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  fontWeight: 700,
                  lineHeight: 1,
                  cursor: 'pointer',
                  transition: transition.base,
                  boxShadow: '0 2px 8px rgba(234,88,12,0.35)',
                }}
              >
                +
              </button>
            ) : (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '2px',
                backgroundColor: colors.accentLight,
                border: `1px solid ${colors.accent}`,
                borderRadius: '999px',
                padding: '2px',
                height: '34px',
                boxSizing: 'border-box',
              }}>
                <button
                  type="button"
                  onClick={handleDecrement}
                  aria-label="Decrease quantity"
                  style={{
                    backgroundColor: 'transparent',
                    color: colors.accentDark,
                    border: 'none',
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px',
                    fontWeight: 700,
                    lineHeight: 1,
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  −
                </button>
                <span style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: colors.accentDark,
                  minWidth: '16px',
                  textAlign: 'center',
                  fontFamily: font.family,
                }}>
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={handleIncrement}
                  aria-label="Increase quantity"
                  style={{
                    backgroundColor: colors.accentDark,
                    color: '#fff',
                    border: 'none',
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '16px',
                    fontWeight: 700,
                    lineHeight: 1,
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  +
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}