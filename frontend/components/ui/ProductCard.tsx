'use client'

import { useEffect, useRef, useState } from 'react'
import type { MouseEvent, PointerEvent } from 'react'
import Link from 'next/link'
import { Plus, Minus, Check } from 'lucide-react'
import Badge from './Badge'
import StarRating from './StarRating'
import { colors, shadow, transition, font } from '@/lib/styles'
import useCartStore from '@/store/useCartStore'

type CardProduct = {
  _id?: string
  id?: string
  name?: string
  price?: number
  originalPrice?: number
  images?: (string | { url?: string })[]
  icon?: string
  tag?: string
  rating?: number
  reviews?: number
  numReviews?: number
  [key: string]: any
}

type ProductCardProps = {
  product: CardProduct
  onAddToCart?: (product: any) => void
}

const fmt = (n?: number) =>
  typeof n === 'number' && !Number.isNaN(n) ? `₹${Math.round(n).toLocaleString('en-IN')}` : ''

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const [hovered, setHovered] = useState(false)
  const [imgError, setImgError] = useState(false)
  const [justAdded, setJustAdded] = useState(false)
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Clear the "Added" timer if the card leaves the page
  useEffect(() => () => {
    if (addedTimer.current) clearTimeout(addedTimer.current)
  }, [])

  const productId = product._id || product.id
  const name = product.name || 'Product'

  // Derive qty from the cart store so the card always matches the real cart
  const cartItem = useCartStore((state) =>
    state.items.find((i: any) => i.id === productId && !i.selectedSize && !i.selectedColor)
  )
  const removeItem = useCartStore((state) => state.removeItem)
  const updateQuantity = useCartStore((state) => state.updateQuantity)
  const qty: number = cartItem?.quantity ?? 0

  // Images may be URL strings or { url, public_id } objects
  const rawImage = product.images?.[0]
  const mainImage = typeof rawImage === 'string' ? rawImage : rawImage?.url

  const handleIncrement = (e: MouseEvent) => {
    e.preventDefault()
    onAddToCart?.(product)

    // Show a short "Added to cart" confirmation on the image
    setJustAdded(true)
    if (addedTimer.current) clearTimeout(addedTimer.current)
    addedTimer.current = setTimeout(() => setJustAdded(false), 1400)
  }

  const handleDecrement = (e: MouseEvent) => {
    e.preventDefault()
    if (qty <= 1) {
      removeItem(productId, undefined, undefined)
    } else {
      updateQuantity(productId, undefined, undefined, qty - 1)
    }
  }

  const price = product.price
  const hasOffer =
    typeof product.originalPrice === 'number' &&
    typeof price === 'number' &&
    product.originalPrice > price
  const discount = hasOffer
    ? Math.round(((product.originalPrice! - price!) / product.originalPrice!) * 100)
    : null

  // The discount pill already says "on sale", so a "Sale" tag would repeat it
  const showTag = Boolean(product.tag) && !(discount && product.tag === 'Sale')

  const reviewCount = product.reviews ?? product.numReviews ?? 0
  const showRating = (product.rating ?? 0) > 0 && reviewCount > 0

  // Hover effects only for a real mouse, not for taps on touch screens
  const onEnter = (e: PointerEvent) => { if (e.pointerType === 'mouse') setHovered(true) }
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
        aria-label={name}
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
              alt={name}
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
          {discount ? (
            <span style={{
              position: 'absolute', top: '8px', left: '8px',
              backgroundColor: colors.red, color: '#fff',
              fontSize: '11px', fontWeight: 700,
              padding: '2px 7px', borderRadius: '999px',
              fontFamily: font.family, lineHeight: 1.4,
            }}>
              -{discount}%
            </span>
          ) : null}

          {/* "Added to cart" confirmation, shown briefly after each add */}
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '50%',
              bottom: '10px',
              transform: justAdded ? 'translate(-50%, 0)' : 'translate(-50%, 8px)',
              opacity: justAdded ? 1 : 0,
              transition: 'opacity 0.2s ease, transform 0.2s ease',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              backgroundColor: 'rgba(15, 23, 42, 0.88)',
              color: '#fff',
              fontSize: '11.5px',
              fontWeight: 600,
              fontFamily: font.family,
              padding: '5px 10px',
              borderRadius: '999px',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
            }}
          >
            <Check size={13} strokeWidth={3} />
            Added to cart
          </span>

          {/* tag badge (hidden when it would just repeat the discount) */}
          {showTag && (
            <span style={{ position: 'absolute', top: '8px', right: '8px' }}>
              <Badge label={product.tag} variant="primary" />
            </span>
          )}
        </div>
      </Link>

      {/* Announces the add for screen-reader users */}
      <span
        aria-live="polite"
        style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}
      >
        {justAdded ? `${name} added to cart` : ''}
      </span>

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
            {name}
          </p>
        </Link>

        {/* Only show stars when there are real reviews; keep the row height so cards align */}
        <div style={{ minHeight: '18px' }}>
          {showRating && <StarRating rating={product.rating} reviews={reviewCount} />}
        </div>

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
              {fmt(price)}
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
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', flexShrink: 0, height: '38px' }}>
            {qty === 0 ? (
              <button
                type="button"
                onClick={handleIncrement}
                aria-label={`Add ${name} to cart`}
                style={{
                  backgroundColor: colors.accentDark,
                  color: '#fff',
                  border: 'none',
                  borderRadius: '50%',
                  width: '38px',
                  height: '38px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: transition.base,
                  boxShadow: '0 2px 8px rgba(234,88,12,0.35)',
                  padding: 0,
                }}
              >
                <Plus size={20} strokeWidth={2.75} />
              </button>
            ) : (
              <div
                role="group"
                aria-label={`${name} quantity`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2px',
                  backgroundColor: colors.accentLight,
                  border: `1px solid ${colors.accent}`,
                  borderRadius: '999px',
                  padding: '2px',
                  height: '38px',
                  boxSizing: 'border-box',
                }}
              >
                <button
                  type="button"
                  onClick={handleDecrement}
                  aria-label={qty <= 1 ? `Remove ${name} from cart` : 'Decrease quantity'}
                  style={{
                    backgroundColor: 'transparent',
                    color: colors.accentDark,
                    border: 'none',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  <Minus size={16} strokeWidth={2.75} />
                </button>
                <span
                  aria-live="polite"
                  style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    color: colors.accentDark,
                    minWidth: '16px',
                    textAlign: 'center',
                    fontFamily: font.family,
                  }}
                >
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
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  <Plus size={16} strokeWidth={2.75} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}