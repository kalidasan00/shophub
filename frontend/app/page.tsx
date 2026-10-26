import { shopsAPI, productsAPI } from '@/lib/api'
import HomeClient from '@/components/home/HomeClient'

export const revalidate = 60

export default async function HomePage() {
  const [shopsRes, dealsRes, topRatedRes] = await Promise.all([
    shopsAPI.getAll({ limit: 4, sort: 'rating' }),
    productsAPI.getAll({ tag: 'Sale', limit: 10 }),
    productsAPI.getAll({ sort: 'rating', limit: 4 }),
  ])

  const shops = shopsRes.data.shops || []
  const dealProducts = dealsRes.data.products || []
  const topRatedProducts = topRatedRes.data.products || []
  const stats = {
    shopCount: shopsRes.data.total || 0,
    productCount: topRatedRes.data.total || 0,
  }

  return (
    <HomeClient
      shops={shops}
      dealProducts={dealProducts}
      topRatedProducts={topRatedProducts}
      stats={stats}
      loadError={false}
    />
  )
}