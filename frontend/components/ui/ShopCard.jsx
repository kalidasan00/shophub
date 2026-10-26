'use client'

import { useState } from 'react'
import Link from 'next/link'
import Badge from './Badge'
import StarRating from './StarRating'
import { colors, shadow, transition, font } from '@/lib/styles'

export default function ShopCard({ shop }) {
  const [hovered, setHovered] = useState(false)
  const [imgError, setImgError] = useState(false)

  // Hover effects only for a real mouse, not for taps on touch screens
  const onEnter = (e) => { if (e.pointerType === 'mouse') setHovered(true) }
  const onLeave = () => setHovered(false)

  return (
    <Link
      href={`/shops/${shop.id || shop._id}`}
      style={{
        backgroundColor: colors.white,
        borderRadius: '16px',
        border: `1px solid ${hovered ? colors.primary + '40' : colors.border}`,
        overflow: 'hidden',
        textDecoration: 'none',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        transition: transition.slow,
        transform: hovered ? 'translateY(-3px)' : 'translateY(0)',
        boxShadow: hovered ? shadow.hover : shadow.card,
      }}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
    >
      {/* Shop Image Banner */}
      <div style={{
        position: 'relative',
        aspectRatio: '16 / 10',
        overflow: 'hidden',
        backgroundColor: shop.color || colors.primaryLight,
      }}>
        {shop.logo && !imgError ? (
          <img
            src={shop.logo}
            alt={shop.name}
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              transition: transition.slow,
              transform: hovered ? 'scale(1.05)' : 'scale(1)',
            }}
          />
        ) : (
          <div
            aria-hidden="true"
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: shop.color || colors.primaryLight,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 'clamp(30px, 8vw, 52px)',
            }}
          >
            {shop.icon}
          </div>
        )}

        {/* Badge overlay */}
        {shop.badge && (
          <div style={{ position: 'absolute', top: '8px', right: '8px', transform: 'scale(0.9)', transformOrigin: 'top right' }}>
            <Badge label={shop.badge} variant="primary" />
          </div>
        )}

        {/* Soft overlay on hover */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: hovered ? 'rgba(15,23,42,0.08)' : 'rgba(15,23,42,0)',
          transition: transition.base,
          pointerEvents: 'none',
        }} />
      </div>

      {/* Card Body */}
      <div style={{
        padding: 'clamp(10px, 2.5vw, 16px)',
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minWidth: 0,
      }}>
        {/* Shop name */}
        <h3 style={{
          fontSize: 'clamp(14px, 3.6vw, 16px)',
          fontWeight: 700,
          color: hovered ? colors.primary : colors.dark,
          fontFamily: font.family,
          margin: '0 0 4px',
          lineHeight: 1.3,
          transition: transition.base,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {shop.name}
        </h3>

        {/* Category + location */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          marginBottom: 'clamp(8px, 2vw, 14px)',
          minWidth: 0,
          overflow: 'hidden',
        }}>
          <span style={{
            fontSize: '12px',
            color: colors.muted,
            fontFamily: font.family,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            flexShrink: 0,
            maxWidth: '55%',
          }}>
            {shop.category}
          </span>
          {shop.location && (
            <>
              <span style={{ width: '3px', height: '3px', borderRadius: '50%', backgroundColor: colors.muted, display: 'inline-block', flexShrink: 0 }} />
              <span style={{
                fontSize: '12px',
                color: colors.muted,
                fontFamily: font.family,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                minWidth: 0,
              }}>
                {shop.location}
              </span>
            </>
          )}
        </div>

        {/* Footer: rating + product count */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '4px 8px',
          borderTop: `1px solid ${colors.border}`,
          paddingTop: 'clamp(8px, 2vw, 12px)',
          marginTop: 'auto',
        }}>
          <StarRating rating={shop.rating} reviews={shop.reviews || shop.numReviews} />
          <span style={{ fontSize: '12px', color: colors.muted, fontFamily: font.family, whiteSpace: 'nowrap' }}>
            {shop.products || shop.productCount || 0} products
          </span>
        </div>
      </div>
    </Link>
  )
}